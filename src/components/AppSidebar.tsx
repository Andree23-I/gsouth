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
  MoreHorizontal,
  Download,
  RotateCcw,
  Trash2,
  RefreshCw,
  CloudOff,
  Menu,
  X,
  CheckCircle2,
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
          icon: <Target className="h-4 w-4" strokeWidth={1.75} />,
          badge: totalLeads,
        },
        {
          id: 'map',
          label: 'Mappa & Scopri',
          icon: <MapPin className="h-4 w-4" strokeWidth={1.75} />,
          badge: toContactCount,
        },
        {
          id: 'email',
          label: 'Invio Email',
          icon: <Mail className="h-4 w-4" strokeWidth={1.75} />,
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
          icon: <Inbox className="h-4 w-4" strokeWidth={1.75} />,
          badge: newInboundCount > 0 ? `${newInboundCount} nuove` : inboundCount,
          highlightBadge: newInboundCount > 0,
        },
        {
          id: 'subscriptions',
          label: 'Abbonamenti',
          icon: <CreditCard className="h-4 w-4" strokeWidth={1.75} />,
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
    <div className="flex h-full flex-col bg-[var(--bg-chrome)] border-r border-[var(--border-subtle)] text-[var(--fg-primary)] select-none">
      {/* Brand + Cloud Status */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[var(--accent)] text-[var(--accent-fg)] font-bold text-xs tracking-tight">
            SD
          </div>
          <div>
            <div className="text-sm font-semibold text-[var(--fg-primary)] leading-none tracking-tight">
              southdv.crm
            </div>
            <div className="flex items-center gap-1.5 mt-1.5 text-[11px]">
              {cloudStatus === 'synced' && (
                <span className="flex items-center gap-1 text-[var(--fg-muted)]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--state-success)]" />
                  Supabase attivo
                </span>
              )}
              {cloudStatus === 'syncing' && (
                <span className="flex items-center gap-1 text-[var(--accent)]">
                  <RefreshCw className="h-3 w-3 animate-spin" />
                  Sincronizzazione
                </span>
              )}
              {cloudStatus === 'local' && (
                <span className="flex items-center gap-1 text-[var(--state-warning)]">
                  <CloudOff className="h-3 w-3" />
                  Locale
                </span>
              )}
            </div>
          </div>
        </div>

        <button
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden rounded-md p-1.5 text-[var(--fg-muted)] hover:bg-[var(--bg-raised)] hover:text-[var(--fg-primary)]"
          aria-label="Chiudi menu"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Primary Action */}
      <div className="px-3 pt-3.5 pb-1">
        <button
          onClick={() => {
            onOpenAddModal();
            setMobileMenuOpen(false);
          }}
          className="w-full flex items-center justify-center gap-2 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] px-3 py-2 text-[13px] font-semibold text-[var(--accent-fg)] transition-colors"
        >
          <Plus className="h-4 w-4" strokeWidth={2.25} />
          <span>Nuova Azienda</span>
        </button>
      </div>

      {/* Navigation Sections */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {navItems.map((group) => (
          <div key={group.section}>
            <div className="px-2.5 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--fg-muted)]">
              {group.section}
            </div>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleSelectTab(item.id)}
                    className={`w-full flex items-center justify-between rounded-lg px-2.5 py-2 text-[13px] transition-colors ${
                      isActive
                        ? 'bg-[var(--bg-surface)] text-[var(--fg-primary)] font-semibold border border-[var(--border-subtle)]'
                        : 'text-[var(--fg-secondary)] hover:bg-[var(--bg-surface)]/60 hover:text-[var(--fg-primary)] border border-transparent font-medium'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span className={isActive ? 'text-[var(--accent)]' : 'text-[var(--fg-muted)]'}>
                        {item.icon}
                      </span>
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badge !== undefined && (
                      <span
                        className={`ml-2 shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-mono tabular-nums ${
                          item.highlightBadge
                            ? 'bg-amber-500/20 text-amber-300 font-semibold'
                            : isActive
                              ? 'bg-[var(--bg-raised)] text-[var(--fg-primary)]'
                              : 'text-[var(--fg-muted)]'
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

      {/* Bottom Tools & Daily Target */}
      <div className="p-3 border-t border-[var(--border-subtle)] space-y-2.5">
        <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-3">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="flex items-center gap-1.5 font-medium text-[var(--fg-secondary)]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[var(--state-warning)]" strokeWidth={1.75} />
              Contatti Oggi
            </span>
            <div className="flex items-center gap-2">
              <span className="font-mono font-semibold text-[var(--fg-primary)] tabular-nums">
                {dailyCount}/4
              </span>
              <button
                onClick={onIncrementDaily}
                className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-raised)] hover:border-[var(--accent)] px-1.5 py-0.5 text-[11px] font-mono font-medium text-[var(--fg-primary)] transition-colors"
                title="Segna +1 contatto completato oggi"
              >
                +1
              </button>
            </div>
          </div>
          <div className="h-1.5 w-full rounded-full bg-[var(--bg-inset)] overflow-hidden">
            <div
              className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
              style={{ width: `${dailyPct}%` }}
            />
          </div>
        </div>

        <div className="relative flex items-center gap-1.5">
          <button
            onClick={() => {
              onOpenTemplatesModal();
              setMobileMenuOpen(false);
            }}
            className="flex-1 flex items-center justify-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-raised)] px-2.5 py-2 text-xs font-medium text-[var(--fg-secondary)] hover:text-[var(--fg-primary)] transition-colors"
          >
            <FileText className="h-3.5 w-3.5 text-[var(--fg-muted)]" strokeWidth={1.75} />
            <span>Script</span>
          </button>

          <button
            onClick={() => setDataMenuOpen((v) => !v)}
            className="flex items-center justify-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-raised)] px-2.5 py-2 text-xs font-medium text-[var(--fg-secondary)] hover:text-[var(--fg-primary)] transition-colors"
            title="Gestione Dati"
          >
            <MoreHorizontal className="h-4 w-4" strokeWidth={1.75} />
            <span>Dati</span>
          </button>

          {dataMenuOpen && (
            <div className="absolute bottom-full right-0 mb-2 w-56 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-raised)] p-1.5 shadow-elevated z-50 space-y-0.5 text-xs">
              <button
                onClick={() => {
                  setDataMenuOpen(false);
                  onOpenExportModal();
                }}
                className="w-full flex items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[var(--fg-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--fg-primary)]"
              >
                <Download className="h-3.5 w-3.5 text-[var(--accent)]" />
                <span>Esporta / Importa CSV-JSON</span>
              </button>
              <button
                onClick={() => {
                  setDataMenuOpen(false);
                  if (window.confirm('Ripristinare i 17 lead iniziali di Salerno?')) {
                    onResetData();
                  }
                }}
                className="w-full flex items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[var(--fg-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--state-warning)]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Ripristina 17 Lead Salerno</span>
              </button>
              <div className="my-1 border-t border-[var(--border-subtle)]" />
              <button
                onClick={() => {
                  setDataMenuOpen(false);
                  if (window.confirm('Sei sicuro di voler azzerare tutte le aziende?')) {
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
      <aside className="hidden lg:block w-56 xl:w-60 shrink-0 h-full">
        {sidebarContent}
      </aside>

      <div className="lg:hidden shrink-0 flex items-center justify-between px-3 py-2 bg-[var(--bg-chrome)] border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5 text-[var(--fg-primary)]"
            aria-label="Apri menu"
          >
            <Menu className="h-4 w-4" />
          </button>
          <span className="text-sm font-semibold text-[var(--fg-primary)]">southdv.crm</span>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto">
          {navItems.flatMap((g) => g.items).map((item) => (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`shrink-0 flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium ${
                activeTab === item.id
                  ? 'bg-[var(--accent)] text-[var(--accent-fg)] font-semibold'
                  : 'bg-[var(--bg-surface)] text-[var(--fg-secondary)]'
              }`}
            >
              {item.icon}
              <span className="hidden sm:inline">{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-64 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
