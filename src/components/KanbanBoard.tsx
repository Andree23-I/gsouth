'use client';

import React from 'react';
import { CompanyLead, LeadStatus } from '../types/crm';
import { LeadCard } from './LeadCard';
import {
  Inbox,
  Send,
  MessageCircle,
  Palette,
  CheckCircle,
  XCircle,
  PlusCircle,
  RotateCcw,
} from 'lucide-react';

interface KanbanBoardProps {
  leads: CompanyLead[];
  onSelectLead: (lead: CompanyLead) => void;
  onAdvanceStatus: (leadId: string, nextStatus: LeadStatus) => void;
  onTrackContact: () => void;
  onOpenAddModal?: () => void;
  onResetData?: () => void;
}

interface ColumnConfig {
  id: LeadStatus;
  title: string;
  icon: React.ReactNode;
  headerBorder: string;
  badgeStyle: string;
}

const COLUMNS: ColumnConfig[] = [
  {
    id: 'da_contattare',
    title: 'Da Contattare',
    icon: <Inbox className="h-3.5 w-3.5 text-amber-400" />,
    headerBorder: 'border-t-2 border-t-amber-400',
    badgeStyle: 'bg-amber-400/10 text-amber-400 border border-amber-400/30',
  },
  {
    id: 'contattato',
    title: 'Contattato',
    icon: <Send className="h-3.5 w-3.5 text-brand-blue" />,
    headerBorder: 'border-t-2 border-t-brand-blue',
    badgeStyle: 'bg-brand-blue/10 text-brand-blue border border-brand-blue/30',
  },
  {
    id: 'interessato',
    title: 'Interessato',
    icon: <MessageCircle className="h-3.5 w-3.5 text-cyan-400" />,
    headerBorder: 'border-t-2 border-t-cyan-400',
    badgeStyle: 'bg-cyan-400/10 text-cyan-400 border border-cyan-400/30',
  },
  {
    id: 'bozza_inviata',
    title: 'Bozza Inviata',
    icon: <Palette className="h-3.5 w-3.5 text-purple-400" />,
    headerBorder: 'border-t-2 border-t-purple-400',
    badgeStyle: 'bg-purple-400/10 text-purple-400 border border-purple-400/30',
  },
  {
    id: 'chiuso',
    title: 'Chiuso (Won)',
    icon: <CheckCircle className="h-3.5 w-3.5 text-emerald-400" />,
    headerBorder: 'border-t-2 border-t-emerald-400',
    badgeStyle: 'bg-emerald-400/10 text-emerald-400 border border-emerald-400/30',
  },
  {
    id: 'rifiutato',
    title: 'Rifiutato',
    icon: <XCircle className="h-3.5 w-3.5 text-gray-500" />,
    headerBorder: 'border-t-2 border-t-gray-600',
    badgeStyle: 'bg-gray-700/20 text-gray-400 border border-gray-700',
  },
];

export const KanbanBoard: React.FC<KanbanBoardProps> = ({
  leads,
  onSelectLead,
  onAdvanceStatus,
  onTrackContact,
  onOpenAddModal,
  onResetData,
}) => {
  if (leads.length === 0) {
    return (
      <div className="h-full w-full flex flex-col items-center justify-center rounded-xl border border-dashed border-brand-border bg-brand-card p-8 text-center">
        <div className="rounded-full bg-brand-blue/10 p-3 text-brand-blue mb-2">
          <Inbox className="h-6 w-6" />
        </div>
        <h3 className="text-sm font-bold text-white">Nessuna attività presente</h3>
        <p className="text-xs text-brand-muted max-w-sm mt-0.5 mb-4">
          Tutto azzerato. Puoi aggiungere una nuova azienda o ripristinare i 17 lead di Salerno.
        </p>
        <div className="flex items-center gap-2">
          {onOpenAddModal && (
            <button
              onClick={onOpenAddModal}
              className="flex items-center gap-1 rounded-md bg-brand-blue px-3 py-1.5 text-xs font-bold text-black shadow-neo-blue hover:bg-brand-hover"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              <span>Aggiungi Azienda</span>
            </button>
          )}
          {onResetData && (
            <button
              onClick={onResetData}
              className="flex items-center gap-1 rounded-md border border-brand-border bg-[#090a0c] px-3 py-1.5 text-xs font-semibold text-gray-300 hover:text-amber-400 transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5 text-amber-400" />
              <span>Ripristina 17 Lead</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="h-full w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-2.5 overflow-hidden">
      {COLUMNS.map((col) => {
        const columnLeads = leads.filter((l) => l.status === col.id);

        return (
          <div
            key={col.id}
            className={`h-full flex flex-col rounded-xl border border-brand-border bg-[#0d0f12] ${col.headerBorder} overflow-hidden shadow-sm`}
          >
            {/* Column Header */}
            <div className="shrink-0 flex items-center justify-between px-3 py-2 border-b border-brand-border/60 bg-[#090a0c]">
              <div className="flex items-center gap-1.5">
                {col.icon}
                <span className="font-bold text-xs text-white truncate">
                  {col.title}
                </span>
              </div>
              <span className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${col.badgeStyle}`}>
                {columnLeads.length}
              </span>
            </div>

            {/* Column Cards (internal scroll only, never scrolls main page!) */}
            <div className="flex-1 min-h-0 overflow-y-auto p-1.5 space-y-2 scrollbar-thin">
              {columnLeads.length === 0 ? (
                <div className="h-28 flex items-center justify-center rounded-lg border border-dashed border-brand-border/40 text-[11px] text-brand-muted">
                  Nessuna
                </div>
              ) : (
                columnLeads.map((lead) => (
                  <LeadCard
                    key={lead.id}
                    lead={lead}
                    onSelectLead={onSelectLead}
                    onAdvanceStatus={onAdvanceStatus}
                    onTrackContact={onTrackContact}
                  />
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
