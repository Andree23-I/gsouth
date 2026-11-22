'use client';

import React, { useState } from 'react';
import { OUTREACH_TEMPLATES } from '../data/templates';
import { X, Copy, Check, MessageSquare, Mail, Instagram, Sparkles } from 'lucide-react';

interface TemplatesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TemplatesModal: React.FC<TemplatesModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const categories = [
    'all',
    'Ristorazione & Food',
    'Barber & Beauty',
    'Salute & Fisioterapia',
    'Fitness & CrossFit',
    'Fotografi & Wedding',
    'Generale',
  ];

  const filteredTemplates =
    selectedCategory === 'all'
      ? OUTREACH_TEMPLATES
      : OUTREACH_TEMPLATES.filter((t) => t.category === selectedCategory);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="relative flex flex-col w-full max-w-3xl max-h-[90vh] rounded-2xl border border-brand-border bg-[#0d0f12] text-white shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-brand-border p-4 sm:px-6 bg-[#090a0c]">
          <div className="flex items-center gap-2.5">
            <div className="rounded-lg bg-amber-400/20 p-2 text-amber-400">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white">Hub Script & Template di Vendita</h3>
              <p className="text-xs text-brand-muted">
                Materiali ufficiali per WhatsApp, Email, Instagram DM e gestione obiezioni
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Categories bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-b border-brand-border/60 bg-[#0d0f12] p-3 text-xs">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-lg px-3 py-1.5 font-semibold whitespace-nowrap transition-colors ${
                selectedCategory === cat
                  ? 'bg-brand-blue text-black'
                  : 'bg-[#090a0c] text-gray-400 hover:text-white border border-brand-border'
              }`}
            >
              {cat === 'all' ? 'Tutti i Template' : cat}
            </button>
          ))}
        </div>

        {/* Templates list */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {filteredTemplates.map((tpl) => (
            <div
              key={tpl.id}
              className="rounded-xl border border-brand-border bg-[#090a0c] p-4 transition-colors hover:border-gray-700"
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  {tpl.channel === 'WhatsApp' && (
                    <span className="flex items-center gap-1 rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/30">
                      <MessageSquare className="h-3 w-3" /> WhatsApp
                    </span>
                  )}
                  {tpl.channel === 'Email' && (
                    <span className="flex items-center gap-1 rounded bg-blue-500/15 px-2 py-0.5 text-[10px] font-bold text-blue-400 border border-blue-500/30">
                      <Mail className="h-3 w-3" /> Email
                    </span>
                  )}
                  {tpl.channel === 'Instagram DM' && (
                    <span className="flex items-center gap-1 rounded bg-fuchsia-500/15 px-2 py-0.5 text-[10px] font-bold text-fuchsia-400 border border-fuchsia-500/30">
                      <Instagram className="h-3 w-3" /> Instagram DM
                    </span>
                  )}
                  <h4 className="font-bold text-xs text-white">{tpl.title}</h4>
                </div>

                <button
                  onClick={() => handleCopy(tpl.id, tpl.content)}
                  className="flex items-center gap-1 rounded-md border border-brand-border bg-brand-card hover:bg-brand-cardHover px-2.5 py-1 text-xs text-gray-200 transition-colors"
                >
                  {copiedId === tpl.id ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span className="text-emerald-400 font-bold">Copiato!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copia</span>
                    </>
                  )}
                </button>
              </div>

              {tpl.subject && (
                <div className="mb-2 text-xs text-gray-300">
                  <span className="font-semibold text-brand-blue">Oggetto: </span>
                  <span className="font-mono text-gray-200">{tpl.subject}</span>
                </div>
              )}

              <pre className="whitespace-pre-wrap rounded-lg bg-[#121417] p-3 text-xs leading-relaxed text-gray-300 font-mono border border-brand-border/60">
                {tpl.content}
              </pre>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
