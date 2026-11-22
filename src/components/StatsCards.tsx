'use client';

import React from 'react';
import { CompanyLead } from '../types/crm';
import { formatCurrency } from '../lib/utils';
import {
  Flame,
  CheckCircle2,
  Euro,
  Users,
} from 'lucide-react';

interface StatsCardsProps {
  leads: CompanyLead[];
  dailyCount: number;
  onIncrementDaily: () => void;
}

export const StatsCards: React.FC<StatsCardsProps> = ({
  leads,
  dailyCount,
  onIncrementDaily,
}) => {
  const totalLeads = leads.length;

  const statusCounts = leads.reduce(
    (acc, lead) => {
      acc[lead.status] = (acc[lead.status] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  const totalPipelineValue = leads.reduce((sum, lead) => {
    if (lead.status !== 'rifiutato') {
      return sum + (lead.estimatedValue || 0);
    }
    return sum;
  }, 0);

  const targetPerDay = 4;

  return (
    <div className="w-full rounded-xl border border-brand-border bg-brand-card p-3 sm:px-4 shadow-sm flex flex-wrap items-center justify-between gap-3 text-xs">
      {/* Group 1: Pipeline Counters */}
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        <div className="flex items-center gap-1.5 font-bold text-white pr-2 border-r border-brand-border/60">
          <Users className="h-4 w-4 text-brand-blue" />
          <span>{totalLeads} Aziende</span>
        </div>

        <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 font-semibold">
          <span>Da contattare:</span>
          <strong>{statusCounts['da_contattare'] || 0}</strong>
        </div>

        <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-blue-500/10 text-brand-blue border border-blue-500/20 font-semibold">
          <span>Contattati:</span>
          <strong>{statusCounts['contattato'] || 0}</strong>
        </div>

        <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-semibold">
          <span>Interessati:</span>
          <strong>{statusCounts['interessato'] || 0}</strong>
        </div>

        <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-purple-500/10 text-purple-400 border border-purple-500/20 font-semibold">
          <span>Bozze inviate:</span>
          <strong>{statusCounts['bozza_inviata'] || 0}</strong>
        </div>

        <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold">
          <span>Clienti vinti:</span>
          <strong>{statusCounts['chiuso'] || 0}</strong>
        </div>
      </div>

      {/* Group 2: Pipeline value & Daily Tracker */}
      <div className="flex items-center gap-3 ml-auto">
        {/* Pipeline Value */}
        <div className="flex items-center gap-1 font-bold text-emerald-400 bg-emerald-950/30 px-2.5 py-1 rounded-lg border border-emerald-500/20">
          <Euro className="h-3.5 w-3.5" />
          <span>Pipeline: {formatCurrency(totalPipelineValue)}</span>
        </div>

        {/* Daily Target Counter */}
        <div className="flex items-center gap-2 bg-[#090a0c] px-3 py-1 rounded-lg border border-brand-border">
          <span className="flex items-center gap-1 text-amber-400 font-bold">
            <Flame className="h-3.5 w-3.5" />
            Oggi: {dailyCount}/{targetPerDay}
          </span>
          <button
            onClick={onIncrementDaily}
            className="rounded bg-brand-blue px-2 py-0.5 text-[11px] font-bold text-black hover:bg-brand-hover transition-colors"
            title="Registra un contatto effettuato oggi"
          >
            +1 Fatto
          </button>
        </div>
      </div>
    </div>
  );
};
