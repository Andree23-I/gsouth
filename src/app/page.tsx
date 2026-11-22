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

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban');

  // Load custom data from localStorage after hydration
  useEffect(() => {
    setMounted(true);
    const loaded = loadLeadsFromStorage();
    setLeads(loaded);
    const daily = getDailyOutboundCount();
    setDailyCount(daily.count);
  }, []);

  // Update lead
  const handleSaveLead = (updatedLead: CompanyLead) => {
    const updated = leads.map((l) => (l.id === updatedLead.id ? updatedLead : l));
    setLeads(updated);
    saveLeadsToStorage(updated);
    if (selectedLead?.id === updatedLead.id) {
      setSelectedLead(updatedLead);
    }
  };

  // Add new lead
  const handleAddLead = (newLead: CompanyLead) => {
    const updated = [newLead, ...leads];
    setLeads(updated);
    saveLeadsToStorage(updated);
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
  };

  // Advance status
  const handleAdvanceStatus = (leadId: string, nextStatus: LeadStatus) => {
    const updated = leads.map((l) => {
      if (l.id === leadId) {
        return {
          ...l,
          status: nextStatus,
          updatedAt: new Date().toISOString(),
        };
      }
      return l;
    });
    setLeads(updated);
    saveLeadsToStorage(updated);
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
  };

  // Clear all leads (Azzera Tutto)
  const handleClearAll = () => {
    const emptied = clearAllLeads();
    setLeads(emptied);
    setSelectedLead(null);
    setIsDrawerOpen(false);
  };

  const handleImportLeads = (imported: CompanyLead[]) => {
    setLeads(imported);
    saveLeadsToStorage(imported);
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
      {/* Compact Header (Zero wasted space) */}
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
      />

      {/* Main View Area: Takes 100% of remaining height, no page scroll! */}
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
