'use client';

import React from 'react';
import { CompanyLead, LeadStatus } from '../types/crm';
import { generateWhatsAppUrl, interpolateTemplate } from '../lib/whatsapp';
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

const CATEGORY_COLORS: Record<string, string> = {
  'Ristorazione & Food': 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  'Fotografi & Wedding': 'bg-fuchsia-500/15 text-fuchsia-400 border-fuchsia-500/30',
  'Barber & Beauty': 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30',
  'Salute & Fisioterapia': 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  'Fitness & CrossFit': 'bg-rose-500/15 text-rose-400 border-rose-500/30',
  'Studi Professionali': 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30',
  Altro: 'bg-gray-500/15 text-gray-400 border-gray-500/30',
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
      className="group relative flex flex-col justify-between rounded-lg border border-brand-border bg-brand-card p-2.5 shadow-sm hover:border-brand-blue/60 hover:bg-brand-cardHover transition-all cursor-pointer text-xs"
    >
      <div>
        {/* Header tags */}
        <div className="flex items-center justify-between gap-1 mb-1">
          <span
            className={`rounded px-1.5 py-0.2 text-[9px] font-bold border truncate ${
              CATEGORY_COLORS[lead.category] || CATEGORY_COLORS['Altro']
            }`}
          >
            {lead.category.split('&')[0]}
          </span>
          <span className="text-[9px] text-brand-muted truncate max-w-[80px]">
            {lead.presenceType}
          </span>
        </div>

        {/* Company Name */}
        <h4 className="font-bold text-xs text-white group-hover:text-brand-blue transition-colors line-clamp-1">
          {lead.name}
        </h4>

        {/* Location */}
        <div className="flex items-center gap-1 text-[10px] text-brand-muted mt-0.5">
          <MapPin className="h-2.5 w-2.5 shrink-0 text-gray-500" />
          <span className="truncate">{lead.zone || lead.address}</span>
        </div>

        {/* Sales Hook / Leva */}
        <p className="mt-1.5 text-[10px] text-gray-300 line-clamp-2 leading-tight bg-[#090a0c] p-1.5 rounded border border-brand-border/60">
          {lead.hook}
        </p>
      </div>

      {/* Action Row */}
      <div className="mt-2 pt-1.5 border-t border-brand-border/60 flex items-center justify-between gap-1">
        {waNumber ? (
          <button
            onClick={handleWhatsApp}
            title="Apri WhatsApp con messaggio personalizzato"
            className="flex-1 flex items-center justify-center gap-1 rounded bg-emerald-500/20 hover:bg-emerald-500/40 text-emerald-400 border border-emerald-500/40 py-1 px-1.5 text-[10px] font-bold transition-colors"
          >
            <MessageSquare className="h-3 w-3" />
            <span>WhatsApp</span>
          </button>
        ) : (
          <span className="text-[9px] text-gray-500 italic">No numero</span>
        )}

        {nextStatus && (
          <button
            onClick={handleAdvance}
            title={`Avanza a ${nextStatus}`}
            className="flex items-center gap-0.5 rounded border border-brand-border bg-[#090a0c] px-2 py-1 text-[10px] font-semibold text-gray-300 hover:text-brand-blue hover:border-brand-blue transition-colors"
          >
            <span>Avanza</span>
            <ArrowRight className="h-2.5 w-2.5" />
          </button>
        )}
      </div>
    </div>
  );
};
