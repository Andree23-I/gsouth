'use client';

import React, { useState } from 'react';
import {
  CompanyLead,
  LeadCategory,
  OnlinePresenceType,
  PriorityLevel,
  LeadStatus,
} from '../types/crm';
import { X, PlusCircle } from 'lucide-react';

interface AddLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddLead: (lead: CompanyLead) => void;
}

export const AddLeadModal: React.FC<AddLeadModalProps> = ({
  isOpen,
  onClose,
  onAddLead,
}) => {
  if (!isOpen) return null;

  const [name, setName] = useState('');
  const [category, setCategory] = useState<LeadCategory>('Ristorazione & Food');
  const [address, setAddress] = useState('');
  const [zone, setZone] = useState('');
  const [mobile, setMobile] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [instagram, setInstagram] = useState('');
  const [currentOnlinePresence, setCurrentOnlinePresence] = useState('Solo profili social');
  const [presenceType, setPresenceType] = useState<OnlinePresenceType>('Social Only');
  const [painPoint, setPainPoint] = useState('');
  const [hook, setHook] = useState('');
  const [suggestedPlan, setSuggestedPlan] = useState('Vetrina Ready (599,00€)');
  const [estimatedValue, setEstimatedValue] = useState(599);
  const [priority, setPriority] = useState<PriorityLevel>('Alta');
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newLead: CompanyLead = {
      id: `lead-${Date.now()}`,
      name: name.trim(),
      category,
      address: address.trim() || 'Salerno',
      zone: zone.trim() || 'Salerno',
      mobile: mobile.trim(),
      phone: phone.trim(),
      email: email.trim(),
      instagram: instagram.trim(),
      currentOnlinePresence: currentOnlinePresence.trim() || 'Nessun sito proprietario',
      presenceType,
      painPoint: painPoint.trim() || 'Assenza di un sito web veloce da cellulare.',
      hook: hook.trim() || 'Proposta bozza reale del sito in 24-48 ore a costo zero.',
      status: 'da_contattare' as LeadStatus,
      priority,
      suggestedPlan,
      estimatedValue: Number(estimatedValue) || 599,
      notes: notes.trim(),
      history: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    onAddLead(newLead);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl border border-brand-border bg-[#0d0f12] p-6 text-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-brand-border pb-3">
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-brand-blue/20 p-2 text-brand-blue">
              <PlusCircle className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white">Nuova Attività da Contattare</h3>
              <p className="text-xs text-brand-muted">Aggiungi un lead locale a Salerno</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 text-xs">
          {/* Business Name & Category */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="font-semibold text-gray-300">Nome Attività *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="es. Trattoria del Porto"
                className="mt-1 w-full rounded-lg border border-brand-border bg-[#090a0c] p-2 text-white focus:border-brand-blue focus:outline-none"
              />
            </div>
            <div>
              <label className="font-semibold text-gray-300">Nicchia / Settore</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as LeadCategory)}
                className="mt-1 w-full rounded-lg border border-brand-border bg-[#090a0c] p-2 text-white focus:border-brand-blue focus:outline-none"
              >
                <option value="Ristorazione & Food">Ristorazione & Food</option>
                <option value="Fotografi & Wedding">Fotografi & Wedding</option>
                <option value="Barber & Beauty">Barber & Beauty</option>
                <option value="Salute & Fisioterapia">Salute & Fisioterapia</option>
                <option value="Fitness & CrossFit">Fitness & CrossFit</option>
                <option value="Studi Professionali">Studi Professionali</option>
                <option value="Altro">Altro</option>
              </select>
            </div>
          </div>

          {/* Address & Zone */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="font-semibold text-gray-300">Indirizzo</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="es. Corso Vittorio Emanuele, 100"
                className="mt-1 w-full rounded-lg border border-brand-border bg-[#090a0c] p-2 text-white focus:border-brand-blue focus:outline-none"
              />
            </div>
            <div>
              <label className="font-semibold text-gray-300">Zona / Quartiere Salerno</label>
              <input
                type="text"
                value={zone}
                onChange={(e) => setZone(e.target.value)}
                placeholder="es. Centro Storico, Carmine, Pastena..."
                className="mt-1 w-full rounded-lg border border-brand-border bg-[#090a0c] p-2 text-white focus:border-brand-blue focus:outline-none"
              />
            </div>
          </div>

          {/* Contacts */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="font-semibold text-gray-300">Cellulare / WhatsApp</label>
              <input
                type="text"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="340 1234567"
                className="mt-1 w-full rounded-lg border border-brand-border bg-[#090a0c] p-2 text-white focus:border-brand-blue focus:outline-none font-mono"
              />
            </div>
            <div>
              <label className="font-semibold text-gray-300">Telefono Fisso</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="089 123456"
                className="mt-1 w-full rounded-lg border border-brand-border bg-[#090a0c] p-2 text-white focus:border-brand-blue focus:outline-none font-mono"
              />
            </div>
            <div>
              <label className="font-semibold text-gray-300">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="info@locale.it"
                className="mt-1 w-full rounded-lg border border-brand-border bg-[#090a0c] p-2 text-white focus:border-brand-blue focus:outline-none"
              />
            </div>
          </div>

          {/* Presence & Diagnosis */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="font-semibold text-gray-300">Tipo Presenza Online</label>
              <select
                value={presenceType}
                onChange={(e) => setPresenceType(e.target.value as OnlinePresenceType)}
                className="mt-1 w-full rounded-lg border border-brand-border bg-[#090a0c] p-2 text-white focus:border-brand-blue focus:outline-none"
              >
                <option value="Social Only">🔥 Social Only (Solo IG / FB)</option>
                <option value="No Site Found">🔥 No Site Found (Nessun sito)</option>
                <option value="Third-party">⚡ Third-party (TheFork, Eatbu, MioDottore...)</option>
                <option value="Sito Obsoleto / Lento">⚠️ Sito Obsoleto / Lento</option>
              </select>
            </div>
            <div>
              <label className="font-semibold text-gray-300">Presenza attuale rilevata</label>
              <input
                type="text"
                value={currentOnlinePresence}
                onChange={(e) => setCurrentOnlinePresence(e.target.value)}
                placeholder="es. Pagina Instagram con 5k follower ma zero sito"
                className="mt-1 w-full rounded-lg border border-brand-border bg-[#090a0c] p-2 text-white focus:border-brand-blue focus:outline-none"
              />
            </div>
          </div>

          {/* Hook & Pain point */}
          <div>
            <label className="font-semibold text-gray-300">Leva di Vendita / Hook *</label>
            <input
              type="text"
              required
              value={hook}
              onChange={(e) => setHook(e.target.value)}
              placeholder="es. Locale molto frequentato nel weekend, serve menu digitale istantaneo in 0.3s"
              className="mt-1 w-full rounded-lg border border-brand-border bg-[#090a0c] p-2 text-white focus:border-brand-blue focus:outline-none"
            />
          </div>

          {/* Commercial Offer */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="font-semibold text-gray-300">Piano Consigliato</label>
              <select
                value={suggestedPlan}
                onChange={(e) => {
                  const val = e.target.value;
                  setSuggestedPlan(val);
                  const priceMap: Record<string, number> = {
                    'Vetrina Ready (599,00€)': 599,
                    'Business Pro (999,00€)': 999,
                    'E-Commerce Store (1.999,00€)': 1999,
                    'Vetrina Smart (59,99€/mese)': 719,
                    'Vetrina Pro (79,99€/mese)': 959,
                    'E-Commerce (109,99€/mese)': 1319,
                  };
                  if (priceMap[val]) setEstimatedValue(priceMap[val]);
                }}
                className="mt-1 w-full rounded-lg border border-brand-border bg-[#090a0c] p-2 text-white focus:border-brand-blue focus:outline-none"
              >
                <optgroup label="💎 Acquisto Una Tantum">
                  <option value="Vetrina Ready (599,00€)">Vetrina Ready (599,00€)</option>
                  <option value="Business Pro (999,00€)">Business Pro (999,00€)</option>
                  <option value="E-Commerce Store (1.999,00€)">E-Commerce Store (1.999,00€)</option>
                </optgroup>
                <optgroup label="💳 Formula Abbonamento">
                  <option value="Vetrina Smart (59,99€/mese)">Vetrina Smart (59,99€/mese)</option>
                  <option value="Vetrina Pro (79,99€/mese)">Vetrina Pro (79,99€/mese)</option>
                  <option value="E-Commerce (109,99€/mese)">E-Commerce (109,99€/mese)</option>
                </optgroup>
              </select>
            </div>
            <div>
              <label className="font-semibold text-gray-300">Valore Stimato (€)</label>
              <input
                type="number"
                value={estimatedValue}
                onChange={(e) => setEstimatedValue(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-brand-border bg-[#090a0c] p-2 text-white focus:border-brand-blue focus:outline-none"
              />
            </div>
            <div>
              <label className="font-semibold text-gray-300">Priorità</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as PriorityLevel)}
                className="mt-1 w-full rounded-lg border border-brand-border bg-[#090a0c] p-2 text-white focus:border-brand-blue focus:outline-none"
              >
                <option value="Alta">🔥 Alta</option>
                <option value="Media">⚡ Media</option>
                <option value="Bassa">💤 Bassa</option>
              </select>
            </div>
          </div>

          <div className="pt-3 border-t border-brand-border flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-brand-border px-4 py-2 text-gray-300 hover:bg-gray-800"
            >
              Annulla
            </button>
            <button
              type="submit"
              className="rounded-lg bg-brand-blue px-5 py-2 font-bold text-black shadow-neo-blue hover:scale-[1.02] active:scale-[0.98]"
            >
              Crea Lead
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
