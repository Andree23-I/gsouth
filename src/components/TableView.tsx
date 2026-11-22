'use client';

import React from 'react';
import { CompanyLead, LeadStatus } from '../types/crm';
import { formatCurrency } from '../lib/utils';
import { generateWhatsAppUrl, interpolateTemplate } from '../lib/whatsapp';
import { OUTREACH_TEMPLATES } from '../data/templates';
import {
  MessageSquare,
  Phone,
  Eye,
  Trash2,
  MapPin,
} from 'lucide-react';

interface TableViewProps {
  leads: CompanyLead[];
  onSelectLead: (lead: CompanyLead) => void;
  onUpdateStatus: (leadId: string, status: LeadStatus) => void;
  onDeleteLead: (leadId: string) => void;
  onTrackContact: () => void;
}

const STATUS_OPTIONS: { value: LeadStatus; label: string }[] = [
  { value: 'da_contattare', label: '📌 Da contattare' },
  { value: 'contattato', label: '🚀 Contattato' },
  { value: 'interessato', label: '💬 Interessato' },
  { value: 'bozza_inviata', label: '🎨 Bozza Inviata' },
  { value: 'chiuso', label: '🏆 Chiuso' },
  { value: 'rifiutato', label: '❌ Rifiutato' },
];

export const TableView: React.FC<TableViewProps> = ({
  leads,
  onSelectLead,
  onUpdateStatus,
  onDeleteLead,
  onTrackContact,
}) => {
  return (
    <div className="h-full w-full flex flex-col overflow-hidden rounded-xl border border-brand-border bg-brand-card">
      <div className="flex-1 overflow-auto">
        <table className="w-full text-left text-xs">
          <thead className="sticky top-0 z-10 border-b border-brand-border bg-[#0d0f12] text-gray-400 font-semibold uppercase tracking-wider text-[10px]">
            <tr>
              <th className="py-2.5 px-3">Attività & Zona</th>
              <th className="py-2.5 px-2">Nicchia</th>
              <th className="py-2.5 px-2">Presenza</th>
              <th className="py-2.5 px-2">Contatti</th>
              <th className="py-2.5 px-2">Leva / Hook</th>
              <th className="py-2.5 px-2">Valore</th>
              <th className="py-2.5 px-2">Stato</th>
              <th className="py-2.5 px-3 text-right">Azioni</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-border/60 text-gray-300">
            {leads.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-brand-muted">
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
                    className="hover:bg-brand-cardHover/70 transition-colors cursor-pointer group"
                    onClick={() => onSelectLead(lead)}
                  >
                    {/* Business Name */}
                    <td className="py-2 px-3">
                      <div className="font-bold text-white group-hover:text-brand-blue transition-colors">
                        {lead.name}
                      </div>
                      <div className="flex items-center gap-1 text-[10px] text-brand-muted">
                        <MapPin className="h-2.5 w-2.5 shrink-0" />
                        <span className="truncate max-w-[180px]">{lead.zone || lead.address}</span>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="py-2 px-2 whitespace-nowrap">
                      <span className="rounded border border-brand-border bg-[#090a0c] px-1.5 py-0.5 text-[10px] font-semibold text-gray-300">
                        {lead.category.split('&')[0]}
                      </span>
                    </td>

                    {/* Presence Type */}
                    <td className="py-2 px-2 whitespace-nowrap">
                      <span className="text-[10px] text-orange-400 font-bold">
                        {lead.presenceType}
                      </span>
                    </td>

                    {/* Contacts */}
                    <td className="py-2 px-2 whitespace-nowrap font-mono text-[11px]">
                      {lead.mobile ? (
                        <span className="text-emerald-400">{lead.mobile}</span>
                      ) : lead.phone ? (
                        <span className="text-gray-300">{lead.phone}</span>
                      ) : (
                        <span className="text-gray-500 text-[10px]">-</span>
                      )}
                    </td>

                    {/* Hook */}
                    <td className="py-2 px-2 max-w-[220px]">
                      <p className="line-clamp-1 text-[11px] text-gray-300">
                        {lead.hook}
                      </p>
                    </td>

                    {/* Value */}
                    <td className="py-2 px-2 whitespace-nowrap font-bold text-emerald-400">
                      {formatCurrency(lead.estimatedValue)}
                    </td>

                    {/* Status Select */}
                    <td className="py-2 px-2 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <select
                        value={lead.status}
                        onChange={(e) => onUpdateStatus(lead.id, e.target.value as LeadStatus)}
                        className="rounded border border-brand-border bg-[#090a0c] px-1.5 py-0.5 text-xs text-white focus:border-brand-blue focus:outline-none"
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </td>

                    {/* Actions */}
                    <td className="py-2 px-3 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1">
                        {waNumber && (
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noreferrer"
                            onClick={() => onTrackContact()}
                            title="Invia WhatsApp"
                            className="flex h-6 items-center gap-1 rounded bg-emerald-600/20 hover:bg-emerald-600/40 text-emerald-400 border border-emerald-500/30 px-1.5 text-[10px] font-bold"
                          >
                            <MessageSquare className="h-2.5 w-2.5" />
                            <span>WA</span>
                          </a>
                        )}

                        <button
                          onClick={() => onSelectLead(lead)}
                          title="Vedi scheda"
                          className="flex h-6 w-6 items-center justify-center rounded border border-brand-border bg-[#090a0c] text-gray-300 hover:text-brand-blue"
                        >
                          <Eye className="h-3 w-3" />
                        </button>

                        <button
                          onClick={() => {
                            if (window.confirm(`Eliminare ${lead.name}?`)) {
                              onDeleteLead(lead.id);
                            }
                          }}
                          title="Elimina"
                          className="flex h-6 w-6 items-center justify-center rounded border border-brand-border bg-[#090a0c] text-gray-500 hover:text-rose-400"
                        >
                          <Trash2 className="h-3 w-3" />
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
