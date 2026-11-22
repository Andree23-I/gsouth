'use client';

import React from 'react';
import { LeadCategory } from '../types/crm';
import { Search, LayoutGrid, ListFilter, X } from 'lucide-react';

interface LeadFiltersProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  viewMode: 'kanban' | 'table';
  onViewModeChange: (mode: 'kanban' | 'table') => void;
  filteredCount: number;
  totalCount: number;
}

const CATEGORIES: { label: string; value: string }[] = [
  { label: 'Tutte', value: 'all' },
  { label: '🍕 Food & Pizza', value: 'Ristorazione & Food' },
  { label: '📸 Wedding & Foto', value: 'Fotografi & Wedding' },
  { label: '💈 Barber & Beauty', value: 'Barber & Beauty' },
  { label: '🩺 Fisioterapia & Salute', value: 'Salute & Fisioterapia' },
  { label: '🏋️ CrossFit & Fitness', value: 'Fitness & CrossFit' },
];

export const LeadFilters: React.FC<LeadFiltersProps> = ({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  viewMode,
  onViewModeChange,
  filteredCount,
  totalCount,
}) => {
  const hasFilter = searchQuery !== '' || selectedCategory !== 'all';

  return (
    <div className="w-full flex flex-col md:flex-row items-center justify-between gap-3 rounded-xl border border-brand-border bg-brand-card p-2.5 sm:px-4">
      {/* Search Input */}
      <div className="relative w-full md:w-80">
        <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-brand-muted" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Cerca per nome, via, quartiere..."
          className="w-full rounded-lg border border-brand-border bg-[#090a0c] py-1.5 pl-8 pr-7 text-xs text-white placeholder-brand-muted focus:border-brand-blue focus:outline-none"
        />
        {searchQuery && (
          <button
            onClick={() => onSearchChange('')}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-brand-muted hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto py-1 scrollbar-none">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.value}
            onClick={() => onCategoryChange(cat.value)}
            className={`rounded-lg px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
              selectedCategory === cat.value
                ? 'bg-brand-blue text-black font-bold'
                : 'bg-[#090a0c] text-gray-400 hover:text-white border border-brand-border'
            }`}
          >
            {cat.label}
          </button>
        ))}

        {hasFilter && (
          <button
            onClick={() => {
              onSearchChange('');
              onCategoryChange('all');
            }}
            className="rounded-lg border border-rose-500/30 px-2 py-1 text-xs font-bold text-rose-400 hover:bg-rose-500/10 transition-colors"
          >
            Azzera Filtri
          </button>
        )}
      </div>

      {/* View Switcher & Counter */}
      <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end">
        <span className="text-xs text-brand-muted">
          <strong className="text-white">{filteredCount}</strong>/{totalCount} attività
        </span>

        <div className="flex items-center rounded-lg border border-brand-border bg-[#090a0c] p-0.5">
          <button
            onClick={() => onViewModeChange('kanban')}
            className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
              viewMode === 'kanban'
                ? 'bg-brand-blue text-black'
                : 'text-brand-muted hover:text-white'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span>Kanban</span>
          </button>
          <button
            onClick={() => onViewModeChange('table')}
            className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
              viewMode === 'table'
                ? 'bg-brand-blue text-black'
                : 'text-brand-muted hover:text-white'
            }`}
          >
            <ListFilter className="h-3.5 w-3.5" />
            <span>Tabella</span>
          </button>
        </div>
      </div>
    </div>
  );
};
