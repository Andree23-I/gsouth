'use client';

import React, { useState, useEffect } from 'react';
import { CompanyLead, LeadStatus } from '../types/crm';
import { interpolateTemplate } from '../lib/whatsapp';
import {
  Mail,
  Send,
  ExternalLink,
  Check,
  AlertCircle,
  Building2,
  Sparkles,
  ArrowRight,
  Search,
  CheckCircle2,
  RefreshCw,
  Edit2,
  Save,
} from 'lucide-react';

interface EmailOutboundViewProps {
  leads: CompanyLead[];
  onUpdateLead: (lead: CompanyLead) => void;
  onAdvanceStatus: (leadId: string, nextStatus: LeadStatus) => void;
  onTrackContact: () => void;
}

const EMAIL_TEMPLATES = [
  {
    id: 'food',
    name: '🍕 Ristorazione & Food (Menu QR & Zero Commissioni)',
    category: 'Ristorazione & Food',
    subject: 'Bozza reale gratuita per il sito web di {{companyName}} a Salerno',
    content: `Gentile titolare di {{companyName}},

vi contatto dopo aver ammirato la cura della vostra cucina e le ottime recensioni della vostra attività a Salerno ({{zone}}).

Navigando da smartphone per consultare il vostro menu e le opzioni di prenotazione, ho notato che {{painPoint}}. Molti residenti e turisti cercano da Google piatti e prezzi prima di venire a cena.

Con il nostro studio (southdv.studio — sviluppo web moderno a Salerno) realizziamo siti web ultra-veloci (0.3s) dedicati alla ristorazione, con:
• Menu digitale interattivo istantaneo senza PDF lenti da scaricare
• Tasto diretto 'Prenota Tavolo' o ordini su WhatsApp in 1 tap
• Zero percentuali o commissioni trattenute sui vostri clienti

Vorremmo dimostrarvi il valore in anteprima: prepariamo per voi una bozza reale del vostro nuovo sito web entro 24–48 ore, navigabile direttamente da cellulare.

• 0€ di anticipo e nessun impegno
• Nessun vincolo di acquisto: se non vi convince, amici come prima

Potete dare uno sguardo ai nostri lavori e richiedere l'anteprima qui:
👉 https://southdvstudio.eu/richiedi-bozza

Cordiali saluti,
Team southdv.studio — Web Design a Salerno
Sito: https://southdvstudio.eu`,
  },
  {
    id: 'wedding',
    name: '📸 Wedding & Fotografi (Galleria Fluida & Alto Budget)',
    category: 'Fotografi & Wedding',
    subject: 'Bozza reale gratuita portfolio fotografico {{companyName}}',
    content: `Gentile {{companyName}},

complimenti sinceri per la qualità degli scatti e per lo storytelling visivo che traspare dai vostri reportage a Salerno e in Costiera.

Ho notato che attualmente vi affidate principalmente a profili social o directory terze. Le coppie e i clienti ad alto budget oggi cercano su Google una vetrina digitale proprietaria con gallerie fotografiche ultra-rapide e fluide da smartphone.

Con southdv.studio (sviluppo web moderno a Salerno) realizziamo siti portfolio ad alte prestazioni (PageSpeed 100/100).

Vorremmo prepararvi una bozza reale navigabile del vostro nuovo sito in 24-48 ore, a costo zero e senza alcun vincolo di acquisto.

Se vi fa piacere dare un'occhiata: https://southdvstudio.eu/richiedi-bozza

Buona giornata e buona luce!
Team southdv.studio`,
  },
  {
    id: 'beauty',
    name: '💈 Barber & Beauty (Listino Servizi & Prenotazioni)',
    category: 'Barber & Beauty',
    subject: 'Bozza sito web e listino servizi per {{companyName}}',
    content: `Gentile team di {{companyName}},

complimenti per lo stile e per il lavoro che fate con il vostro salone a Salerno ({{zone}})!

Ho notato che attualmente gestite la presenza e i contatti quasi solo tramite social, senza un sito web proprietario. Chi cerca su Google saloni o barbieri in zona vuole consultare subito prezzi, trattamenti e orari prima di prenotare.

Con southdv.studio realizziamo siti one-page ultra-rapidi con listino trattamenti chiaro e pulsante WhatsApp "Prenota Appuntamento" in 1 click.

Vi prepariamo gratuitamente una bozza reale del vostro nuovo sito in 24-48 ore, provabile da smartphone. Zero anticipo e nessun vincolo.

Date uno sguardo qui: https://southdvstudio.eu/richiedi-bozza

Buon lavoro e a presto!
Team southdv.studio`,
  },
  {
    id: 'health',
    name: '🩺 Salute & Fisioterapia (Fiducia & Zero Canoni)',
    category: 'Salute & Fisioterapia',
    subject: 'Bozza reale gratuita per il sito dello studio {{companyName}}',
    content: `Gentili Dottori di {{companyName}},

vi contatto dopo aver apprezzato la competenza e la professionalità del vostro centro a Salerno ({{zone}}).

Consultando la vostra presenza online da smartphone, ho notato che {{painPoint}}. Per una struttura sanitaria, un sito web moderno e veloce è il primo fattore di fiducia per i pazienti e permette di ricevere richieste di prima visita senza pagare canoni a portali terzi.

Con southdv.studio sviluppiamo siti web professionali dedicati a studi medici e fisioterapici.

Prepariamo per voi una bozza reale del sito a costo zero in 24-48 ore, senza nessun anticipo o vincolo.

Dettagli e proposta qui: https://southdvstudio.eu/richiedi-bozza

Cordiali saluti,
Team southdv.studio`,
  },
  {
    id: 'fitness',
    name: '🏋️ CrossFit & Fitness (Orari WOD & Prova Gratuita)',
    category: 'Fitness & CrossFit',
    subject: 'Bozza sito web con orari lezioni e prova per {{companyName}}',
    content: `Ciao ragazzi di {{companyName}},

complimenti per l'energia e per la community sportiva che avete creato a Salerno!

Ho notato che per orari dei corsi e info vi affidate solo a pagine social. Chi cerca un centro su Google vuole vedere subito: orari delle classi, tariffe e pulsante per prenotare la prima lezione di prova.

Con southdv.studio realizziamo landing page ultra-veloci con orario lezioni e tasto "Prenota Prova Gratuita" in 1 click su WhatsApp.

Vi prepariamo una bozza reale a costo zero in 24-48 ore. Nessun anticipo e zero vincoli.

Date un'occhiata: https://southdvstudio.eu/richiedi-bozza

Buon allenamento!
Team southdv.studio`,
  },
  {
    id: 'general',
    name: '💼 Proposta Formale Generale per Studi & Attività',
    category: 'Altro',
    subject: 'Bozza reale gratuita per il sito web di {{companyName}} a Salerno',
    content: `Gentile titolare di {{companyName}},

vi contatto dopo aver notato la qualità della vostra attività a Salerno ({{zone}}).

Navigando da smartphone per consultare i vostri servizi, ho notato che {{painPoint}}.

Con il nostro studio (southdv.studio — sviluppo web moderno a Salerno) realizziamo siti web ultra-rapidi orientati all'acquisizione di clienti locali.

Vorremmo dimostrarvi il valore in anteprima: prepariamo per voi una bozza reale navigabile del vostro nuovo sito web entro 24–48 ore.

• 0€ di anticipo
• Link privato per provarlo direttamente dal cellulare
• Nessun vincolo di acquisto

Potete dare uno sguardo ai nostri lavori qui:
👉 https://southdvstudio.eu/richiedi-bozza

Cordiali saluti,
Team southdv.studio — Web Design a Salerno
Sito: https://southdvstudio.eu`,
  },
];

