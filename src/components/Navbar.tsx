'use client';

import React from 'react';
import {
  PlusCircle,
  FileText,
  Download,
  RotateCcw,
  Trash2,
  ExternalLink,
} from 'lucide-react';

interface NavbarProps {
  onOpenAddModal: () => void;
  onOpenTemplatesModal: () => void;
  onOpenExportModal: () => void;
  onResetData: () => void;
  onClearAll: () => void;
  leadsCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenAddModal,
  onOpenTemplatesModal,
  onOpenExportModal,
  onResetData,
  onClearAll,
  leadsCount,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-brand-border bg-[#090a0c]/95 backdrop-blur-md">
      <div className="w-full flex items-center justify-between px-4 py-2.5 sm:px-6">
        {/* Brand identity */}
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-blue text-black font-black text-lg shadow-neo-blue">
            S
          </div>
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-base tracking-tight text-white">
              southdv<span className="text-brand-blue">.crm</span>
            </span>
            <span className="hidden sm:inline-block rounded bg-brand-blue/15 px-2 py-0.5 text-[10px] font-bold text-brand-blue border border-brand-blue/30">
              SALERNO OUTBOUND
            </span>
            <a
              href="https://southdvstudio.eu"
              target="_blank"
              rel="noreferrer"
              className="text-xs text-brand-muted hover:text-white transition-colors hidden md:flex items-center gap-0.5 ml-2"
            >
              southdv.studio <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {/* Tasto Azzera Tutto */}
          <button
            onClick={() => {
              if (
                window.confirm(
                  '⚠️ Sei sicuro di voler AZZERARE TUTTO?\n\nQuesta operazione rimuoverà tutte le aziende dal gestionale (potrai ripristinare i 17 lead iniziali in qualsiasi momento con il tasto Ripristina).'
                )
              ) {
                onClearAll();
              }
            }}
            className="flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 px-3 py-1.5 text-xs font-bold text-rose-400 transition-colors"
            title="Azzera e svuota tutti i lead"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Azzera Tutto</span>
          </button>

          {/* Ripristina 17 lead iniziali se vuoto o desiderato */}
          <button
            onClick={() => {
              if (
                window.confirm(
                  'Vuoi ricaricare la lista delle 17 aziende di Salerno estratte dalla sessione prospecting?'
                )
              ) {
                onResetData();
              }
            }}
            className="flex items-center gap-1 rounded-lg border border-brand-border bg-brand-card hover:bg-brand-cardHover px-2.5 py-1.5 text-xs text-brand-muted hover:text-amber-400 transition-colors"
            title="Ripristina 17 Lead di Salerno"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">Ripristina 17 Lead</span>
          </button>

          {/* Script WhatsApp & Templates */}
          <button
            onClick={onOpenTemplatesModal}
            className="flex items-center gap-1.5 rounded-lg border border-brand-border bg-brand-card px-3 py-1.5 text-xs font-semibold text-gray-200 hover:border-gray-500 transition-colors"
          >
            <FileText className="h-3.5 w-3.5 text-brand-blue" />
            <span className="hidden sm:inline">Script & Pitch</span>
          </button>

          {/* CSV / Backup */}
          <button
            onClick={onOpenExportModal}
            className="flex items-center gap-1.5 rounded-lg border border-brand-border bg-brand-card px-2.5 py-1.5 text-xs text-gray-300 hover:text-white transition-colors"
            title="Esporta Excel o Backup"
          >
            <Download className="h-3.5 w-3.5 text-gray-400" />
            <span className="hidden lg:inline">CSV / Backup</span>
          </button>

          {/* Add new lead */}
          <button
            onClick={onOpenAddModal}
            className="flex items-center gap-1.5 rounded-lg bg-brand-blue px-3.5 py-1.5 text-xs font-bold text-black shadow-neo-blue hover:bg-brand-hover transition-colors"
          >
            <PlusCircle className="h-4 w-4" />
            <span>+ Azienda</span>
          </button>
        </div>
      </div>
    </header>
  );
};
