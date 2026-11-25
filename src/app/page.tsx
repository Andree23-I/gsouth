'use client';

import React, { useState, useEffect, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { CompanyLead, LeadStatus } from '../types/crm';
import { InboundDraftRequest, InboundStatus } from '../types/inboundLead';
import {
  SubscriptionItem,
  SubscriptionStatus,
  calculateSubscriptionMetrics,
} from '../types/subscription';
import { INITIAL_LEADS } from '../data/initialLeads';
import { INITIAL_INBOUND_REQUESTS } from '../data/initialInbound';
import {
  loadLeadsFromStorage,
  saveLeadsToStorage,
  resetToInitialLeads,
  clearAllLeads,
  getDailyOutboundCount,
  incrementDailyOutboundCount,
} from '../lib/storage';
import {
  fetchLeadsFromSupabase,
  upsertLeadToSupabase,
  deleteLeadFromSupabase,
  clearAllLeadsFromSupabase,
  seedInitialLeadsToSupabase,
  fetchInboundDraftsFromSupabase,
  updateInboundDraftStatusInSupabase,
  deleteInboundDraftFromSupabase,
  fetchSubscriptionsFromSupabase,
  upsertSubscriptionToSupabase,
  deleteSubscriptionFromSupabase,
  updateSubscriptionStatusInSupabase,
} from '../lib/db';
import { CompactHeader } from '../components/CompactHeader';
import { KanbanBoard } from '../components/KanbanBoard';
import { TableView } from '../components/TableView';
import { InboundRequestsView } from '../components/InboundRequestsView';
import { EmailOutboundView } from '../components/EmailOutboundView';
import { SubscriptionsView } from '../components/SubscriptionsView';
import { LeadDrawer } from '../components/LeadDrawer';
import { AddLeadModal } from '../components/AddLeadModal';
import { TemplatesModal } from '../components/TemplatesModal';
import { ExportImportModal } from '../components/ExportImportModal';

const MapDiscoveryView = dynamic(
  () => import('../components/MapDiscoveryView').then((mod) => mod.MapDiscoveryView),
  {
    ssr: false,
    loading: () => (
      <div className="h-full w-full flex items-center justify-center rounded-xl border border-brand-border bg-[#0d0f12] text-xs text-gray-400">
        Caricamento mappa interattiva di Salerno...
      </div>
    ),
  }
);

export default function CrmDashboardPage() {
  const [mounted, setMounted] = useState(false);
  const [activeMainTab, setActiveMainTab] = useState<'outbound' | 'map' | 'email' | 'inbound' | 'subscriptions'>('outbound');

  // Outbound Leads
  const [leads, setLeads] = useState<CompanyLead[]>(INITIAL_LEADS);
  const [selectedLead, setSelectedLead] = useState<CompanyLead | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isTemplatesModalOpen, setIsTemplatesModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [dailyCount, setDailyCount] = useState<number>(0);
  const [cloudStatus, setCloudStatus] = useState<'synced' | 'syncing' | 'local'>('syncing');

  // Inbound Draft Requests (from website /richiedi-bozza)
  const [inboundDrafts, setInboundDrafts] = useState<InboundDraftRequest[]>(INITIAL_INBOUND_REQUESTS);

  // Subscriptions (MRR / Recurring Clients from southdv.studio)
  const [subscriptions, setSubscriptions] = useState<SubscriptionItem[]>([]);
  const [prefilledSub, setPrefilledSub] = useState<Partial<SubscriptionItem> | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban');

  // Load data: instant local cache + background Supabase sync
  useEffect(() => {
    setMounted(true);
    const cachedLeads = loadLeadsFromStorage();
    setLeads(cachedLeads);
    const daily = getDailyOutboundCount();
    setDailyCount(daily.count);

    // Sync Outbound & Inbound with Supabase Cloud
    async function initCloudSync() {
      try {
        setCloudStatus('syncing');

        // 1. Fetch Outbound CRM Leads (table 'crm_leads')
        const { leads: cloudLeads, error: crmError } = await fetchLeadsFromSupabase();
        if (!crmError && cloudLeads) {
          if (cloudLeads.length > 0) {
            setLeads(cloudLeads);
            saveLeadsToStorage(cloudLeads);
          } else {
            await seedInitialLeadsToSupabase();
            setLeads(INITIAL_LEADS);
            saveLeadsToStorage(INITIAL_LEADS);
          }
          setCloudStatus('synced');
        } else {
          setCloudStatus('local');
        }

        // 2. Fetch Inbound Draft Submissions (table 'leads' from southdv.studio)
        const { drafts: cloudDrafts, error: draftsError } = await fetchInboundDraftsFromSupabase();
        if (!draftsError && cloudDrafts) {
          setInboundDrafts(cloudDrafts);
        }

        // 3. Fetch Recurring Subscriptions (table 'subscriptions' from southdv.studio)
        const { subscriptions: cloudSubs, error: subsError } = await fetchSubscriptionsFromSupabase();
        if (!subsError && cloudSubs) {
          setSubscriptions(cloudSubs);
        }
      } catch (err) {
        console.warn('Cloud sync error:', err);
        setCloudStatus('local');
      }
    }

    initCloudSync();
  }, []);

  // Update lead
  const handleSaveLead = (updatedLead: CompanyLead) => {
    const updated = leads.map((l) => (l.id === updatedLead.id ? updatedLead : l));
    setLeads(updated);
    saveLeadsToStorage(updated);
    if (selectedLead?.id === updatedLead.id) {
      setSelectedLead(updatedLead);
    }
    upsertLeadToSupabase(updatedLead).then((ok) => {
      if (ok) setCloudStatus('synced');
    });
  };

  // Add new lead
  const handleAddLead = (newLead: CompanyLead) => {
    const updated = [newLead, ...leads];
    setLeads(updated);
    saveLeadsToStorage(updated);
    upsertLeadToSupabase(newLead).then((ok) => {
      if (ok) setCloudStatus('synced');
    });
  };

  // Delete lead
  const handleDeleteLead = (leadId: string) => {
    const updated = leads.filter((l) => l.id !== leadId);
    setLeads(updated);
    saveLeadsToStorage(updated);
    if (selectedLead?.id === leadId) {
      setSelectedLead(null);
      setIsDrawerOpen(false);
    }
    deleteLeadFromSupabase(leadId).then((ok) => {
      if (ok) setCloudStatus('synced');
    });
  };

  // Advance status
  const handleAdvanceStatus = (leadId: string, nextStatus: LeadStatus) => {
    let targetLead: CompanyLead | null = null;
    const updated = leads.map((l) => {
      if (l.id === leadId) {
        const up = {
          ...l,
          status: nextStatus,
          updatedAt: new Date().toISOString(),
        };
        targetLead = up;
        return up;
      }
      return l;
    });
    setLeads(updated);
    saveLeadsToStorage(updated);

    if (targetLead) {
      upsertLeadToSupabase(targetLead).then((ok) => {
        if (ok) setCloudStatus('synced');
      });
    }
  };

  const handleUpdateStatus = (leadId: string, status: LeadStatus) => {
    handleAdvanceStatus(leadId, status);
  };

  const handleOpenLead = (lead: CompanyLead) => {
    setSelectedLead(lead);
    setIsDrawerOpen(true);
  };

  const handleIncrementDaily = () => {
    const newCount = incrementDailyOutboundCount();
    setDailyCount(newCount);
  };

  // Reset to original 17 Salerno leads
  const handleResetData = () => {
    const original = resetToInitialLeads();
    setLeads(original);
    setSelectedLead(null);
    setIsDrawerOpen(false);
    seedInitialLeadsToSupabase().then((ok) => {
      if (ok) setCloudStatus('synced');
    });
  };

  // Clear all leads (Azzera Tutto)
  const handleClearAll = () => {
    const emptied = clearAllLeads();
    setLeads(emptied);
    setSelectedLead(null);
    setIsDrawerOpen(false);
    clearAllLeadsFromSupabase().then((ok) => {
      if (ok) setCloudStatus('synced');
    });
  };

  const handleImportLeads = (imported: CompanyLead[]) => {
    setLeads(imported);
    saveLeadsToStorage(imported);
    Promise.all(imported.map(upsertLeadToSupabase)).then(() => {
      setCloudStatus('synced');
    });
  };

  // Inbound Draft Handlers
  const handleUpdateInboundStatus = (draftId: string, status: InboundStatus) => {
    setInboundDrafts((prev) =>
      prev.map((d) => (d.id === draftId ? { ...d, status } : d))
    );
    updateInboundDraftStatusInSupabase(draftId, status);
  };

  const handleDeleteInboundDraft = (draftId: string) => {
    setInboundDrafts((prev) => prev.filter((d) => d.id !== draftId));
    deleteInboundDraftFromSupabase(draftId);
  };

  const handleConvertToOutbound = (draft: InboundDraftRequest) => {
    const newLead: CompanyLead = {
      id: `lead-inbound-${Date.now()}`,
      name: draft.business || draft.name,
      category: 'Altro',
      address: 'Richiesta dal sito southdvstudio.eu',
      zone: 'Inbound Web',
      phone: '',
      mobile: draft.phone || '',
      email: draft.email || '',
      currentOnlinePresence: 'Ha compilato il form /richiedi-bozza',
      presenceType: 'Social Only',
      painPoint: `Richiesta arrivata dal form pubblico. Note: ${draft.notes}`,
      hook: `Cliente caldo ha richiesto la bozza per il piano ${draft.plan}.`,
      status: 'interessato' as LeadStatus,
      priority: 'Alta',
      suggestedPlan: draft.plan || 'Vetrina Pro (79,99€)',
      estimatedValue: 799,
      notes: `Referente: ${draft.name} | Data richiesta: ${draft.date} | ${draft.notes}`,
      history: [
        {
          id: `log-${Date.now()}`,
          date: new Date().toISOString(),
          channel: 'WhatsApp',
          action: 'Convertito da richiesta bozza web',
          note: `Richiesta arrivata per ${draft.plan}`,
        },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    handleAddLead(newLead);
    handleUpdateInboundStatus(draft.id, 'In Lavorazione');
    setActiveMainTab('outbound');
  };

  // Subscriptions Handlers
  const handleSaveSubscription = async (sub: SubscriptionItem) => {
    const exists = subscriptions.some((s) => s.id === sub.id);
    const updated = exists ? subscriptions.map((s) => (s.id === sub.id ? sub : s)) : [sub, ...subscriptions];
    setSubscriptions(updated);
    const ok = await upsertSubscriptionToSupabase(sub);
    if (ok) setCloudStatus('synced');
  };

  const handleDeleteSubscription = async (id: string) => {
    setSubscriptions((prev) => prev.filter((s) => s.id !== id));
    await deleteSubscriptionFromSupabase(id);
  };

  const handleUpdateSubscriptionStatus = async (id: string, status: SubscriptionStatus) => {
    setSubscriptions((prev) => prev.map((s) => (s.id === id ? { ...s, status } : s)));
    await updateSubscriptionStatusInSupabase(id, status);
  };

  const handleConvertInboundToSubscription = (draft: InboundDraftRequest) => {
    let amount = 59.99;
    let plan = draft.plan || 'Vetrina Smart (59,99€/mese)';
    if (plan.includes('79,99') || plan.includes('Pro')) {
      amount = 79.99;
      plan = 'Vetrina Pro (79,99€/mese)';
    } else if (plan.includes('109,99') || plan.includes('Commerce')) {
      amount = 109.99;
      plan = 'E-Commerce (109,99€/mese)';
    }

    setPrefilledSub({
      clientName: draft.name,
      businessName: draft.business || draft.name,
      email: draft.email,
      phone: draft.phone || '',
      plan,
      amount,
      billingCycle: 'mensile',
      status: 'Attivo',
      notes: `Convertito da richiesta bozza del ${draft.date || 'sito'}. Note: ${draft.notes || ''}`,
    });
    setActiveMainTab('subscriptions');
  };

  const handleConvertOutboundToSubscription = (lead: CompanyLead) => {
    let amount = 59.99;
    let plan = 'Vetrina Smart (59,99€/mese)';
    if (lead.suggestedPlan?.includes('Pro') || (lead.estimatedValue && lead.estimatedValue >= 900)) {
      amount = 79.99;
      plan = 'Vetrina Pro (79,99€/mese)';
    } else if (lead.suggestedPlan?.includes('Commerce') || (lead.estimatedValue && lead.estimatedValue >= 1800)) {
      amount = 109.99;
      plan = 'E-Commerce (109,99€/mese)';
    }

    setPrefilledSub({
      clientName: lead.name,
      businessName: lead.name,
      email: lead.email || '',
      phone: lead.phone || lead.mobile || '',
      plan,
      amount,
      billingCycle: 'mensile',
      status: 'Attivo',
      notes: `Convertito da Pipeline Outbound (${lead.category} - ${lead.zone}). ${lead.notes || ''}`,
    });
    setActiveMainTab('subscriptions');
  };

  const newInboundCount = useMemo(() => {
    return inboundDrafts.filter((d) => d.status === 'Nuovo').length;
  }, [inboundDrafts]);

  const subMetrics = useMemo(() => {
    return calculateSubscriptionMetrics(subscriptions);
  }, [subscriptions]);

  // Filtered Leads (Outbound)
  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = lead.name.toLowerCase().includes(q);
        const matchesZone = lead.zone?.toLowerCase().includes(q) || false;
        const matchesAddress = lead.address?.toLowerCase().includes(q) || false;
        const matchesHook = lead.hook?.toLowerCase().includes(q) || false;
        const matchesNotes = lead.notes?.toLowerCase().includes(q) || false;
        if (!matchesName && !matchesZone && !matchesAddress && !matchesHook && !matchesNotes) {
          return false;
        }
      }

      if (selectedCategory !== 'all' && lead.category !== selectedCategory) {
        return false;
      }

      return true;
    });
  }, [leads, searchQuery, selectedCategory]);

  return (
    <div className="h-screen w-screen overflow-hidden bg-[#090a0c] text-white flex flex-col" suppressHydrationWarning>
      {/* Compact Header with Tabs: Outbound vs Inbound */}
      <CompactHeader
        leads={leads}
        dailyCount={dailyCount}
        onIncrementDaily={handleIncrementDaily}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onOpenAddModal={() => setIsAddModalOpen(true)}
        onOpenTemplatesModal={() => setIsTemplatesModalOpen(true)}
        onResetData={handleResetData}
        onClearAll={handleClearAll}
        cloudStatus={cloudStatus}
        activeMainTab={activeMainTab}
        onMainTabChange={setActiveMainTab}
        inboundCount={inboundDrafts.length}
        newInboundCount={newInboundCount}
        activeSubscriptionsCount={subMetrics.activeCount}
        mrrTotal={subMetrics.mrr}
      />

      {/* Main View Area: Takes 100% remaining height, zero page scroll */}
      <main className="flex-1 min-h-0 p-2.5 sm:p-3 overflow-hidden">
        {activeMainTab === 'outbound' ? (
          viewMode === 'kanban' ? (
            <KanbanBoard
              leads={filteredLeads}
              onSelectLead={handleOpenLead}
              onAdvanceStatus={handleAdvanceStatus}
              onTrackContact={handleIncrementDaily}
              onOpenAddModal={() => setIsAddModalOpen(true)}
              onResetData={handleResetData}
            />
          ) : (
            <TableView
              leads={filteredLeads}
              onSelectLead={handleOpenLead}
              onUpdateStatus={handleUpdateStatus}
              onDeleteLead={handleDeleteLead}
              onTrackContact={handleIncrementDaily}
            />
          )
        ) : activeMainTab === 'map' ? (
          <MapDiscoveryView
            leads={leads}
            onSelectLead={handleOpenLead}
            onAddLead={handleAddLead}
            onAdvanceStatus={handleAdvanceStatus}
            onTrackContact={handleIncrementDaily}
          />
        ) : activeMainTab === 'email' ? (
          <EmailOutboundView
            leads={leads}
            onUpdateLead={handleSaveLead}
            onAdvanceStatus={handleAdvanceStatus}
            onTrackContact={handleIncrementDaily}
          />
        ) : activeMainTab === 'subscriptions' ? (
          <SubscriptionsView
            subscriptions={subscriptions}
            onSaveSubscription={handleSaveSubscription}
            onDeleteSubscription={handleDeleteSubscription}
            onUpdateStatus={handleUpdateSubscriptionStatus}
            prefilledSub={prefilledSub}
            onClearPrefilled={() => setPrefilledSub(null)}
          />
        ) : (
          <InboundRequestsView
            drafts={inboundDrafts}
            onUpdateStatus={handleUpdateInboundStatus}
            onDeleteDraft={handleDeleteInboundDraft}
            onConvertToOutbound={handleConvertToOutbound}
            onConvertToSubscription={handleConvertInboundToSubscription}
          />
        )}
      </main>

      {/* Drawer */}
      <LeadDrawer
        lead={selectedLead}
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onSaveLead={handleSaveLead}
        onDeleteLead={handleDeleteLead}
        onTrackContact={handleIncrementDaily}
        onConvertToSubscription={handleConvertOutboundToSubscription}
      />

      {/* Add Lead Modal */}
      <AddLeadModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddLead={handleAddLead}
      />

      {/* Templates Hub Modal */}
      <TemplatesModal
        isOpen={isTemplatesModalOpen}
        onClose={() => setIsTemplatesModalOpen(false)}
      />

      {/* Export / Import Modal */}
      <ExportImportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        leads={leads}
        onImportLeads={handleImportLeads}
        onResetData={handleResetData}
      />
    </div>
  );
}