export const EmailOutboundView: React.FC<EmailOutboundViewProps> = ({
  leads,
  onUpdateLead,
  onAdvanceStatus,
  onTrackContact,
}) => {
  // Filter leads in "da_contattare"
  const daContattareLeads = leads.filter((l) => l.status === 'da_contattare');

  const [selectedLeadId, setSelectedLeadId] = useState<string>(
    daContattareLeads[0]?.id || leads[0]?.id || ''
  );
  const [filterEmailOnly, setFilterEmailOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const currentLead = leads.find((l) => l.id === selectedLeadId) || daContattareLeads[0] || leads[0];

  // Editable email state
  const [recipientEmail, setRecipientEmail] = useState(currentLead?.email || '');
  const [isEditingEmail, setIsEditingEmail] = useState(false);

  // Template state
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('food');
  const [subject, setSubject] = useState('');
  const [bodyText, setBodyText] = useState('');

  // Sending status
  const [isSendingSmtp, setIsSendingSmtp] = useState(false);
  const [sendStatus, setSendStatus] = useState<{
    type: 'success' | 'warning' | 'error' | null;
    message: string;
  }>({ type: null, message: '' });

  // Update recipient email when selected lead changes
  useEffect(() => {
    if (currentLead) {
      setRecipientEmail(currentLead.email || '');
      setIsEditingEmail(false);
      setSendStatus({ type: null, message: '' });

      // Pick matching template
      const match =
        EMAIL_TEMPLATES.find((t) => t.category === currentLead.category) ||
        EMAIL_TEMPLATES[EMAIL_TEMPLATES.length - 1];
      setSelectedTemplateId(match.id);
    }
  }, [selectedLeadId, currentLead]);

  // Update text whenever template or currentLead changes
  useEffect(() => {
    if (currentLead) {
      const template =
        EMAIL_TEMPLATES.find((t) => t.id === selectedTemplateId) ||
        EMAIL_TEMPLATES[0];

      const interpolatedSubject = interpolateTemplate(template.subject, {
        companyName: currentLead.name,
        zone: currentLead.zone || 'Salerno',
        painPoint: currentLead.painPoint,
        hook: currentLead.hook,
        suggestedPlan: currentLead.suggestedPlan,
      });

      const interpolatedBody = interpolateTemplate(template.content, {
        companyName: currentLead.name,
        zone: currentLead.zone || 'Salerno',
        painPoint: currentLead.painPoint,
        hook: currentLead.hook,
        suggestedPlan: currentLead.suggestedPlan,
      });

      setSubject(interpolatedSubject);
      setBodyText(interpolatedBody);
    }
  }, [selectedTemplateId, currentLead]);

  // Save recipient email to lead
  const handleSaveEmail = () => {
    if (currentLead) {
      const updated = {
        ...currentLead,
        email: recipientEmail.trim(),
        updatedAt: new Date().toISOString(),
      };
      onUpdateLead(updated);
      setIsEditingEmail(false);
    }
  };

  // Gmail Web Composer URL
  const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    recipientEmail
  )}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;

  // Default Mailto URL
  const mailtoUrl = `mailto:${encodeURIComponent(
    recipientEmail
  )}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;

  // Direct SMTP Send via Next.js API
  const handleSendSmtp = async () => {
    if (!recipientEmail) {
      alert('Inserisci prima un indirizzo email valido per il destinatario.');
      return;
    }

    try {
      setIsSendingSmtp(true);
      setSendStatus({ type: null, message: '' });

      const res = await fetch('/api/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: recipientEmail,
          subject,
          message: bodyText,
          companyName: currentLead.name,
        }),
      });

      const data = await res.json();

      if (data.code === 'SMTP_NOT_CONFIGURED') {
        setSendStatus({
          type: 'warning',
          message: data.message,
        });
      } else if (data.success) {
        setSendStatus({
          type: 'success',
          message: `Email inviata con successo a ${recipientEmail}!`,
        });
        markAsContacted();
      } else {
        setSendStatus({
          type: 'error',
          message: data.error || 'Errore durante l\'invio dell\'email.',
        });
      }
    } catch (err: any) {
      setSendStatus({
        type: 'error',
        message: err.message || 'Errore di connessione col server.',
      });
    } finally {
      setIsSendingSmtp(false);
    }
  };

  // Mark as contacted & advance to next lead
  const markAsContacted = () => {
    if (!currentLead) return;

    const newLog = {
      id: `log-${Date.now()}`,
      date: new Date().toISOString(),
      channel: 'Email' as const,
      action: 'Email di proposta bozza inviata',
      note: `Inviata a ${recipientEmail} con oggetto "${subject}"`,
    };

    const updated = {
      ...currentLead,
      email: recipientEmail,
      status: 'contattato' as LeadStatus,
      lastContactDate: new Date().toISOString(),
      history: [newLog, ...(currentLead.history || [])],
    };

    onUpdateLead(updated);
    onTrackContact();

    // Select next lead in list
    const currentIndex = daContattareLeads.findIndex((l) => l.id === currentLead.id);
    if (currentIndex >= 0 && currentIndex < daContattareLeads.length - 1) {
      setSelectedLeadId(daContattareLeads[currentIndex + 1].id);
    }
  };

  // Filtered list on left
  const filteredList = daContattareLeads.filter((lead) => {
    if (filterEmailOnly && !lead.email) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = lead.name.toLowerCase().includes(q);
      const matchZone = lead.zone?.toLowerCase().includes(q);
      const matchEmail = lead.email?.toLowerCase().includes(q);
      return matchName || matchZone || matchEmail;
    }
    return true;
  });

  return (
    <div className="h-full w-full flex flex-col md:flex-row overflow-hidden rounded-xl border border-brand-border bg-brand-card">
      {/* Left Sidebar: Aziende "Da Contattare" */}
      <div className="w-full md:w-80 shrink-0 border-r border-brand-border bg-[#0d0f12] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-3 border-b border-brand-border/60 bg-[#090a0c]">
          <div className="flex items-center justify-between mb-2">
            <span className="font-bold text-xs text-white flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5 text-brand-blue" />
              <span>Aziende Da Contattare</span>
            </span>
            <span className="rounded bg-brand-blue/15 text-brand-blue text-[10px] font-bold px-1.5 py-0.2 border border-brand-blue/30">
              {daContattareLeads.length} da contattare
            </span>
          </div>

          {/* Search */}
          <div className="relative mb-2">
            <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-brand-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cerca azienda..."
              className="w-full rounded border border-brand-border bg-[#121417] py-1 pl-7 pr-2 text-xs text-white placeholder-brand-muted focus:border-brand-blue focus:outline-none"
            />
          </div>

          {/* Filter toggle */}
          <div className="flex items-center justify-between text-[11px]">
            <button
              onClick={() => setFilterEmailOnly(!filterEmailOnly)}
              className={`rounded px-2 py-0.5 font-semibold transition-colors ${
                filterEmailOnly
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Solo con email ({daContattareLeads.filter((l) => l.email).length})
            </button>
            <span className="text-brand-muted text-[10px]">
              {filteredList.length} mostrate
            </span>
          </div>
        </div>

        {/* List of leads */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1.5 scrollbar-thin">
          {filteredList.length === 0 ? (
            <div className="p-6 text-center text-xs text-brand-muted">
              Nessuna azienda in "Da Contattare" trovata.
            </div>
          ) : (
            filteredList.map((lead) => {
              const isSelected = lead.id === currentLead?.id;
              return (
                <div
                  key={lead.id}
                  onClick={() => setSelectedLeadId(lead.id)}
                  className={`rounded-lg p-2.5 border transition-all cursor-pointer text-xs ${
                    isSelected
                      ? 'border-brand-blue bg-brand-blue/10 shadow-sm'
                      : 'border-brand-border/60 bg-[#121417] hover:border-gray-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="font-bold text-white truncate">{lead.name}</span>
                    <span className="text-[9px] text-brand-muted shrink-0">{lead.zone}</span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-gray-400">
                    <span className="truncate max-w-[130px]">{lead.category.split('&')[0]}</span>
                    {lead.email ? (
                      <span className="text-emerald-400 font-mono text-[10px] truncate max-w-[110px]">
                        ✉️ {lead.email}
                      </span>
                    ) : (
                      <span className="text-amber-400/80 text-[10px] italic">
                        + aggiungi email
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Right Area: Email Composer */}
      {currentLead ? (
        <div className="flex-1 flex flex-col overflow-hidden bg-[#090a0c]">
          {/* Company Target Header Bar */}
          <div className="p-3 border-b border-brand-border bg-[#0d0f12] flex flex-wrap items-center justify-between gap-2 shrink-0">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-sm text-white">{currentLead.name}</h3>
                <span className="rounded bg-brand-blue/15 text-brand-blue text-[10px] font-bold px-2 py-0.5 border border-brand-blue/30">
                  {currentLead.category}
                </span>
                <span className="text-xs text-brand-muted">({currentLead.zone})</span>
              </div>
              <p className="text-[11px] text-gray-400 mt-0.5">
                <span className="text-brand-blue font-semibold">Leva: </span>
                {currentLead.hook}
              </p>
            </div>

            {/* Next Lead button */}
            <button
              onClick={() => {
                const currentIndex = daContattareLeads.findIndex((l) => l.id === currentLead.id);
                if (currentIndex >= 0 && currentIndex < daContattareLeads.length - 1) {
                  setSelectedLeadId(daContattareLeads[currentIndex + 1].id);
                } else if (daContattareLeads.length > 0) {
                  setSelectedLeadId(daContattareLeads[0].id);
                }
              }}
              className="flex items-center gap-1 rounded border border-brand-border bg-[#121417] hover:border-gray-600 px-2.5 py-1 text-xs text-gray-300 transition-colors"
            >
              <span>Azienda Successiva</span>
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>

          {/* Composer Body */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 scrollbar-thin">
            {/* Recipient Email Row */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 rounded-lg border border-brand-border bg-[#121417] p-2.5">
              <label className="text-xs font-bold text-gray-300 sm:w-28 shrink-0">
                A (Destinatario):
              </label>
              <div className="flex-1 flex items-center gap-2">
                <input
                  type="email"
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  placeholder="Inserisci l'email dell'attività (es. info@azienda.it)..."
                  className="flex-1 rounded border border-brand-border bg-[#090a0c] px-2.5 py-1 text-xs text-white focus:border-brand-blue focus:outline-none font-mono"
                />
                {recipientEmail !== (currentLead.email || '') && (
                  <button
                    onClick={handleSaveEmail}
                    className="flex items-center gap-1 rounded bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/40 px-2 py-1 text-[11px] font-bold transition-colors shrink-0"
                    title="Salva questa email nella scheda azienda"
                  >
                    <Save className="h-3 w-3" />
                    <span>Salva nel Lead</span>
                  </button>
                )}
              </div>
            </div>

            {/* Template Selector Row */}
            <div className="flex items-center gap-2 rounded-lg border border-brand-border bg-[#121417] p-2.5">
              <label className="text-xs font-bold text-gray-300 sm:w-28 shrink-0 flex items-center gap-1">
                <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                Template:
              </label>
              <select
                value={selectedTemplateId}
                onChange={(e) => setSelectedTemplateId(e.target.value)}
                className="flex-1 rounded border border-brand-border bg-[#090a0c] px-2.5 py-1 text-xs text-white focus:border-brand-blue focus:outline-none"
              >
                {EMAIL_TEMPLATES.map((tpl) => (
                  <option key={tpl.id} value={tpl.id}>
                    {tpl.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Subject Row */}
            <div className="rounded-lg border border-brand-border bg-[#121417] p-2.5 space-y-1">
              <label className="text-xs font-bold text-gray-300">Oggetto:</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded border border-brand-border bg-[#090a0c] px-2.5 py-1 text-xs text-white focus:border-brand-blue focus:outline-none font-semibold"
              />
            </div>

            {/* Body Text Row */}
            <div className="rounded-lg border border-brand-border bg-[#121417] p-2.5 space-y-1">
              <label className="text-xs font-bold text-gray-300">
                Messaggio (puoi personalizzarlo liberamente prima di inviare):
              </label>
              <textarea
                rows={11}
                value={bodyText}
                onChange={(e) => setBodyText(e.target.value)}
                className="w-full rounded border border-brand-border bg-[#090a0c] p-2.5 text-xs text-gray-200 focus:border-brand-blue focus:outline-none font-mono leading-relaxed"
              />
            </div>

            {/* Status Feedback banner if any */}
            {sendStatus.message && (
              <div
                className={`rounded-lg p-3 text-xs flex items-start gap-2 border ${
                  sendStatus.type === 'success'
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                    : sendStatus.type === 'warning'
                    ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                    : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                }`}
              >
                {sendStatus.type === 'success' ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" />
                )}
                <div>
                  <p>{sendStatus.message}</p>
                  {sendStatus.type === 'warning' && (
                    <p className="mt-1 text-[11px] text-gray-300">
                      Usa il pulsante <strong>"Apri in Gmail Web"</strong> o <strong>"Client Email"</strong> qui sotto per inviare immediatamente con un click!
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Bottom Action Footer */}
          <div className="p-3 border-t border-brand-border bg-[#0d0f12] flex flex-wrap items-center justify-between gap-2 shrink-0">
            {/* Quick status button */}
            <button
              onClick={markAsContacted}
              className="flex items-center gap-1.5 rounded-lg border border-brand-blue/40 bg-brand-blue/10 hover:bg-brand-blue/20 text-brand-blue px-3 py-1.5 text-xs font-bold transition-colors"
              title="Segna questa azienda come contattata e passa alla prossima"
            >
              <Check className="h-3.5 w-3.5" />
              <span>Segna come Contattata & Salva</span>
            </button>

            {/* Main Email Launchers */}
            <div className="flex items-center gap-2 ml-auto">
              {/* Option A: Gmail Web */}
              <a
                href={gmailUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() => {
                  setTimeout(() => {
                    if (window.confirm(`Vuoi segnare ${currentLead.name} come Contattata e passare alla prossima?`)) {
                      markAsContacted();
                    }
                  }, 1000);
                }}
                className="flex items-center gap-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 text-xs font-bold transition-colors shadow-sm"
                title="Apri direttamente la bozza in Gmail nel browser"
              >
                <Mail className="h-3.5 w-3.5" />
                <span>Apri in Gmail Web</span>
                <ExternalLink className="h-3 w-3" />
              </a>

              {/* Option B: Standard mailto */}
              <a
                href={mailtoUrl}
                onClick={() => {
                  setTimeout(() => {
                    if (window.confirm(`Vuoi segnare ${currentLead.name} come Contattata e passare alla prossima?`)) {
                      markAsContacted();
                    }
                  }, 1000);
                }}
                className="flex items-center gap-1.5 rounded-lg border border-brand-border bg-[#121417] hover:bg-gray-800 text-gray-200 px-3 py-1.5 text-xs font-semibold transition-colors"
                title="Apri nel programma di posta predefinito del computer"
              >
                <span>Client Email (mailto)</span>
              </a>

              {/* Option C: Direct SMTP Server */}
              <button
                onClick={handleSendSmtp}
                disabled={isSendingSmtp}
                className="flex items-center gap-1.5 rounded-lg bg-brand-blue hover:bg-brand-hover text-black px-3.5 py-1.5 text-xs font-bold shadow-neo-blue transition-colors disabled:opacity-50"
                title="Invia direttamente tramite il server di posta di southdvstudio.eu"
              >
                {isSendingSmtp ? (
                  <>
                    <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                    <span>Invio in corso...</span>
                  </>
                ) : (
                  <>
                    <Send className="h-3.5 w-3.5" />
                    <span>Invia Subito (Server)</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-xs text-brand-muted">
          <Mail className="h-8 w-8 text-gray-600 mb-2" />
          <p>Nessuna azienda selezionata.</p>
        </div>
      )}
    </div>
  );
};
