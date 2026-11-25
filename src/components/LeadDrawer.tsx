'use client';

import React, { useState, useEffect } from 'react';
import {
  CompanyLead,
  LeadStatus,
  LeadCategory,
  PriorityLevel,
  ContactChannel,
} from '../types/crm';
import { formatCurrency, formatDate } from '../lib/utils';
import { generateWhatsAppUrl, interpolateTemplate } from '../lib/whatsapp';
import { OUTREACH_TEMPLATES } from '../data/templates';
import {
  X,
  MapPin,
  Phone,
  Mail,
  Send,
  MessageSquare,
  Copy,
  Check,
  Calendar,
  ExternalLink,
  Plus,
  History,
  Sparkles,
  Save,
  Trash2,
  FileCode,
  CreditCard,
} from 'lucide-react';

interface LeadDrawerProps {
  lead: CompanyLead | null;
  isOpen: boolean;
  onClose: () => void;
  onSaveLead: (updatedLead: CompanyLead) => void;
  onDeleteLead: (leadId: string) => void;
  onTrackContact: () => void;
  onConvertToSubscription?: (lead: CompanyLead) => void;
}

const PLAN_OPTIONS: Array<{ group: string; label: string; value: string; estimatedValue: number }> = [
  { group: 'Una Tantum', label: 'Vetrina Ready — 599,00€ (una tantum)', value: 'Vetrina Ready (599,00€)', estimatedValue: 599 },
  { group: 'Una Tantum', label: 'Business Pro — 999,00€ (una tantum)', value: 'Business Pro (999,00€)', estimatedValue: 999 },
  { group: 'Una Tantum', label: 'E-Commerce Store — 1.999,00€ (una tantum)', value: 'E-Commerce Store (1.999,00€)', estimatedValue: 1999 },
  { group: 'Abbonamento', label: 'Vetrina Smart — 59,99€/mese', value: 'Vetrina Smart (59,99€/mese)', estimatedValue: 719 },
  { group: 'Abbonamento', label: 'Vetrina Pro — 79,99€/mese', value: 'Vetrina Pro (79,99€/mese)', estimatedValue: 959 },
  { group: 'Abbonamento', label: 'E-Commerce — 109,99€/mese', value: 'E-Commerce (109,99€/mese)', estimatedValue: 1319 },
];

