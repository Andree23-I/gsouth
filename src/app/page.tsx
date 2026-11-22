'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { CompanyLead, LeadStatus } from '../types/crm';
import { INITIAL_LEADS } from '../data/initialLeads';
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
} from '../lib/db';
import { CompactHeader } from '../components/CompactHeader';
import { KanbanBoard } from '../components/KanbanBoard';
import { TableView } from '../components/TableView';
import { LeadDrawer } from '../components/LeadDrawer';
import { AddLeadModal } from '../components/AddLeadModal';
import { TemplatesModal } from '../components/TemplatesModal';
import { ExportImportModal } from '../components/ExportImportModal';

export default function CrmDashboardPage() {
  const [mounted, setMounted] = useState(false);
  const [leads, setLeads] = useState<CompanyLead[]>(INITIAL_LEADS);
  const [selectedLead, setSelectedLead] = useState<CompanyLead | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isTemplatesModalOpen, setIsTemplatesModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [dailyCount, setDailyCount] = useState<number>(0);
  const [cloudStatus, setCloudStatus] = useState<'synced' | 'syncing' | 'local'>('syncing');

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

    // Sync with Supabase Cloud
    async function initCloudSync() {
      try {
        setCloudStatus('syncing');
        const { leads: cloudLeads, error } = await fetchLeadsFromSupabase();

        if (error) {
          console.warn('Supabase not available or table not yet created:', error);
          setCloudStatus('local');
          return;
        }

        if (cloudLeads && cloudLeads.length > 0) {
          setLeads(cloudLeads);
          saveLeadsToStorage(cloudLeads);
          setCloudStatus('synced');
        } else if (cloudLeads && cloudLeads.length === 0) {
          // Fresh table: automatically seed the initial 17 Salerno leads
          await seedInitialLeadsToSupabase();
          setLeads(INITIAL_LEADS);
          saveLeadsToStorage(INITIAL_LEADS);
          setCloudStatus('synced');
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
    // Background cloud upsert
    upsertLeadToSupabase(updatedLead).then((ok) => {
      if (ok) setCloudStatus('synced');
    });
  };

  // Add new lead
  const handleAddLead = (newLead: CompanyLead) => {
    const updated = [newLead, ...leads];
    setLeads(updated);
    saveLeadsToStorage(updated);
    // Background cloud upsert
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
    // Background cloud delete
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

  // Filtered Leads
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
      {/* Compact Header with Supabase Live Sync Status */}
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
      />

      {/* Main View Area: Takes 100% remaining height, no page scroll */}
      <main className="flex-1 min-h-0 p-2.5 sm:p-3 overflow-hidden">
        {viewMode === 'kanban' ? (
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
