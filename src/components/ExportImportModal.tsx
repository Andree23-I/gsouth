'use client';

import React, { useRef, useState } from 'react';
import { CompanyLead } from '../types/crm';
import {
  exportLeadsToJSON,
  exportLeadsToCSV,
  resetToInitialLeads,
} from '../lib/storage';
import { X, Download, Upload, FileSpreadsheet, FileJson, AlertTriangle } from 'lucide-react';

interface ExportImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  leads: CompanyLead[];
  onImportLeads: (leads: CompanyLead[]) => void;
  onResetData: () => void;
}

export const ExportImportModal: React.FC<ExportImportModalProps> = ({
  isOpen,
  onClose,
  leads,
  onImportLeads,
  onResetData,
}) => {
  if (!isOpen) return null;

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importError, setImportError] = useState<string | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const parsed = JSON.parse(content);
        if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].name) {
          onImportLeads(parsed);
          onClose();
        } else {
          setImportError('Il file JSON non contiene un array valido di lead.');
        }
      } catch (err) {
        setImportError('Errore durante la lettura del file JSON.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-lg rounded-2xl border border-brand-border bg-[#0d0f12] text-white shadow-2xl p-6">
        <div className="flex items-center justify-between border-b border-brand-border pb-3">
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-brand-blue/20 p-2 text-brand-blue">
              <Download className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white">Backup, Esportazione & Ripristino</h3>
              <p className="text-xs text-brand-muted">Gestisci i dati delle attività</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4 text-xs">
          {/* Export Options */}
          <div>
            <h4 className="font-bold text-gray-300 uppercase tracking-wide text-[11px] mb-2">
              Esporta Dati ({leads.length} lead)
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => exportLeadsToCSV(leads)}
                className="flex items-center justify-center gap-2 rounded-xl border border-brand-border bg-[#090a0c] p-3 text-white hover:border-emerald-500/50 hover:bg-emerald-950/20 transition-all font-semibold"
              >
                <FileSpreadsheet className="h-4 w-4 text-emerald-400" />
                <span>Scarica CSV (Excel)</span>
              </button>

              <button
                onClick={() => exportLeadsToJSON(leads)}
                className="flex items-center justify-center gap-2 rounded-xl border border-brand-border bg-[#090a0c] p-3 text-white hover:border-brand-blue/50 hover:bg-brand-blue/10 transition-all font-semibold"
              >
                <FileJson className="h-4 w-4 text-brand-blue" />
                <span>Scarica JSON Backup</span>
              </button>
            </div>
          </div>

          {/* Import Option */}
          <div className="border-t border-brand-border/60 pt-4">
            <h4 className="font-bold text-gray-300 uppercase tracking-wide text-[11px] mb-2">
              Importa Backup JSON
            </h4>
            <input
              type="file"
              ref={fileInputRef}
              accept=".json"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full flex items-center justify-center gap-2 rounded-xl border border-dashed border-gray-700 bg-[#090a0c] p-3.5 text-gray-300 hover:border-brand-blue hover:text-white transition-all font-semibold"
            >
              <Upload className="h-4 w-4 text-brand-blue" />
              <span>Seleziona file JSON dal computer</span>
            </button>
            {importError && (
              <p className="mt-1.5 text-rose-400 text-xs">{importError}</p>
            )}
          </div>

          {/* Reset Option */}
          <div className="border-t border-brand-border/60 pt-4">
            <h4 className="font-bold text-rose-400 uppercase tracking-wide text-[11px] mb-1.5 flex items-center gap-1">
              <AlertTriangle className="h-3.5 w-3.5" /> Ripristina 17 Lead Iniziali
            </h4>
            <p className="text-[11px] text-brand-muted mb-2.5">
              Ripristina la lista completa delle 17 attività estratte dalla sessione prospecting di Salerno (Carminuccio, Hostaria Il Brigante, Morfuco, CrossFit, ecc.).
            </p>
            <button
              onClick={() => {
                if (window.confirm('Confermi di voler ripristinare i 17 lead originali?')) {
                  onResetData();
                  onClose();
                }
              }}
              className="rounded-lg border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 px-3 py-1.5 text-xs font-bold text-rose-300 transition-colors"
            >
              Ripristina Dati Originali
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
