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

const STATUS_BADGES: Record<string, { label: string; style: string }> = {
  Nuovo: {
    label: '🟡 Nuovo',
    style: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  },
  'In Lavorazione': {
    label: '🔵 In Lavorazione',
    style: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  },
  'Bozza Pronta': {
    label: '🟣 Bozza Pronta',
    style: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
  },
  Completato: {
    label: '🟢 Completato',
    style: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  },
  'Bozza Inviata': {
    label: '🟣 Bozza Inviata',
    style: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
  },
  Approvato: {
    label: '🟢 Approvato',
    style: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  },
  Archiviato: {
    label: '⚪ Archiviato',
    style: 'bg-gray-700/20 text-gray-400 border-gray-700',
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
    <div className="h-full w-full flex flex-col overflow-hidden rounded-xl border border-brand-border bg-brand-card">
      {/* Top Filter and Controls Bar */}
      <div className="shrink-0 flex flex-wrap items-center justify-between gap-2.5 p-3 border-b border-brand-border bg-[#0d0f12]">
        <div className="flex items-center gap-2">
          <div className="rounded-lg bg-purple-500/15 p-1.5 text-purple-400 border border-purple-500/30">
            <Inbox className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-bold text-xs text-white">Richieste Bozze dal Sito Web</h3>
            <p className="text-[10px] text-brand-muted">
              Contatti in entrata dal form /richiedi-bozza di southdv.studio
            </p>
          </div>
        </div>

        {/* Search */}
        <div className="relative w-48 sm:w-64">
          <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-brand-muted" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cerca richieste..."
            className="w-full rounded-md border border-brand-border bg-[#090a0c] py-1 pl-7 pr-3 text-xs text-white placeholder-brand-muted focus:border-brand-blue focus:outline-none"
          />
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto">
          {(['all', 'Nuovo', 'In Lavorazione', 'Bozza Pronta', 'Completato'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setSelectedStatus(st)}
              className={`rounded-md px-2 py-0.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedStatus === st
                  ? 'bg-brand-blue text-black font-bold'
                  : 'bg-[#090a0c] text-gray-400 hover:text-white border border-brand-border'
              }`}
            >
              {st === 'all' ? `Tutte (${drafts.length})` : st}
            </button>
          ))}
        </div>
      </div>

      {/* Main List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5 scrollbar-thin">
        {drafts.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center rounded-xl border border-dashed border-brand-border/60 text-center p-6 text-xs text-brand-muted">
            <div className="rounded-full bg-purple-500/10 p-3 text-purple-400 mb-2">
              <Inbox className="h-6 w-6" />
            </div>
            <h4 className="font-bold text-sm text-white mb-1">Nessuna richiesta bozza ricevuta finora</h4>
            <p className="max-w-md text-gray-400 text-xs">
              Quando un potenziale cliente compilerà il form pubblico su <strong className="text-brand-blue">southdvstudio.eu/richiedi-bozza</strong>, la sua richiesta comparirà qui in automatico e in tempo reale!
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="h-44 flex flex-col items-center justify-center rounded-xl border border-dashed border-brand-border/60 text-center text-xs text-brand-muted">
            <Inbox className="h-6 w-6 mb-1 text-gray-500" />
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

            return (
              <div
                key={draft.id}
                className="rounded-xl border border-brand-border bg-[#0d0f12] p-3.5 shadow-sm hover:border-gray-700 transition-colors"
              >
                {/* Header row */}
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-bold border ${
                        STATUS_BADGES[draft.status]?.style || STATUS_BADGES.Nuovo.style
                      }`}
                    >
                      {STATUS_BADGES[draft.status]?.label || draft.status}
                    </span>
                    <h4 className="font-extrabold text-sm text-white">{draft.business}</h4>
                    <span className="text-xs text-brand-muted">({draft.name})</span>
                  </div>

                  <div className="flex items-center gap-2 text-[11px] text-brand-muted">
                    <span className="rounded bg-brand-card px-2 py-0.5 border border-brand-border text-gray-300 font-semibold">
                      {draft.plan}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {formatDate(draft.created_at)}
                    </span>
                  </div>
                </div>

                {/* Contacts Row */}
                <div className="flex flex-wrap items-center gap-4 text-xs text-gray-300 mb-2.5 bg-[#090a0c] p-2 rounded-lg border border-brand-border/60">
                  {waNumber ? (
                    <span className="flex items-center gap-1 font-mono text-emerald-400">
                      <Phone className="h-3.5 w-3.5" /> {waNumber}
                    </span>
                  ) : (
                    <span className="text-gray-500 text-[11px]">Nessun telefono</span>
                  )}
                  {draft.email && (
                    <span className="flex items-center gap-1 text-gray-300">
                      <Mail className="h-3.5 w-3.5" /> {draft.email}
                    </span>
                  )}
                </div>

                {/* Notes & Submitted info */}
                {draft.notes && (
                  <p className="text-xs text-gray-300 leading-relaxed bg-[#121417] p-2.5 rounded-lg border border-brand-border/40 mb-3">
                    <span className="font-semibold text-brand-blue">Dati inviati dal cliente: </span>
                    {draft.notes}
                  </p>
                )}

                {/* Actions row */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-brand-border/60">
                  {/* Status Dropdown */}
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] text-brand-muted font-medium">Stato:</span>
                    <select
                      value={draft.status}
                      onChange={(e) => onUpdateStatus(draft.id, e.target.value as InboundStatus)}
                      className="rounded border border-brand-border bg-[#090a0c] px-2 py-1 text-xs text-white focus:border-brand-blue focus:outline-none"
                    >
                      <option value="Nuovo">🟡 Nuovo</option>
                      <option value="In Lavorazione">🔵 In Lavorazione</option>
                      <option value="Bozza Pronta">🟣 Bozza Pronta</option>
                      <option value="Completato">🟢 Completato</option>
                      <option value="Bozza Inviata">🟣 Bozza Inviata (Legacy)</option>
                      <option value="Approvato">🟢 Approvato (Legacy)</option>
                      <option value="Archiviato">⚪ Archiviato</option>
                    </select>
                  </div>

                  {/* Quick Outbound / Reply Buttons */}
                  <div className="flex items-center gap-1.5 ml-auto flex-wrap">
                    {waNumber && (
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1 rounded bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/40 px-2.5 py-1 text-xs font-bold transition-colors"
                        title="Invia messaggio WhatsApp di presa in carico"
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                        <span>Rispondi WhatsApp</span>
                      </a>
                    )}

                    {draft.email && (
                      <a
                        href={`mailto:${draft.email}?subject=${encodeURIComponent(
                          `Bozza reale gratuita per ${draft.business} — southdv.studio`
                        )}&body=${encodeURIComponent(waPitch)}`}
                        className="flex items-center gap-1 rounded border border-brand-border bg-[#090a0c] hover:bg-gray-800 text-gray-200 px-2 py-1 text-xs transition-colors"
                        title="Invia Email"
                      >
                        <Mail className="h-3.5 w-3.5" />
                        <span>Email</span>
                      </a>
                    )}

                    {/* Convert to Subscription */}
                    {onConvertToSubscription && (
                      <button
                        onClick={() => onConvertToSubscription(draft)}
                        className="flex items-center gap-1 rounded bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/40 px-2.5 py-1 text-xs font-bold transition-colors"
                        title="Attiva Abbonamento ricorrente (MRR) per questo cliente"
                      >
                        <CreditCard className="h-3.5 w-3.5 text-purple-400" />
                        <span>Converti in Abbonamento</span>
                      </button>
                    )}

                    {/* Convert to Outbound Lead */}
                    <button
                      onClick={() => onConvertToOutbound(draft)}
                      className="flex items-center gap-1 rounded bg-brand-blue hover:bg-brand-hover text-black px-2.5 py-1 text-xs font-bold shadow-neo-blue transition-colors"
                      title="Inserisci questo contatto nella Pipeline Outbound"
                    >
                      <ArrowRight className="h-3.5 w-3.5" />
                      <span>In Pipeline Outbound</span>
                    </button>

                    {/* Delete */}
                    <button
                      onClick={() => {
                        if (window.confirm(`Eliminare la richiesta di ${draft.business}?`)) {
                          onDeleteDraft(draft.id);
                        }
                      }}
                      className="rounded p-1 text-gray-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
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
