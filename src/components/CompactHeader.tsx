'use client';

import React from 'react';
import { CompanyLead } from '../types/crm';
import { formatCurrency } from '../lib/utils';
import {
  Flame,
  PlusCircle,
  RotateCcw,
  Trash2,
  FileText,
  Search,
  X,
  LayoutGrid,
  ListFilter,
  Cloud,
  CloudOff,
  RefreshCw,
} from 'lucide-react';

interface CompactHeaderProps {
  leads: CompanyLead[];
  dailyCount: number;
  onIncrementDaily: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedCategory: string;
  onCategoryChange: (cat: string) => void;
  viewMode: 'kanban' | 'table';
  onViewModeChange: (mode: 'kanban' | 'table') => void;
  onOpenAddModal: () => void;
  onOpenTemplatesModal: () => void;
  onResetData: () => void;
  onClearAll: () => void;
  cloudStatus: 'synced' | 'syncing' | 'local';
}

const CATEGORIES = [
  { label: 'Tutte', value: 'all' },
  { label: '🍕 Food', value: 'Ristorazione & Food' },
  { label: '📸 Wedding', value: 'Fotografi & Wedding' },
  { label: '💈 Beauty', value: 'Barber & Beauty' },
  { label: '🩺 Salute', value: 'Salute & Fisioterapia' },
  { label: '🏋️ Fitness', value: 'Fitness & CrossFit' },
];

