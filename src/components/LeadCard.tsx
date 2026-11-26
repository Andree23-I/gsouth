'use client';

import React from 'react';
import { CompanyLead, LeadStatus } from '../types/crm';
import { generateWhatsAppUrl, interpolateTemplate } from '../lib/whatsapp';
import { formatCurrency } from '../lib/utils';
import { OUTREACH_TEMPLATES } from '../data/templates';
import { MapPin, ArrowRight, MessageSquare } from 'lucide-react';

interface LeadCardProps {
  lead: CompanyLead;
  onSelectLead: (lead: CompanyLead) => void;
  onAdvanceStatus: (leadId: string, nextStatus: LeadStatus) => void;
  onTrackContact: () => void;
}

const NEXT_STAGE_MAP: Record<LeadStatus, LeadStatus | null> = {
  da_contattare: 'contattato',
  contattato: 'interessato',
  interessato: 'bozza_inviata',
  bozza_inviata: 'chiuso',
  chiuso: null,
  rifiutato: null,
};

const CATEGORY_DOTS: Record<string, { dot: string; text: string }> = {
  'Ristorazione & Food': { dot: 'bg-amber-400', text: 'text-amber-300' },
  'Fotografi & Wedding': { dot: 'bg-pink-400', text: 'text-pink-300' },
  'Barber & Beauty': { dot: 'bg-cyan-400', text: 'text-cyan-300' },
  'Salute & Fisioterapia': { dot: 'bg-emerald-400', text: 'text-emerald-300' },
  'Fitness & CrossFit': { dot: 'bg-orange-400', text: 'text-orange-300' },
  'Studi Professionali': { dot: 'bg-sky-400', text: 'text-sky-300' },
  Altro: { dot: 'bg-zinc-400', text: 'text-zinc-400' },
};

export const LeadCard: React.FC<LeadCardProps> = ({
  lead,
  onSelectLead,
  onAdvanceStatus,
  onTrackContact,
}) => {
  const nextStatus = NEXT_STAGE_MAP[lead.status];

  const matchingTemplate =
    OUTREACH_TEMPLATES.find((t) => t.category === lead.category && t.channel === 'WhatsApp') ||
    OUTREACH_TEMPLATES[0];

  const personalizedMessage = interpolateTemplate(matchingTemplate.content, {
    companyName: lead.name,
    zone: lead.zone,
    painPoint: lead.painPoint,
    hook: lead.hook,
    suggestedPlan: lead.suggestedPlan,
  });

  const waNumber = lead.mobile || lead.phone;
  const waUrl = generateWhatsAppUrl(waNumber, personalizedMessage);
  const catStyle = CATEGORY_DOTS[lead.category] || CATEGORY_DOTS['Altro'];

  const handleWhatsApp = (e: React.MouseEvent) => {
    e.stopPropagation();
    onTrackContact();
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  const handleAdvance = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (nextStatus) {
      onAdvanceStatus(lead.id, nextStatus);
    }
  };

  return (
    <div
      onClick={() => onSelectLead(lead)}
      className="group relative flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 hover:border-[var(--border-strong)] hover:bg-[var(--bg-raised)] transition-colors cursor-pointer"
    >
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span className={`flex items-center gap-1.5 font-medium truncate ${catStyle.text}`}>
            <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${catStyle.dot}`} />
            <span className="truncate">{lead.category.split('&')[0].trim()}</span>
          </span>
          <span className="shrink-0 font-mono tabular-nums text-[var(--fg-secondary)]">
            {formatCurrency(lead.estimatedValue || 599)}
          </span>
        </div>

        <h4 className="font-semibold text-[13.5px] text-[var(--fg-primary)] group-hover:text-[var(--accent)] transition-colors line-clamp-1">
          {lead.name}
        </h4>

        <div className="flex items-center gap-1.5 text-xs text-[var(--fg-muted)]">
          <MapPin className="h-3 w-3 shrink-0" strokeWidth={1.75} />
          <span className="truncate">{lead.zone || lead.address}</span>
        </div>

        {lead.hook && (
          <p className="text-xs text-[var(--fg-secondary)] line-clamp-2 leading-[1.45] pt-0.5">
            {lead.hook}
          </p>
        )}
      </div>

      <div className="mt-3 pt-2.5 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
        {waNumber ? (
          <button
            onClick={handleWhatsApp}
            title="Apri WhatsApp con messaggio personalizzato"
            className="flex-1 flex items-center justify-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-chrome)] hover:bg-[var(--bg-raised)] text-[var(--fg-primary)] py-1.5 px-2.5 text-xs font-medium transition-colors"
          >
            <MessageSquare className="h-3.5 w-3.5 text-[var(--state-success)]" strokeWidth={1.75} />
            <span>WhatsApp</span>
          </button>
        ) : (
          <span className="text-[11px] text-[var(--fg-muted)] px-1">Apri scheda</span>
        )}

        {nextStatus && (
          <button
            onClick={handleAdvance}
            title={`Sposta in ${nextStatus}`}
            className="flex items-center gap-1 rounded-lg bg-[var(--bg-inset)] hover:bg-[var(--accent)] hover:text-[var(--accent-fg)] px-2.5 py-1.5 text-xs font-medium text-[var(--fg-secondary)] transition-colors"
          >
            <span>Avanza</span>
            <ArrowRight className="h-3 w-3" strokeWidth={1.75} />
          </button>
        )}
      </div>
    </div>
  );
};
