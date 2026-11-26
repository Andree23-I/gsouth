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
  accentDot: string;
}

const COLUMNS: ColumnConfig[] = [
  {
    id: 'da_contattare',
    title: 'Da Contattare',
    icon: <Inbox className="h-3.5 w-3.5 text-amber-400" />,
    accentDot: 'bg-amber-400',
  },
  {
    id: 'contattato',
    title: 'Contattato',
    icon: <Send className="h-3.5 w-3.5 text-[#1c9cf0]" />,
    accentDot: 'bg-[#1c9cf0]',
  },
  {
    id: 'interessato',
    title: 'Interessato',
    icon: <MessageCircle className="h-3.5 w-3.5 text-cyan-400" />,
    accentDot: 'bg-cyan-400',
  },
  {
    id: 'bozza_inviata',
    title: 'Bozza Inviata',
    icon: <Palette className="h-3.5 w-3.5 text-purple-400" />,
    accentDot: 'bg-purple-400',
  },
  {
    id: 'chiuso',
    title: 'Chiuso (Vinto)',
    icon: <CheckCircle className="h-3.5 w-3.5 text-emerald-400" />,
    accentDot: 'bg-emerald-400',
  },
  {
    id: 'rifiutato',
    title: 'Archiviato / No',
    icon: <XCircle className="h-3.5 w-3.5 text-zinc-500" />,
    accentDot: 'bg-zinc-500',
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
      <div className="h-full w-full flex flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-[#0e1015] p-8 text-center">
        <div className="rounded-full bg-[#1c9cf0]/10 p-3 text-[#1c9cf0] mb-3">
          <Inbox className="h-6 w-6" />
        </div>
        <h3 className="text-sm font-bold text-white">Nessuna attività trovata</h3>
        <p className="text-xs text-zinc-400 max-w-sm mt-1 mb-4">
          Puoi aggiungere una nuova azienda, cercarne sulla mappa oppure ripristinare i 17 contatti iniziali di Salerno.
        </p>
        <div className="flex items-center gap-2">
          {onOpenAddModal && (
            <button
              onClick={onOpenAddModal}
              className="flex items-center gap-1.5 rounded-lg bg-[#1c9cf0] px-3.5 py-2 text-xs font-bold text-black hover:bg-[#1a8cd8]"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              <span>Nuova Azienda</span>
            </button>
          )}
          {onResetData && (
            <button
              onClick={onResetData}
              className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#14171d] px-3.5 py-2 text-xs font-semibold text-zinc-300 hover:text-amber-300 transition-colors"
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
    <div className="h-full w-full flex gap-3 overflow-x-auto pb-1">
      {COLUMNS.map((col) => {
        const columnLeads = leads.filter((l) => l.status === col.id);

        return (
          <div
            key={col.id}
            className="h-full w-[265px] xl:flex-1 xl:min-w-[230px] shrink-0 flex flex-col rounded-xl border border-white/[0.07] bg-[#0e1015] overflow-hidden"
          >
            {/* Column Header */}
            <div className="shrink-0 flex items-center justify-between px-3.5 py-2.5 border-b border-white/[0.06] bg-[#11141a]">
              <div className="flex items-center gap-2">
                <span className={`h-2 w-2 rounded-full ${col.accentDot}`} />
                <span className="font-semibold text-xs text-zinc-100 truncate">
                  {col.title}
                </span>
              </div>
              <span className="rounded-full bg-white/[0.06] px-2 py-0.5 text-[11px] font-semibold text-zinc-400">
                {columnLeads.length}
              </span>
            </div>

            {/* Column Cards */}
            <div className="flex-1 min-h-0 overflow-y-auto p-2 space-y-2">
              {columnLeads.length === 0 ? (
                <div className="h-24 flex items-center justify-center rounded-lg border border-dashed border-white/[0.06] text-[11px] text-zinc-600">
                  Vuota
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
