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
  'Fotografi & Wedding': { dot: 'bg-fuchsia-400', text: 'text-fuchsia-300' },
  'Barber & Beauty': { dot: 'bg-cyan-400', text: 'text-cyan-300' },
  'Salute & Fisioterapia': { dot: 'bg-emerald-400', text: 'text-emerald-300' },
  'Fitness & CrossFit': { dot: 'bg-rose-400', text: 'text-rose-300' },
  'Studi Professionali': { dot: 'bg-indigo-400', text: 'text-indigo-300' },
  Altro: { dot: 'bg-zinc-400', text: 'text-zinc-300' },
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
      className="group relative flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#14171d] p-3 hover:border-[#1c9cf0]/50 hover:bg-[#181c24] transition-all cursor-pointer"
    >
      <div className="space-y-1.5">
        {/* Top line: subtle category dot + value */}
        <div className="flex items-center justify-between gap-2 text-[10px]">
          <span className={`flex items-center gap-1.5 font-medium truncate ${catStyle.text}`}>
            <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${catStyle.dot}`} />
            <span className="truncate">{lead.category.split('&')[0].trim()}</span>
          </span>
          <span className="shrink-0 font-semibold text-zinc-400">
            {formatCurrency(lead.estimatedValue || 599)}
          </span>
        </div>

        {/* Company Name */}
        <h4 className="font-semibold text-[13px] text-white group-hover:text-[#1c9cf0] transition-colors line-clamp-1">
          {lead.name}
        </h4>

        {/* Location */}
        <div className="flex items-center gap-1 text-[11px] text-zinc-400">
          <MapPin className="h-3 w-3 shrink-0 text-zinc-500" />
          <span className="truncate">{lead.zone || lead.address}</span>
        </div>

        {/* Hook */}
        {lead.hook && (
          <p className="text-[11px] text-zinc-400 line-clamp-2 leading-relaxed pt-0.5">
            {lead.hook}
          </p>
        )}
      </div>

      {/* Action Row */}
      <div className="mt-3 pt-2 border-t border-white/[0.06] flex items-center justify-between gap-1.5">
        {waNumber ? (
          <button
            onClick={handleWhatsApp}
            title="Invia messaggio su WhatsApp"
            className="flex-1 flex items-center justify-center gap-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 py-1.5 px-2 text-[11px] font-semibold transition-colors"
          >
            <MessageSquare className="h-3 w-3" />
            <span>WhatsApp</span>
          </button>
        ) : (
          <span className="text-[10px] text-zinc-500 px-1">Solo scheda</span>
        )}

        {nextStatus && (
          <button
            onClick={handleAdvance}
            title={`Sposta in ${nextStatus}`}
            className="flex items-center gap-1 rounded-lg border border-white/[0.08] bg-white/[0.03] hover:bg-[#1c9cf0] hover:text-black hover:border-[#1c9cf0] px-2.5 py-1.5 text-[11px] font-semibold text-zinc-300 transition-colors"
          >
            <span>Avanza</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        )}
      </div>
    </div>
  );
};
