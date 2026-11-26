'use client';

import React, { useState } from 'react';
import { formatCurrency } from '../lib/utils';
import {
  Target,
  MapPin,
  Mail,
  Inbox,
  CreditCard,
  Plus,
  FileText,
  Flame,
  MoreHorizontal,
  Download,
  RotateCcw,
  Trash2,
  RefreshCw,
  CloudOff,
  Menu,
  X,
} from 'lucide-react';

export type MainTab = 'outbound' | 'map' | 'email' | 'inbound' | 'subscriptions';

interface AppSidebarProps {
  activeTab: MainTab;
  onTabChange: (tab: MainTab) => void;
  totalLeads: number;
  toContactCount: number;
  inboundCount: number;
  newInboundCount: number;
  activeSubscriptionsCount: number;
  mrrTotal: number;
  dailyCount: number;
  onIncrementDaily: () => void;
  cloudStatus: 'synced' | 'syncing' | 'local';
  onOpenAddModal: () => void;
  onOpenTemplatesModal: () => void;
  onOpenExportModal: () => void;
  onResetData: () => void;
  onClearAll: () => void;
}

export const AppSidebar: React.FC<AppSidebarProps> = ({
  activeTab,
  onTabChange,
  totalLeads,
  toContactCount,
  inboundCount,
  newInboundCount,
  activeSubscriptionsCount,
  mrrTotal,
  dailyCount,
  onIncrementDaily,
  cloudStatus,
  onOpenAddModal,
  onOpenTemplatesModal,
  onOpenExportModal,
  onResetData,
  onClearAll,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dataMenuOpen, setDataMenuOpen] = useState(false);

  const navItems: Array<{
    section: string;
    items: Array<{
      id: MainTab;
      label: string;
      icon: React.ReactNode;
      badge?: string | number;
      highlightBadge?: boolean;
    }>;
  }> = [
    {
      section: 'Acquisizione',
      items: [
        {
          id: 'outbound',
          label: 'Pipeline Aziende',
          icon: <Target className="h-4 w-4" />,
          badge: totalLeads,
        },
        {
          id: 'map',
          label: 'Mappa & Scopri',
          icon: <MapPin className="h-4 w-4" />,
          badge: toContactCount,
        },
        {
          id: 'email',
          label: 'Invio Email',
          icon: <Mail className="h-4 w-4" />,
          badge: toContactCount,
        },
      ],
    },
    {
      section: 'Clienti & Ricavi',
      items: [
        {
          id: 'inbound',
          label: 'Richieste Bozze',
          icon: <Inbox className="h-4 w-4" />,
          badge: newInboundCount > 0 ? `${newInboundCount} nuove` : inboundCount,
          highlightBadge: newInboundCount > 0,
        },
        {
          id: 'subscriptions',
          label: 'Abbonamenti',
          icon: <CreditCard className="h-4 w-4" />,
          badge: mrrTotal > 0 ? `${formatCurrency(mrrTotal)}/m` : activeSubscriptionsCount,
        },
      ],
    },
  ];

  const handleSelectTab = (tab: MainTab) => {
    onTabChange(tab);
    setMobileMenuOpen(false);
  };

  const dailyPct = Math.min(100, Math.round((dailyCount / 4) * 100));

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0c0e12] border-r border-white/[0.08] text-zinc-200 select-none">
      {/* Brand + Cloud Status */}
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/[0.06]">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1c9cf0] text-black font-black text-sm">
            S
          </div>
          <div>
            <div className="text-sm font-bold text-white leading-tight tracking-tight">
              southdv.crm
            </div>
            <div className="flex items-center gap-1.5 mt-0.5">
              {cloudStatus === 'synced' && (
                <span className="flex items-center gap-1 text-[10px] text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Cloud attivo
                </span>
              )}
              {cloudStatus === 'syncing' && (
                <span className="flex items-center gap-1 text-[10px] text-cyan-400">
                  <RefreshCw className="h-2.5 w-2.5 animate-spin" />
                  Sincronizzazione...
                </span>
              )}
              {cloudStatus === 'local' && (
                <span className="flex items-center gap-1 text-[10px] text-amber-400">
                  <CloudOff className="h-2.5 w-2.5" />
                  Solo locale
                </span>
              )}
            </div>
          </div>
        </div>

        <button
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden rounded-lg p-1 text-zinc-400 hover:bg-white/5 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Primary Action */}
      <div className="px-3 pt-3 pb-1">
        <button
          onClick={() => {
            onOpenAddModal();
            setMobileMenuOpen(false);
          }}
          className="w-full flex items-center justify-center gap-2 rounded-lg bg-[#1c9cf0] hover:bg-[#1a8cd8] px-3 py-2 text-xs font-bold text-black transition-colors"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          <span>Nuova Azienda</span>
        </button>
      </div>

      {/* Navigation Sections */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-5">
        {navItems.map((group) => (
          <div key={group.section}>
            <div className="px-2.5 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
              {group.section}
            </div>
            <div className="space-y-1">
              {group.items.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleSelectTab(item.id)}
                    className={`w-full flex items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition-colors ${
                      isActive
                        ? 'bg-white/[0.09] text-white font-semibold border border-white/10'
                        : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100 border border-transparent'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span className={isActive ? 'text-[#1c9cf0]' : 'text-zinc-500'}>
                        {item.icon}
                      </span>
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badge !== undefined && (
                      <span
                        className={`ml-2 shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          item.highlightBadge
                            ? 'bg-amber-400 text-black font-bold'
                            : isActive
                              ? 'bg-[#1c9cf0]/20 text-[#1c9cf0]'
                              : 'bg-white/[0.06] text-zinc-400'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Tools & Daily Goal */}
      <div className="p-3 border-t border-white/[0.06] space-y-2.5">
        {/* Daily Target Compact Card */}
        <div className="rounded-lg bg-[#12151b] border border-white/[0.06] p-2.5">
          <div className="flex items-center justify-between text-[11px] mb-1.5">
            <span className="flex items-center gap-1.5 font-medium text-zinc-300">
              <Flame className="h-3.5 w-3.5 text-amber-400" />
              Contatti Oggi
            </span>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-white">{dailyCount}/4</span>
              <button
                onClick={onIncrementDaily}
                className="rounded bg-white/[0.08] hover:bg-[#1c9cf0] hover:text-black px-1.5 py-0.5 text-[10px] font-bold text-zinc-300 transition-colors"
                title="Segna +1 contatto fatto oggi"
              >
                +1
              </button>
            </div>
          </div>
          <div className="h-1.5 w-full rounded-full bg-white/[0.06] overflow-hidden">
            <div
              className="h-full rounded-full bg-amber-400 transition-all duration-300"
              style={{ width: `${dailyPct}%` }}
            />
          </div>
        </div>

        {/* Script & Data Management */}
        <div className="relative flex items-center gap-1.5">
          <button
            onClick={() => {
              onOpenTemplatesModal();
              setMobileMenuOpen(false);
            }}
            className="flex-1 flex items-center justify-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#12151b] hover:bg-white/[0.06] px-2.5 py-1.5 text-[11px] font-medium text-zinc-300 hover:text-white transition-colors"
          >
            <FileText className="h-3.5 w-3.5 text-[#1c9cf0]" />
            <span>Script</span>
          </button>

          <button
            onClick={() => setDataMenuOpen((v) => !v)}
            className="flex items-center justify-center gap-1 rounded-lg border border-white/[0.08] bg-[#12151b] hover:bg-white/[0.06] px-2.5 py-1.5 text-[11px] font-medium text-zinc-300 hover:text-white transition-colors"
            title="Gestione Dati (Importa, Esporta, Ripristina)"
          >
            <MoreHorizontal className="h-4 w-4" />
            <span>Dati</span>
          </button>

          {dataMenuOpen && (
            <div className="absolute bottom-full right-0 mb-2 w-52 rounded-xl border border-white/10 bg-[#14171d] p-1.5 shadow-2xl z-50 space-y-1 text-xs">
              <button
                onClick={() => {
                  setDataMenuOpen(false);
                  onOpenExportModal();
                }}
                className="w-full flex items-center gap-2 rounded-lg px-2.5 py-2 text-left text-zinc-200 hover:bg-white/[0.06]"
              >
                <Download className="h-3.5 w-3.5 text-[#1c9cf0]" />
                <span>Esporta / Importa CSV-JSON</span>
              </button>
              <button
                onClick={() => {
                  setDataMenuOpen(false);
                  if (window.confirm('Ripristinare i 17 lead iniziali di Salerno?')) {
                    onResetData();
                  }
                }}
                className="w-full flex items-center gap-2 rounded-lg px-2.5 py-2 text-left text-amber-300 hover:bg-amber-500/10"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Ripristina 17 Lead Salerno</span>
              </button>
              <div className="my-1 border-t border-white/[0.08]" />
              <button
                onClick={() => {
                  setDataMenuOpen(false);
                  if (window.confirm('⚠️ Sei sicuro di voler AZZERARE TUTTO?')) {
                    onClearAll();
                  }
                }}
                className="w-full flex items-center gap-2 rounded-lg px-2.5 py-2 text-left text-rose-400 hover:bg-rose-500/10"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Azzera Tutte le Aziende</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:block w-56 xl:w-60 shrink-0 h-full">
        {sidebarContent}
      </aside>

      {/* Mobile Top Mini Bar */}
      <div className="lg:hidden shrink-0 flex items-center justify-between px-3 py-2 bg-[#0c0e12] border-b border-white/[0.08]">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="rounded-lg border border-white/10 bg-[#12151b] p-1.5 text-zinc-200"
            aria-label="Apri menu"
          >
            <Menu className="h-4 w-4" />
          </button>
          <span className="text-sm font-bold text-white">southdv.crm</span>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto">
          {navItems.flatMap((g) => g.items).map((item) => (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`shrink-0 flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold ${
                activeTab === item.id
                  ? 'bg-[#1c9cf0] text-black'
                  : 'bg-[#12151b] text-zinc-400'
              }`}
            >
              {item.icon}
              <span className="hidden sm:inline">{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-64 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
