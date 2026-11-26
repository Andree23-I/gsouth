'use client';

import React from 'react';
import { CompanyLead, LeadStatus } from '../types/crm';
import { LeadCard } from './LeadCard';
import { Inbox, PlusCircle, RotateCcw } from 'lucide-react';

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
  accentDot: string;
}

const COLUMNS: ColumnConfig[] = [
  { id: 'da_contattare', title: 'Da Contattare', accentDot: 'bg-amber-400' },
  { id: 'contattato', title: 'Contattato', accentDot: 'bg-[var(--accent)]' },
  { id: 'interessato', title: 'Interessato', accentDot: 'bg-cyan-400' },
  { id: 'bozza_inviata', title: 'Bozza Inviata', accentDot: 'bg-purple-400' },
  { id: 'chiuso', title: 'Chiuso (Vinto)', accentDot: 'bg-emerald-400' },
  { id: 'rifiutato', title: 'Archiviato', accentDot: 'bg-zinc-500' },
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
      <div className="h-full w-full flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-chrome)] p-8 text-center">
        <div className="rounded-full bg-[var(--bg-surface)] p-3 text-[var(--accent)] mb-3 border border-[var(--border-subtle)]">
          <Inbox className="h-5 w-5" strokeWidth={1.75} />
        </div>
        <h3 className="text-sm font-semibold text-[var(--fg-primary)]">Nessuna attività trovata</h3>
        <p className="text-[13px] text-[var(--fg-secondary)] max-w-sm mt-1 mb-5 leading-relaxed">
          Puoi aggiungere una nuova azienda, cercarne sulla mappa oppure ripristinare i 17 contatti iniziali di Salerno.
        </p>
        <div className="flex items-center gap-2.5">
          {onOpenAddModal && (
            <button
              onClick={onOpenAddModal}
              className="flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] transition-colors"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              <span>Nuova Azienda</span>
            </button>
          )}
          {onResetData && (
            <button
              onClick={onResetData}
              className="flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--fg-secondary)] hover:text-[var(--fg-primary)] transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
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
            className="h-full w-[268px] xl:flex-1 xl:min-w-[232px] shrink-0 flex flex-col rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-chrome)] overflow-hidden"
          >
            <div className="shrink-0 flex items-center justify-between px-3.5 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
              <div className="flex items-center gap-2">
                <span className={`h-2 w-2 rounded-full ${col.accentDot}`} />
                <span className="font-semibold text-[13px] text-[var(--fg-primary)] truncate">
                  {col.title}
                </span>
              </div>
              <span className="rounded-md bg-[var(--bg-inset)] px-2 py-0.5 text-[11px] font-mono tabular-nums text-[var(--fg-muted)]">
                {columnLeads.length}
              </span>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto p-2.5 space-y-2.5">
              {columnLeads.length === 0 ? (
                <div className="h-24 flex items-center justify-center rounded-lg border border-dashed border-[var(--border-subtle)] text-xs text-[var(--fg-muted)]">
                  Nessuna attività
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
