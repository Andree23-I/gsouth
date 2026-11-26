'use client';

import React, { useState } from 'react';
import { InboundDraftRequest, InboundStatus } from '../types/inboundLead';
import { CompanyLead } from '../types/crm';
import { formatDate } from '../lib/utils';
import { generateWhatsAppUrl } from '../lib/whatsapp';
import {
  Inbox,
  MessageSquare,
  Mail,
  Phone,
  Calendar,
  Sparkles,
  ArrowRight,
  Trash2,
  Search,
  CheckCircle2,
  Clock,
  Layers,
  FileCheck,
  CreditCard,
} from 'lucide-react';

interface InboundRequestsViewProps {
  drafts: InboundDraftRequest[];
  onUpdateStatus: (draftId: string, status: InboundStatus) => void;
  onDeleteDraft: (draftId: string) => void;
  onConvertToOutbound: (draft: InboundDraftRequest) => void;
  onConvertToSubscription?: (draft: InboundDraftRequest) => void;
}

const STATUS_BADGES: Record<string, { label: string; dot: string; style: string }> = {
  Nuovo: {
    label: 'Nuovo',
    dot: 'bg-amber-400',
    style: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  },
  'In Lavorazione': {
    label: 'In Lavorazione',
    dot: 'bg-[var(--accent)]',
    style: 'bg-[var(--accent)]/15 text-[var(--accent)] border-[var(--accent)]/30',
  },
  'Bozza Pronta': {
    label: 'Bozza Pronta',
    dot: 'bg-purple-400',
    style: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
  },
  Completato: {
    label: 'Completato',
    dot: 'bg-emerald-400',
    style: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  },
  'Bozza Inviata': {
    label: 'Bozza Inviata',
    dot: 'bg-purple-400',
    style: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
  },
  Approvato: {
    label: 'Approvato',
    dot: 'bg-emerald-400',
    style: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  },
  Archiviato: {
    label: 'Archiviato',
    dot: 'bg-zinc-500',
    style: 'bg-zinc-500/15 text-zinc-400 border-zinc-600/40',
  },
};