export const CompactHeader: React.FC<CompactHeaderProps> = ({
  leads,
  dailyCount,
  onIncrementDaily,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  viewMode,
  onViewModeChange,
  onOpenAddModal,
  onOpenTemplatesModal,
  onResetData,
  onClearAll,
  cloudStatus,
}) => {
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

  return (
    <header className="w-full shrink-0 border-b border-brand-border bg-[#090a0c]">
      {/* Top Main Row */}
      <div className="flex items-center justify-between px-3 py-2 gap-2 sm:px-4">
        {/* Left: Brand + Search */}
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-blue text-black font-black text-sm shadow-neo-blue">
            S
          </div>
          <span className="font-extrabold text-sm text-white tracking-tight hidden sm:inline">
            southdv<span className="text-brand-blue">.crm</span>
          </span>

          {/* Cloud Sync Status Indicator */}
          <div className="hidden sm:flex items-center ml-1">
            {cloudStatus === 'synced' && (
              <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20" title="Collegato e sincronizzato con Supabase Cloud">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>Supabase Live</span>
              </span>
            )}
            {cloudStatus === 'syncing' && (
              <span className="flex items-center gap-1 text-[10px] font-bold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
                <RefreshCw className="h-3 w-3 animate-spin" />
                <span>Sync...</span>
              </span>
            )}
            {cloudStatus === 'local' && (
              <span className="flex items-center gap-1 text-[10px] font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20" title="Dati salvati in locale">
                <CloudOff className="h-3 w-3" />
                <span>Locale</span>
              </span>
            )}
          </div>

          {/* Search bar compact */}
          <div className="relative w-36 sm:w-52 ml-1">
            <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-brand-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Cerca attività..."
              className="w-full rounded-md border border-brand-border bg-[#121417] py-1 pl-7 pr-6 text-xs text-white placeholder-brand-muted focus:border-brand-blue focus:outline-none"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-brand-muted hover:text-white"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>

        {/* Center: Category Chips */}
        <div className="hidden md:flex items-center gap-1 overflow-x-auto">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              onClick={() => onCategoryChange(cat.value)}
              className={`rounded-md px-2 py-0.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedCategory === cat.value
                  ? 'bg-brand-blue text-black font-bold'
                  : 'bg-[#121417] text-gray-400 hover:text-white border border-brand-border'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Right: Actions & Tools */}
        <div className="flex items-center gap-1.5 ml-auto">
          {/* View Mode */}
          <div className="flex items-center rounded-md border border-brand-border bg-[#121417] p-0.5">
            <button
              onClick={() => onViewModeChange('kanban')}
              className={`rounded p-1 text-xs transition-colors ${
                viewMode === 'kanban'
                  ? 'bg-brand-blue text-black font-bold'
                  : 'text-brand-muted hover:text-white'
              }`}
              title="Vista Kanban"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => onViewModeChange('table')}
              className={`rounded p-1 text-xs transition-colors ${
                viewMode === 'table'
                  ? 'bg-brand-blue text-black font-bold'
                  : 'text-brand-muted hover:text-white'
              }`}
              title="Vista Tabella"
            >
              <ListFilter className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Script WhatsApp */}
          <button
            onClick={onOpenTemplatesModal}
            className="hidden lg:flex items-center gap-1 rounded-md border border-brand-border bg-[#121417] px-2 py-1 text-xs text-gray-300 hover:text-white"
            title="Script e template di vendita"
          >
            <FileText className="h-3 w-3 text-brand-blue" />
            <span>Script</span>
          </button>

          {/* Ripristina 17 Lead */}
          <button
            onClick={() => {
              if (window.confirm('Ripristinare i 17 lead iniziali di Salerno?')) {
                onResetData();
              }
            }}
            className="flex items-center gap-1 rounded-md border border-brand-border bg-[#121417] px-2 py-1 text-xs text-brand-muted hover:text-amber-400 transition-colors"
            title="Ricarica i 17 lead di Salerno"
          >
            <RotateCcw className="h-3 w-3" />
            <span className="hidden xl:inline">Ripristina 17</span>
          </button>

          {/* Azzera Tutto */}
          <button
            onClick={() => {
              if (window.confirm('⚠️ Sei sicuro di voler AZZERARE TUTTO?')) {
                onClearAll();
              }
            }}
            className="flex items-center gap-1 rounded-md border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 px-2 py-1 text-xs font-bold text-rose-400 transition-colors"
            title="Azzera e svuota tutto"
          >
            <Trash2 className="h-3 w-3" />
            <span>Azzera Tutto</span>
          </button>

          {/* Add New Lead */}
          <button
            onClick={onOpenAddModal}
            className="flex items-center gap-1 rounded-md bg-brand-blue px-2.5 py-1 text-xs font-bold text-black shadow-neo-blue hover:bg-brand-hover"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            <span>+ Lead</span>
          </button>
        </div>
      </div>

      {/* Slim Info Strip (1 line, compact) */}
      <div className="flex flex-wrap items-center justify-between px-3 py-1 bg-[#0d0f12] border-t border-brand-border/60 text-[11px] text-gray-400 gap-2">
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
          <span className="text-white font-bold">{leads.length} Attività</span>
          <span className="text-amber-400 font-semibold">📌 {statusCounts['da_contattare'] || 0} Da contattare</span>
          <span className="text-brand-blue font-semibold">🚀 {statusCounts['contattato'] || 0} Contattati</span>
          <span className="text-cyan-400 font-semibold">💬 {statusCounts['interessato'] || 0} Interessati</span>
          <span className="text-purple-400 font-semibold">🎨 {statusCounts['bozza_inviata'] || 0} Bozze</span>
          <span className="text-emerald-400 font-semibold">🏆 {statusCounts['chiuso'] || 0} Chiusi</span>
        </div>

        <div className="flex items-center gap-3 ml-auto">
          <span className="text-emerald-400 font-bold">
            Pipeline: {formatCurrency(totalPipelineValue)}
          </span>
          <div className="flex items-center gap-1.5 pl-2 border-l border-brand-border/60">
            <span className="text-amber-400 font-bold flex items-center gap-0.5">
              <Flame className="h-3 w-3" /> Oggi: {dailyCount}/4
            </span>
            <button
              onClick={onIncrementDaily}
              className="rounded bg-brand-blue/20 hover:bg-brand-blue/30 text-brand-blue px-1.5 py-0.2 text-[10px] font-bold border border-brand-blue/30"
              title="+1 contatto oggi"
            >
              +1
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