export const LeadDrawer: React.FC<LeadDrawerProps> = ({
  lead,
  isOpen,
  onClose,
  onSaveLead,
  onDeleteLead,
  onTrackContact,
  onConvertToSubscription,
}) => {
  const [formData, setFormData] = useState<CompanyLead | null>(lead ? { ...lead } : null);
  const [activeTab, setActiveTab] = useState<'details' | 'pitch' | 'history'>('details');
  const [pitchChannel, setPitchChannel] = useState<'WhatsApp' | 'Email' | 'Instagram DM'>('WhatsApp');
  const [copied, setCopied] = useState(false);
  const [newLogChannel, setNewLogChannel] = useState<ContactChannel>('WhatsApp');
  const [newLogAction, setNewLogAction] = useState('Inviato messaggio di proposta bozza');
  const [newLogNote, setNewLogNote] = useState('');

  useEffect(() => {
    if (lead) {
      setFormData({ ...lead });
    } else {
      setFormData(null);
    }
  }, [lead]);

  if (!isOpen || !lead || !formData) return null;

  // Find relevant template
  const relevantTemplate =
    OUTREACH_TEMPLATES.find(
      (t) =>
        t.channel === pitchChannel &&
        (t.category === formData.category || t.category === 'Generale')
    ) ||
    OUTREACH_TEMPLATES.find((t) => t.channel === pitchChannel) ||
    OUTREACH_TEMPLATES[0];

  const generatedPitch = interpolateTemplate(relevantTemplate.content, {
    companyName: formData.name,
    zone: formData.zone,
    painPoint: formData.painPoint,
    hook: formData.hook,
    suggestedPlan: formData.suggestedPlan,
  });

  const waTarget = formData.mobile || formData.phone;
  const waUrl = generateWhatsAppUrl(waTarget, generatedPitch);

  const handleCopyPitch = () => {
    navigator.clipboard.writeText(generatedPitch);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAddLog = (e: React.FormEvent) => {
    e.preventDefault();
    const newLog = {
      id: `log-${Date.now()}`,
      date: new Date().toISOString(),
      channel: newLogChannel,
      action: newLogAction,
      note: newLogNote,
    };
    const updated = {
      ...formData,
      lastContactDate: new Date().toISOString(),
      history: [newLog, ...(formData.history || [])],
    };
    setFormData(updated);
    onSaveLead(updated);
    setNewLogNote('');
    onTrackContact();
  };

  const handleSaveAll = () => {
    const updated = {
      ...formData,
      updatedAt: new Date().toISOString(),
    };
    onSaveLead(updated);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
      <div className="relative flex h-full w-full max-w-2xl flex-col bg-[#0d0f12] border-l border-brand-border text-white shadow-2xl animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-brand-border p-4 sm:px-6">
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-brand-blue/15 px-2.5 py-1 text-xs font-bold text-brand-blue border border-brand-blue/30">
              {formData.category}
            </span>
            <span className="rounded-lg bg-orange-500/15 px-2.5 py-1 text-xs font-bold text-orange-400 border border-orange-500/30">
              {formData.presenceType}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                if (window.confirm(`Eliminare definitivamente ${formData.name}?`)) {
                  onDeleteLead(formData.id);
                  onClose();
                }
              }}
              className="rounded-lg p-2 text-gray-500 hover:bg-rose-500/10 hover:text-rose-400 transition-colors"
              title="Elimina lead"
            >
              <Trash2 className="h-4 w-4" />
            </button>
            <button
              onClick={onClose}
              className="rounded-lg p-2 text-gray-400 hover:bg-gray-800 hover:text-white transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Title & Quick Info */}
        <div className="border-b border-brand-border/60 bg-[#090a0c] px-4 py-3 sm:px-6">
          <h2 className="text-xl font-black text-white">{formData.name}</h2>
          <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-brand-muted">
            <span className="flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-gray-400" />
              {formData.address} ({formData.zone})
            </span>
            {waTarget && (
              <span className="flex items-center gap-1 font-mono text-emerald-400">
                <Phone className="h-3.5 w-3.5" /> {waTarget}
              </span>
            )}
            {formData.email && (
              <span className="flex items-center gap-1 text-gray-300">
                <Mail className="h-3.5 w-3.5" /> {formData.email}
              </span>
            )}
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-brand-border bg-[#0d0f12] px-4 sm:px-6">
          <button
            onClick={() => setActiveTab('details')}
            className={`border-b-2 py-3 px-3 text-xs font-bold transition-colors ${
              activeTab === 'details'
                ? 'border-brand-blue text-brand-blue'
                : 'border-transparent text-gray-400 hover:text-white'
            }`}
          >
            Scheda & Dettagli
          </button>
          <button
            onClick={() => setActiveTab('pitch')}
            className={`flex items-center gap-1.5 border-b-2 py-3 px-3 text-xs font-bold transition-colors ${
              activeTab === 'pitch'
                ? 'border-brand-blue text-brand-blue'
                : 'border-transparent text-gray-400 hover:text-white'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            Script & Outreach Rapido
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`flex items-center gap-1.5 border-b-2 py-3 px-3 text-xs font-bold transition-colors ${
              activeTab === 'history'
                ? 'border-brand-blue text-brand-blue'
                : 'border-transparent text-gray-400 hover:text-white'
            }`}
          >
            <History className="h-3.5 w-3.5" />
            Log Contatti ({formData.history?.length || 0})
          </button>
        </div>

        {/* Tab Contents */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {activeTab === 'details' && (
            <div className="space-y-4">
              {/* Status and Priority Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold uppercase text-brand-muted">
                    Stato Pipeline
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({ ...formData, status: e.target.value as LeadStatus })
                    }
                    className="mt-1 w-full rounded-lg border border-brand-border bg-[#090a0c] p-2.5 text-xs text-white focus:border-brand-blue focus:outline-none"
                  >
                    <option value="da_contattare">📌 Da contattare</option>
                    <option value="contattato">🚀 Contattato (Pitch Inviato)</option>
                    <option value="interessato">💬 Interessato / Risposto</option>
                    <option value="bozza_inviata">🎨 Bozza Inviata</option>
                    <option value="chiuso">🏆 Chiuso (Cliente Acquisito)</option>
                    <option value="rifiutato">❌ Rifiutato / Non Interessato</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-semibold uppercase text-brand-muted">
                    Priorità
                  </label>
                  <select
                    value={formData.priority}
                    onChange={(e) =>
                      setFormData({ ...formData, priority: e.target.value as PriorityLevel })
                    }
                    className="mt-1 w-full rounded-lg border border-brand-border bg-[#090a0c] p-2.5 text-xs text-white focus:border-brand-blue focus:outline-none"
                  >
                    <option value="Alta">🔥 Alta</option>
                    <option value="Media">⚡ Media</option>
                    <option value="Bassa">💤 Bassa</option>
                  </select>
                </div>
              </div>

              {/* Commercial Offer Info */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold uppercase text-brand-muted">
                    Piano Consigliato
                  </label>
                  <select
                    value={formData.suggestedPlan}
                    onChange={(e) => {
                      const selectedValue = e.target.value;
                      const matched = PLAN_OPTIONS.find((p) => p.value === selectedValue);
                      setFormData({
                        ...formData,
                        suggestedPlan: selectedValue,
                        estimatedValue: matched ? matched.estimatedValue : formData.estimatedValue,
                      });
                    }}
                    className="mt-1 w-full rounded-lg border border-brand-border bg-[#090a0c] p-2.5 text-xs text-white focus:border-brand-blue focus:outline-none"
                  >
                    {!PLAN_OPTIONS.some((p) => p.value === formData.suggestedPlan) && formData.suggestedPlan && (
                      <option value={formData.suggestedPlan}>{formData.suggestedPlan}</option>
                    )}
                    <optgroup label="💎 Acquisto Una Tantum">
                      {PLAN_OPTIONS.filter((p) => p.group === 'Una Tantum').map((plan) => (
                        <option key={plan.value} value={plan.value}>
                          {plan.label}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="💳 Formula Abbonamento">
                      {PLAN_OPTIONS.filter((p) => p.group === 'Abbonamento').map((plan) => (
                        <option key={plan.value} value={plan.value}>
                          {plan.label}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-semibold uppercase text-brand-muted">
                    Valore Stimato (€)
                  </label>
                  <input
                    type="number"
                    value={formData.estimatedValue}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        estimatedValue: parseFloat(e.target.value) || 0,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-brand-border bg-[#090a0c] p-2.5 text-xs text-white focus:border-brand-blue focus:outline-none"
                  />
                </div>
              </div>

              {/* Hook & Leva Vendita */}
              <div>
                <label className="text-[11px] font-semibold uppercase text-brand-muted">
                  Leva di Vendita Principale (Hook)
                </label>
                <textarea
                  rows={2}
                  value={formData.hook}
                  onChange={(e) => setFormData({ ...formData, hook: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-brand-border bg-[#090a0c] p-2.5 text-xs text-white focus:border-brand-blue focus:outline-none"
                />
              </div>

              {/* Pain Point */}
              <div>
                <label className="text-[11px] font-semibold uppercase text-brand-muted">
                  Criticità Digitale (Pain Point)
                </label>
                <textarea
                  rows={2}
                  value={formData.painPoint}
                  onChange={(e) => setFormData({ ...formData, painPoint: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-brand-border bg-[#090a0c] p-2.5 text-xs text-white focus:border-brand-blue focus:outline-none"
                />
              </div>

              {/* Link Bozza */}
              <div>
                <label className="text-[11px] font-semibold uppercase text-brand-muted flex items-center justify-between">
                  <span>URL Bozza Realizzata (demo link)</span>
                  {formData.draftUrl && (
                    <a
                      href={formData.draftUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-brand-blue hover:underline flex items-center gap-1 normal-case font-normal"
                    >
                      Apri bozza <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </label>
                <input
                  type="text"
                  placeholder="https://demo-cliente.southdvstudio.eu o link Vercel"
                  value={formData.draftUrl || ''}
                  onChange={(e) => setFormData({ ...formData, draftUrl: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-brand-border bg-[#090a0c] p-2.5 text-xs text-white focus:border-brand-blue focus:outline-none font-mono"
                />
              </div>

              {/* Notes */}
              <div>
                <label className="text-[11px] font-semibold uppercase text-brand-muted">
                  Note & Dettagli Operativi
                </label>
                <textarea
                  rows={3}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-brand-border bg-[#090a0c] p-2.5 text-xs text-white focus:border-brand-blue focus:outline-none"
                />
              </div>
            </div>
          )}

          {activeTab === 'pitch' && (
            <div className="space-y-4">
              {/* Channel Selector */}
              <div className="flex gap-2">
                {(['WhatsApp', 'Instagram DM', 'Email'] as const).map((ch) => (
                  <button
                    key={ch}
                    onClick={() => setPitchChannel(ch)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                      pitchChannel === ch
                        ? 'border-brand-blue bg-brand-blue/15 text-brand-blue'
                        : 'border-brand-border bg-[#090a0c] text-gray-400 hover:text-white'
                    }`}
                  >
                    {ch}
                  </button>
                ))}
              </div>

              {/* Generated Pitch Box */}
              <div className="rounded-xl border border-brand-border bg-[#090a0c] p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-gray-300">
                    {relevantTemplate.title}
                  </span>
                  <button
                    onClick={handleCopyPitch}
                    className="flex items-center gap-1 rounded bg-brand-card hover:bg-brand-cardHover border border-brand-border px-2.5 py-1 text-xs text-gray-200 transition-colors"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-400" />
                        <span className="text-emerald-400">Copiato!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        <span>Copia Testo</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="whitespace-pre-wrap rounded-lg bg-[#121417] p-3 text-xs leading-relaxed text-gray-200 font-mono border border-brand-border/60">
                  {generatedPitch}
                </div>
              </div>

              {/* Quick Outbound Trigger */}
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-4">
                <h4 className="font-bold text-xs text-emerald-400 flex items-center gap-1.5 mb-1">
                  <MessageSquare className="h-4 w-4" /> Invia Subito a {waTarget || formData.name}
                </h4>
                <p className="text-xs text-gray-300 mb-3">
                  Apre WhatsApp con il messaggio personalizzato già inserito nel campo di testo.
                </p>
                <div className="flex gap-2">
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => {
                      onTrackContact();
                      // Auto-log contact
                      const newLog = {
                        id: `log-${Date.now()}`,
                        date: new Date().toISOString(),
                        channel: 'WhatsApp' as ContactChannel,
                        action: 'Messaggio WhatsApp inviato da CRM',
                        note: `Inviato template: ${relevantTemplate.title}`,
                      };
                      const updated = {
                        ...formData,
                        status: formData.status === 'da_contattare' ? 'contattato' : formData.status,
                        lastContactDate: new Date().toISOString(),
                        history: [newLog, ...(formData.history || [])],
                      };
                      setFormData(updated);
                      onSaveLead(updated);
                    }}
                    className="flex items-center gap-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 px-4 py-2 text-xs font-bold text-black transition-colors"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>Invia WhatsApp & Segna come Contattato</span>
                  </a>

                  {formData.email && pitchChannel === 'Email' && (
                    <a
                      href={`mailto:${formData.email}?subject=${encodeURIComponent(
                        relevantTemplate.subject || 'Bozza reale sito web'
                      )}&body=${encodeURIComponent(generatedPitch)}`}
                      className="flex items-center gap-2 rounded-lg bg-blue-500 hover:bg-blue-600 px-4 py-2 text-xs font-bold text-black transition-colors"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      <span>Apri Client Email</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div className="space-y-4">
              {/* Add Log Form */}
              <form
                onSubmit={handleAddLog}
                className="rounded-xl border border-brand-border bg-[#090a0c] p-3.5"
              >
                <h4 className="text-xs font-bold text-white mb-2">
                  + Registra Nuovo Contatto / Interazione
                </h4>
                <div className="grid grid-cols-2 gap-2 mb-2">
                  <div>
                    <label className="text-[10px] text-brand-muted uppercase">Canale</label>
                    <select
                      value={newLogChannel}
                      onChange={(e) => setNewLogChannel(e.target.value as ContactChannel)}
                      className="mt-0.5 w-full rounded border border-brand-border bg-[#121417] p-1.5 text-xs text-white"
                    >
                      <option value="WhatsApp">WhatsApp</option>
                      <option value="Telefono">Telefono</option>
                      <option value="Email">Email</option>
                      <option value="Instagram DM">Instagram DM</option>
                      <option value="Di Persona / Volantino">Di Persona / Volantino</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] text-brand-muted uppercase">Azione</label>
                    <input
                      type="text"
                      value={newLogAction}
                      onChange={(e) => setNewLogAction(e.target.value)}
                      className="mt-0.5 w-full rounded border border-brand-border bg-[#121417] p-1.5 text-xs text-white"
                    />
                  </div>
                </div>
                <div className="mb-2">
                  <label className="text-[10px] text-brand-muted uppercase">
                    Esito o Note della conversazione
                  </label>
                  <textarea
                    rows={2}
                    value={newLogNote}
                    onChange={(e) => setNewLogNote(e.target.value)}
                    placeholder="Es. Ha risposto il titolare, molto interessato alla bozza menu..."
                    className="mt-0.5 w-full rounded border border-brand-border bg-[#121417] p-1.5 text-xs text-white"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded bg-brand-blue hover:bg-brand-hover px-3 py-1.5 text-xs font-bold text-black"
                >
                  Salva nel Diario Lead
                </button>
              </form>

              {/* History Timeline */}
              <div className="space-y-2">
                {formData.history && formData.history.length > 0 ? (
                  formData.history.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-lg border border-brand-border/60 bg-[#090a0c] p-3 text-xs"
                    >
                      <div className="flex items-center justify-between text-[11px] text-brand-muted mb-1">
                        <span className="font-semibold text-brand-blue">
                          {item.channel} — {item.action}
                        </span>
                        <span>{formatDate(item.date)}</span>
                      </div>
                      {item.note && <p className="text-gray-300">{item.note}</p>}
                    </div>
                  ))
                ) : (
                  <p className="text-center py-6 text-xs text-brand-muted">
                    Ancora nessuna interazione registrata per questa attività.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-brand-border bg-[#090a0c] p-4 flex flex-wrap items-center justify-between gap-2 sm:px-6">
          <div className="text-xs text-brand-muted">
            Valore: <strong className="text-emerald-400">{formatCurrency(formData.estimatedValue)}</strong>
          </div>
          <div className="flex items-center gap-2">
            {onConvertToSubscription && (
              <button
                type="button"
                onClick={() => {
                  onConvertToSubscription(formData);
                  onClose();
                }}
                className="flex items-center gap-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/40 px-3 py-1.5 text-xs font-bold transition-colors"
                title="Crea abbonamento ricorrente (MRR) per questo cliente"
              >
                <CreditCard className="h-3.5 w-3.5" />
                <span>Attiva Abbonamento MRR</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="rounded-lg border border-brand-border px-3 py-1.5 text-xs text-gray-300 hover:bg-gray-800"
            >
              Chiudi
            </button>
            <button
              onClick={handleSaveAll}
              className="flex items-center gap-1.5 rounded-lg bg-brand-blue px-4 py-1.5 text-xs font-bold text-black shadow-neo-blue hover:scale-[1.02]"
            >
              <Save className="h-3.5 w-3.5" />
              <span>Salva Modifiche</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