export const InboundRequestsView: React.FC<InboundRequestsViewProps> = ({
  drafts,
  onUpdateStatus,
  onDeleteDraft,
  onConvertToOutbound,
  onConvertToSubscription,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');

  const filtered = drafts.filter((d) => {
    if (selectedStatus !== 'all' && d.status !== selectedStatus) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchesName = d.name?.toLowerCase().includes(q) || false;
      const matchesBiz = d.business?.toLowerCase().includes(q) || false;
      const matchesEmail = d.email?.toLowerCase().includes(q) || false;
      const matchesNotes = d.notes?.toLowerCase().includes(q) || false;
      if (!matchesName && !matchesBiz && !matchesEmail && !matchesNotes) {
        return false;
      }
    }
    return true;
  });

  return (
    <div className="h-full w-full flex flex-col overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-chrome)]">
      {/* Top Filter and Controls Bar */}
      <div className="shrink-0 flex flex-wrap items-center justify-between gap-3 p-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="relative w-52 sm:w-64">
          <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--fg-muted)]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cerca richieste..."
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] py-1.5 pl-8 pr-3 text-xs text-[var(--fg-primary)] placeholder-[var(--fg-muted)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-0.5 overflow-x-auto">
          {(['all', 'Nuovo', 'In Lavorazione', 'Bozza Pronta', 'Completato'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setSelectedStatus(st)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                selectedStatus === st
                  ? 'bg-[var(--bg-raised)] text-[var(--fg-primary)] font-semibold'
                  : 'text-[var(--fg-muted)] hover:text-[var(--fg-primary)]'
              }`}
            >
              {st === 'all' ? `Tutte (${drafts.length})` : st}
            </button>
          ))}
        </div>
      </div>

      {/* Main List */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3">
        {drafts.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-subtle)] text-center p-6 text-xs text-[var(--fg-muted)]">
            <div className="rounded-full bg-[var(--bg-surface)] p-3 text-[var(--accent)] mb-3 border border-[var(--border-subtle)]">
              <Inbox className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <h4 className="font-semibold text-sm text-[var(--fg-primary)] mb-1">
              Nessuna richiesta bozza ricevuta finora
            </h4>
            <p className="max-w-md text-[var(--fg-secondary)] text-[13px] leading-relaxed">
              Quando un potenziale cliente compila il form su <span className="font-mono text-[var(--accent)]">southdvstudio.eu/richiedi-bozza</span>, la richiesta comparirà qui in tempo reale.
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="h-44 flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-subtle)] text-center text-xs text-[var(--fg-muted)]">
            <Inbox className="h-5 w-5 mb-2" strokeWidth={1.75} />
            <p>Nessuna richiesta trovata con i filtri selezionati.</p>
          </div>
        ) : (
          filtered.map((draft) => {
            const waNumber = draft.phone;
            const waPitch = `Ciao ${draft.name}!
Ho ricevuto la tua richiesta per la bozza gratuita del sito web di "${draft.business}" inviata da southdv.studio.

Stiamo già preparando la prima anteprima navigabile da smartphone per farti vedere il risultato a costo zero.

Hai qualche preferenza particolare sui colori o qualche foto specifica dei tuoi servizi da inserire?

Buona giornata da southdv.studio!`;

            const waUrl = generateWhatsAppUrl(waNumber || '', waPitch);
            const badge = STATUS_BADGES[draft.status] || STATUS_BADGES.Nuovo;

            return (
              <div
                key={draft.id}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 hover:border-[var(--border-strong)] transition-colors space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-medium border ${badge.style}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${badge.dot}`} />
                      {badge.label}
                    </span>
                    <h4 className="font-semibold text-sm text-[var(--fg-primary)]">{draft.business}</h4>
                    <span className="text-xs text-[var(--fg-muted)]">({draft.name})</span>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-[var(--fg-muted)]">
                    <span className="rounded-md bg-[var(--bg-chrome)] px-2 py-0.5 border border-[var(--border-subtle)] text-[var(--fg-secondary)] font-medium">
                      {draft.plan}
                    </span>
                    <span className="flex items-center gap-1 font-mono tabular-nums text-[11px]">
                      <Calendar className="h-3.5 w-3.5" strokeWidth={1.75} />
                      {formatDate(draft.created_at)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-5 text-xs text-[var(--fg-secondary)]">
                  {waNumber ? (
                    <span className="flex items-center gap-1.5 font-mono tabular-nums text-[var(--state-success)]">
                      <Phone className="h-3.5 w-3.5" strokeWidth={1.75} /> {waNumber}
                    </span>
                  ) : (
                    <span className="text-[var(--fg-muted)]">Nessun telefono</span>
                  )}
                  {draft.email && (
                    <span className="flex items-center gap-1.5 font-mono text-[var(--fg-secondary)]">
                      <Mail className="h-3.5 w-3.5 text-[var(--fg-muted)]" strokeWidth={1.75} /> {draft.email}
                    </span>
                  )}
                </div>

                {draft.notes && (
                  <p className="text-[13px] text-[var(--fg-secondary)] leading-relaxed border-t border-[var(--border-subtle)]/50 pt-2.5">
                    {draft.notes}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-[var(--border-subtle)]">
                  <div className="flex items-center gap-2">
                    <label className="text-xs text-[var(--fg-muted)]">Stato:</label>
                    <select
                      value={draft.status}
                      onChange={(e) => onUpdateStatus(draft.id, e.target.value as InboundStatus)}
                      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-2.5 py-1 text-xs text-[var(--fg-primary)] focus:border-[var(--accent)] focus:outline-none"
                    >
                      <option value="Nuovo">Nuovo</option>
                      <option value="In Lavorazione">In Lavorazione</option>
                      <option value="Bozza Pronta">Bozza Pronta</option>
                      <option value="Completato">Completato</option>
                      <option value="Bozza Inviata">Bozza Inviata (Legacy)</option>
                      <option value="Approvato">Approvato (Legacy)</option>
                      <option value="Archiviato">Archiviato</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-2 ml-auto flex-wrap">
                    {waNumber && (
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-chrome)] hover:bg-[var(--bg-raised)] text-[var(--fg-primary)] px-2.5 py-1.5 text-xs font-medium transition-colors"
                      >
                        <MessageSquare className="h-3.5 w-3.5 text-[var(--state-success)]" />
                        <span>WhatsApp</span>
                      </a>
                    )}

                    {draft.email && (
                      <a
                        href={`mailto:${draft.email}?subject=${encodeURIComponent(
                          `Bozza reale gratuita per ${draft.business} — southdv.studio`
                        )}&body=${encodeURIComponent(waPitch)}`}
                        className="flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-chrome)] hover:bg-[var(--bg-raised)] text-[var(--fg-secondary)] hover:text-[var(--fg-primary)] px-2.5 py-1.5 text-xs font-medium transition-colors"
                      >
                        <Mail className="h-3.5 w-3.5" />
                        <span>Email</span>
                      </a>
                    )}

                    {onConvertToSubscription && (
                      <button
                        onClick={() => onConvertToSubscription(draft)}
                        className="flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-chrome)] hover:bg-[var(--bg-raised)] text-[var(--fg-secondary)] hover:text-[var(--fg-primary)] px-2.5 py-1.5 text-xs font-medium transition-colors"
                      >
                        <CreditCard className="h-3.5 w-3.5 text-[var(--fg-muted)]" />
                        <span>Converti in Abbonamento</span>
                      </button>
                    )}

                    <button
                      onClick={() => onConvertToOutbound(draft)}
                      className="flex items-center gap-1.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)] px-3 py-1.5 text-xs font-semibold transition-colors"
                    >
                      <ArrowRight className="h-3.5 w-3.5" />
                      <span>In Pipeline</span>
                    </button>

                    <button
                      onClick={() => {
                        if (window.confirm(`Eliminare la richiesta di ${draft.business}?`)) {
                          onDeleteDraft(draft.id);
                        }
                      }}
                      className="rounded-lg p-1.5 text-[var(--fg-muted)] hover:text-[var(--state-danger)] hover:bg-[var(--bg-raised)] transition-colors"
                      title="Elimina richiesta"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
