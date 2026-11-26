'use client';

import React from 'react';
import { CompanyLead, LeadStatus } from '../types/crm';
import { formatCurrency } from '../lib/utils';
import { generateWhatsAppUrl, interpolateTemplate } from '../lib/whatsapp';
import { OUTREACH_TEMPLATES } from '../data/templates';
import { MessageSquare, Eye, Trash2, MapPin } from 'lucide-react';

interface TableViewProps {
  leads: CompanyLead[];
  onSelectLead: (lead: CompanyLead) => void;
  onUpdateStatus: (leadId: string, status: LeadStatus) => void;
  onDeleteLead: (leadId: string) => void;
  onTrackContact: () => void;
}

const STATUS_OPTIONS: { value: LeadStatus; label: string }[] = [
  { value: 'da_contattare', label: 'Da contattare' },
  { value: 'contattato', label: 'Contattato' },
  { value: 'interessato', label: 'Interessato' },
  { value: 'bozza_inviata', label: 'Bozza inviata' },
  { value: 'chiuso', label: 'Chiuso' },
  { value: 'rifiutato', label: 'Archiviato' },
];

export const TableView: React.FC<TableViewProps> = ({
  leads,
  onSelectLead,
  onUpdateStatus,
  onDeleteLead,
  onTrackContact,
}) => {
  return (
    <div className="h-full w-full flex flex-col overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="flex-1 overflow-auto">
        <table className="w-full text-left text-[13px] border-collapse">
          <thead className="sticky top-0 z-10 border-b border-[var(--border-subtle)] bg-[var(--bg-chrome)] text-[var(--fg-muted)] font-semibold uppercase tracking-wider text-[11px]">
            <tr>
              <th className="py-3 px-4">Attività &amp; Zona</th>
              <th className="py-3 px-3">Categoria</th>
              <th className="py-3 px-3">Presenza</th>
              <th className="py-3 px-3">Contatto</th>
              <th className="py-3 px-3">Leva / Nota</th>
              <th className="py-3 px-3 text-right">Valore</th>
              <th className="py-3 px-3">Stato</th>
              <th className="py-3 px-4 text-right">Azioni</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]/60 text-[var(--fg-secondary)]">
            {leads.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-10 text-center text-[var(--fg-muted)]">
                  Nessuna attività presente.
                </td>
              </tr>
            ) : (
              leads.map((lead) => {
                const waNumber = lead.mobile || lead.phone;
                const matchingTemplate =
                  OUTREACH_TEMPLATES.find(
                    (t) => t.category === lead.category && t.channel === 'WhatsApp'
                  ) || OUTREACH_TEMPLATES[0];

                const msg = interpolateTemplate(matchingTemplate.content, {
                  companyName: lead.name,
                  zone: lead.zone,
                  painPoint: lead.painPoint,
                  hook: lead.hook,
                  suggestedPlan: lead.suggestedPlan,
                });

                const waUrl = generateWhatsAppUrl(waNumber, msg);

                return (
                  <tr
                    key={lead.id}
                    className="hover:bg-[var(--bg-raised)] transition-colors cursor-pointer group"
                    onClick={() => onSelectLead(lead)}
                  >
                    <td className="py-2.5 px-4">
                      <div className="font-semibold text-[var(--fg-primary)] group-hover:text-[var(--accent)] transition-colors">
                        {lead.name}
                      </div>
                      <div className="flex items-center gap-1 text-xs text-[var(--fg-muted)] mt-0.5">
                        <MapPin className="h-3 w-3 shrink-0" strokeWidth={1.75} />
                        <span className="truncate max-w-[200px]">{lead.zone || lead.address}</span>
                      </div>
                    </td>

                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-chrome)] px-2 py-0.5 text-xs font-medium text-[var(--fg-secondary)]">
                        {lead.category.split('&')[0].trim()}
                      </span>
                    </td>

                    <td className="py-2.5 px-3 whitespace-nowrap text-xs text-[var(--fg-secondary)]">
                      {lead.presenceType}
                    </td>

                    <td className="py-2.5 px-3 whitespace-nowrap font-mono tabular-nums text-xs">
                      {lead.mobile ? (
                        <span className="text-[var(--state-success)]">{lead.mobile}</span>
                      ) : lead.phone ? (
                        <span className="text-[var(--fg-secondary)]">{lead.phone}</span>
                      ) : (
                        <span className="text-[var(--fg-muted)]">—</span>
                      )}
                    </td>

                    <td className="py-2.5 px-3 max-w-[240px]">
                      <p className="line-clamp-1 text-xs text-[var(--fg-secondary)]">{lead.hook}</p>
                    </td>

                    <td className="py-2.5 px-3 whitespace-nowrap text-right font-mono tabular-nums font-medium text-[var(--fg-primary)]">
                      {formatCurrency(lead.estimatedValue)}
                    </td>

                    <td className="py-2.5 px-3 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <select
                        value={lead.status}
                        onChange={(e) => onUpdateStatus(lead.id, e.target.value as LeadStatus)}
                        className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-2 py-1 text-xs text-[var(--fg-primary)] focus:border-[var(--accent)] focus:outline-none"
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="py-2.5 px-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1.5">
                        {waNumber && (
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noreferrer"
                            onClick={() => onTrackContact()}
                            title="Invia WhatsApp"
                            className="flex h-7 items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-chrome)] hover:bg-[var(--bg-raised)] text-[var(--fg-primary)] px-2 text-xs font-medium transition-colors"
                          >
                            <MessageSquare className="h-3 w-3 text-[var(--state-success)]" />
                            <span>WA</span>
                          </a>
                        )}

                        <button
                          onClick={() => onSelectLead(lead)}
                          title="Apri scheda"
                          className="flex h-7 w-7 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-chrome)] text-[var(--fg-secondary)] hover:text-[var(--accent)] transition-colors"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>

                        <button
                          onClick={() => {
                            if (window.confirm(`Eliminare ${lead.name}?`)) {
                              onDeleteLead(lead.id);
                            }
                          }}
                          title="Elimina"
                          className="flex h-7 w-7 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-chrome)] text-[var(--fg-muted)] hover:text-[var(--state-danger)] transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
