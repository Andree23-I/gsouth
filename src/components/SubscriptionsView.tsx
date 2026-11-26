'use client';

import React, { useState, useMemo } from 'react';
import {
  SubscriptionItem,
  SubscriptionStatus,
  SubscriptionBillingCycle,
  SubscriptionPaymentMethod,
  SUBSCRIPTION_PLANS_SUGGESTIONS,
  PAYMENT_METHODS,
  SUBSCRIPTION_STATUSES,
  calculateSubscriptionMetrics,
} from '../types/subscription';
import { formatCurrency, formatDate } from '../lib/utils';
import {
  CreditCard,
  Plus,
  Search,
  RotateCcw,
  Trash2,
  Edit2,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ExternalLink,
  DollarSign,
  TrendingUp,
  Globe,
  Mail,
  Phone,
  Building2,
  User,
  X,
  Save,
  Sparkles,
  Send,
  Check,
  AlertCircle,
  Loader2,
} from 'lucide-react';

export const SUBSCRIPTION_EMAIL_TEMPLATES = [
  {
    id: 'renewal_upcoming',
    name: '⏰ Avviso Rinnovo Imminente',
    subject: 'Avviso di rinnovo abbonamento {{plan}} — {{businessName}}',
    body: (sub: SubscriptionItem) => `Gentile ${sub.clientName},

ti contattiamo dallo studio southdv.studio in merito al tuo piano di abbonamento attivo per ${sub.businessName}${sub.domain ? ` (${sub.domain})` : ''}.

Ti ricordiamo che il rinnovo per il periodo successivo è previsto per il ${formatDate(sub.renewalDate)}.

Riepilogo abbonamento:
• Servizio: ${sub.plan}
• Canone: ${formatCurrency(sub.amount)} (${sub.billingCycle})
• Metodo di pagamento: ${sub.paymentMethod}
• Rinnovo automatico: ${sub.autoRenew ? 'Attivo' : 'Non attivo'}

${sub.autoRenew ? 'Il rinnovo avverrà regolarmente tramite il metodo concordato, non devi compiere alcuna azione.' : 'Ti invitiamo a confermarci l\'intenzione di rinnovo per mantenere tutti i servizi attivi senza interruzioni.'}

Se desideri richiedere modifiche al piano, aggiornare i dati di fatturazione o porci qualsiasi domanda, puoi semplicemente rispondere a questa email.

Un cordiale saluto,
Team southdv.studio — Sviluppo Web & Assistenza
Salerno • https://southdvstudio.eu
Email: info@southdvstudio.eu`,
  },
  {
    id: 'renewal_confirmed',
    name: '✅ Conferma Rinnovo Effettuato',
    subject: 'Conferma rinnovo abbonamento {{plan}} — {{businessName}}',
    body: (sub: SubscriptionItem) => `Gentile ${sub.clientName},

ti confermiamo con piacere che il rinnovo del tuo abbonamento per ${sub.businessName}${sub.domain ? ` (${sub.domain})` : ''} è andato a buon fine!

Dettagli:
• Piano: ${sub.plan}
• Importo: ${formatCurrency(sub.amount)} (${sub.billingCycle})
• Prossima scadenza: ${formatDate(sub.renewalDate)}

Tutti i servizi (hosting cloud ultra-rapido, monitoraggio sicurezza 24/7, supporto prioritario e backup) rimangono regolarmente attivi al 100%.

Grazie ancora per la fiducia che continui a riporre nel nostro lavoro!

Cordiali saluti,
Team southdv.studio
https://southdvstudio.eu`,
  },
  {
    id: 'monthly_report',
    name: '📊 Report Mensile Prestazioni & Uptime',
    subject: 'Report mensile manutenzione e prestazioni {{businessName}} — southdv.studio',
    body: (sub: SubscriptionItem) => `Gentile ${sub.clientName},

ecco il consueto aggiornamento periodico sullo stato di salute del tuo sito web ${sub.businessName}${sub.domain ? ` (${sub.domain})` : ''}:

✅ Velocità & Prestazioni: tempi di caricamento stabili sotto i 0.5s (PageSpeed ottimale)
✅ Sicurezza & Certificato SSL: attivi e monitorati regolarmente
✅ Backup Cloud: eseguiti e archiviati con successo
✅ Uptime server: 99.98%

Il tuo sito è sempre veloce, reattivo e ottimizzato per chi cerca la tua attività da smartphone.

Ricorda che con il tuo piano hai sempre a disposizione il nostro supporto prioritario per aggiornamenti testi, foto o nuove sezioni.

Buon lavoro e a presto!
Team southdv.studio
https://southdvstudio.eu`,
  },
  {
    id: 'payment_reminder',
    name: '⚠️ Sollecito / Aggiornamento Pagamento',
    subject: 'Importante: aggiornamento pagamento abbonamento {{plan}} — {{businessName}}',
    body: (sub: SubscriptionItem) => `Gentile ${sub.clientName},

ti scriviamo per informarti che abbiamo riscontrato un problema nella ricezione del pagamento per il tuo piano attivo ${sub.plan} (${formatCurrency(sub.amount)} - ${sub.billingCycle}) relativo a ${sub.businessName}.

Ti chiediamo cortesemente di verificare i dettagli del metodo di pagamento (${sub.paymentMethod}) o di procedere al saldo per evitare la sospensione temporanea dei servizi di hosting e manutenzione.

Se hai già provveduto al pagamento o bonifico nelle ultime ore, ti preghiamo di ignorare questa comunicazione o di inoltrarci la contabile di riscontro.

Restiamo a tua completa disposizione per qualsiasi chiarimento.

Cordiali saluti,
Amministrazione southdv.studio
Email: info@southdvstudio.eu`,
  },
  {
    id: 'custom_message',
    name: '✉️ Messaggio Personalizzato',
    subject: 'Comunicazione per {{businessName}} da southdv.studio',
    body: (sub: SubscriptionItem) => `Gentile ${sub.clientName},

ti contattiamo dallo studio southdv.studio in merito al tuo sito web ${sub.businessName}${sub.domain ? ` (${sub.domain})` : ''}.

[Inserisci qui il messaggio desiderato]

Restiamo a tua completa disposizione.

Cordiali saluti,
Team southdv.studio
https://southdvstudio.eu`,
  },
];

interface SubscriptionsViewProps {
  subscriptions: SubscriptionItem[];
  onSaveSubscription: (sub: SubscriptionItem) => void;
  onDeleteSubscription: (id: string) => void;
  onUpdateStatus: (id: string, status: SubscriptionStatus) => void;
  prefilledSub?: Partial<SubscriptionItem> | null;
  onClearPrefilled?: () => void;
}

export const SubscriptionsView: React.FC<SubscriptionsViewProps> = ({
  subscriptions,
  onSaveSubscription,
  onDeleteSubscription,
  onUpdateStatus,
  prefilledSub,
  onClearPrefilled,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSub, setEditingSub] = useState<SubscriptionItem | null>(null);

  // Form State
  const [formClientName, setFormClientName] = useState('');
  const [formBusinessName, setFormBusinessName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formDomain, setFormDomain] = useState('');
  const [formPlan, setFormPlan] = useState('Vetrina Smart (59,99€/mese)');
  const [formBillingCycle, setFormBillingCycle] = useState<SubscriptionBillingCycle>('mensile');
  const [formAmount, setFormAmount] = useState<number>(59.99);
  const [formStartDate, setFormStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [formRenewalDate, setFormRenewalDate] = useState(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + 1);
    return d.toISOString().slice(0, 10);
  });
  const [formPaymentMethod, setFormPaymentMethod] = useState<SubscriptionPaymentMethod>('Bonifico');
  const [formStatus, setFormStatus] = useState<SubscriptionStatus>('Attivo');
  const [formAutoRenew, setFormAutoRenew] = useState(true);
  const [formNotes, setFormNotes] = useState('');

  // Email Composer Modal State for Subscriptions
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [emailSub, setEmailSub] = useState<SubscriptionItem | null>(null);
  const [emailTo, setEmailTo] = useState('');
  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');
  const [selectedEmailTemplate, setSelectedEmailTemplate] = useState('renewal_upcoming');
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [emailSendStatus, setEmailSendStatus] = useState<{
    type: 'success' | 'error' | null;
    message: string;
  }>({ type: null, message: '' });

  const openEmailModal = (sub: SubscriptionItem, templateId = 'renewal_upcoming') => {
    setEmailSub(sub);
    setEmailTo(sub.email || '');
    setSelectedEmailTemplate(templateId);
    setEmailSendStatus({ type: null, message: '' });

    const tmpl =
      SUBSCRIPTION_EMAIL_TEMPLATES.find((t) => t.id === templateId) ||
      SUBSCRIPTION_EMAIL_TEMPLATES[0];

    const subObj: SubscriptionItem = {
      ...sub,
      clientName: sub.clientName || 'Gentile Cliente',
      businessName: sub.businessName || sub.clientName || 'la tua attività',
    };

    const subject = tmpl.subject
      .replace(/{{plan}}/g, sub.plan)
      .replace(/{{businessName}}/g, subObj.businessName)
      .replace(/{{domain}}/g, sub.domain || '');
    const body = tmpl.body(subObj);

    setEmailSubject(subject);
    setEmailBody(body);
    setIsEmailModalOpen(true);
  };

  const handleSelectEmailTemplate = (templateId: string) => {
    if (!emailSub) return;
    setSelectedEmailTemplate(templateId);
    setEmailSendStatus({ type: null, message: '' });

    const tmpl = SUBSCRIPTION_EMAIL_TEMPLATES.find((t) => t.id === templateId);
    if (!tmpl) return;

    const subObj: SubscriptionItem = {
      ...emailSub,
      clientName: emailSub.clientName || 'Gentile Cliente',
      businessName: emailSub.businessName || emailSub.clientName || 'la tua attività',
    };

    const subject = tmpl.subject
      .replace(/{{plan}}/g, emailSub.plan)
      .replace(/{{businessName}}/g, subObj.businessName)
      .replace(/{{domain}}/g, emailSub.domain || '');
    const body = tmpl.body(subObj);

    setEmailSubject(subject);
    setEmailBody(body);
  };

  const handleOpenGmail = () => {
    const url = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
      emailTo
    )}&su=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;
    window.open(url, '_blank');
  };

  const handleOpenMailto = () => {
    const url = `mailto:${encodeURIComponent(emailTo)}?subject=${encodeURIComponent(
      emailSubject
    )}&body=${encodeURIComponent(emailBody)}`;
    window.location.href = url;
  };

  const handleSendDirectSmtp = async () => {
    if (!emailTo.trim() || !emailSubject.trim() || !emailBody.trim()) {
      setEmailSendStatus({
        type: 'error',
        message: 'Destinatario, oggetto e corpo del messaggio sono obbligatori.',
      });
      return;
    }

    setIsSendingEmail(true);
    setEmailSendStatus({ type: null, message: '' });

    try {
      const res = await fetch('/api/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: emailTo.trim(),
          subject: emailSubject.trim(),
          message: emailBody.trim(),
          companyName: emailSub?.businessName || emailSub?.clientName,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setEmailSendStatus({
          type: 'success',
          message: data.message || `Email inviata con successo a ${emailTo}!`,
        });
      } else if (data.code === 'SMTP_NOT_CONFIGURED') {
        setEmailSendStatus({
          type: 'error',
          message:
            'Parametri SMTP non configurati sul server (.env.local o Vercel). Puoi comunque inviare immediatamente cliccando sul pulsante "Apri in Gmail Web" o "Client Predefinito"!',
        });
      } else {
        setEmailSendStatus({
          type: 'error',
          message: data.error || data.message || "Errore durante l'invio dell'email.",
        });
      }
    } catch (err: any) {
      setEmailSendStatus({
        type: 'error',
        message: err.message || "Errore di connessione durante l'invio email.",
      });
    } finally {
      setIsSendingEmail(false);
    }
  };

  // Handle prefilled subscription when triggered from other views
  React.useEffect(() => {
    if (prefilledSub) {
      setEditingSub(null);
      setFormClientName(prefilledSub.clientName || '');
      setFormBusinessName(prefilledSub.businessName || '');
      setFormEmail(prefilledSub.email || '');
      setFormPhone(prefilledSub.phone || '');
      setFormDomain(prefilledSub.domain || '');
      setFormPlan(prefilledSub.plan || 'Vetrina Smart (59,99€/mese)');
      setFormBillingCycle(prefilledSub.billingCycle || 'mensile');
      setFormAmount(prefilledSub.amount ?? 59.99);
      setFormStartDate(prefilledSub.startDate || new Date().toISOString().slice(0, 10));
      setFormRenewalDate(
        prefilledSub.renewalDate ||
          (() => {
            const d = new Date();
            d.setMonth(d.getMonth() + 1);
            return d.toISOString().slice(0, 10);
          })()
      );
      setFormPaymentMethod(prefilledSub.paymentMethod || 'Bonifico');
      setFormStatus(prefilledSub.status || 'Attivo');
      setFormAutoRenew(prefilledSub.autoRenew !== false);
      setFormNotes(prefilledSub.notes || '');
      setIsModalOpen(true);
      if (onClearPrefilled) onClearPrefilled();
    }
  }, [prefilledSub, onClearPrefilled]);

  // Key Metrics
  const metrics = useMemo(() => calculateSubscriptionMetrics(subscriptions), [subscriptions]);

  // Filtered List
  const filtered = useMemo(() => {
    return subscriptions.filter((sub) => {
      if (statusFilter !== 'all' && sub.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesClient = sub.clientName?.toLowerCase().includes(q);
        const matchesBiz = sub.businessName?.toLowerCase().includes(q);
        const matchesEmail = sub.email?.toLowerCase().includes(q);
        const matchesDomain = sub.domain?.toLowerCase().includes(q);
        const matchesPlan = sub.plan?.toLowerCase().includes(q);
        if (!matchesClient && !matchesBiz && !matchesEmail && !matchesDomain && !matchesPlan) {
          return false;
        }
      }
      return true;
    });
  }, [subscriptions, statusFilter, searchQuery]);

  const openNewModal = () => {
    setEditingSub(null);
    setFormClientName('');
    setFormBusinessName('');
    setFormEmail('');
    setFormPhone('');
    setFormDomain('');
    setFormPlan('Vetrina Smart (59,99€/mese)');
    setFormBillingCycle('mensile');
    setFormAmount(59.99);
    setFormStartDate(new Date().toISOString().slice(0, 10));
    const d = new Date();
    d.setMonth(d.getMonth() + 1);
    setFormRenewalDate(d.toISOString().slice(0, 10));
    setFormPaymentMethod('Bonifico');
    setFormStatus('Attivo');
    setFormAutoRenew(true);
    setFormNotes('');
    setIsModalOpen(true);
  };

  const openEditModal = (sub: SubscriptionItem) => {
    setEditingSub(sub);
    setFormClientName(sub.clientName);
    setFormBusinessName(sub.businessName || '');
    setFormEmail(sub.email);
    setFormPhone(sub.phone || '');
    setFormDomain(sub.domain || '');
    setFormPlan(sub.plan);
    setFormBillingCycle(sub.billingCycle);
    setFormAmount(sub.amount);
    setFormStartDate(sub.startDate);
    setFormRenewalDate(sub.renewalDate);
    setFormPaymentMethod(sub.paymentMethod);
    setFormStatus(sub.status);
    setFormAutoRenew(sub.autoRenew);
    setFormNotes(sub.notes || '');
    setIsModalOpen(true);
  };

  const handlePlanSelect = (selectedPlan: string) => {
    setFormPlan(selectedPlan);
    if (selectedPlan.includes('59,99')) {
      setFormAmount(59.99);
      setFormBillingCycle('mensile');
    } else if (selectedPlan.includes('79,99')) {
      setFormAmount(79.99);
      setFormBillingCycle('mensile');
    } else if (selectedPlan.includes('109,99')) {
      setFormAmount(109.99);
      setFormBillingCycle('mensile');
    } else if (selectedPlan.includes('599,88')) {
      setFormAmount(599.88);
      setFormBillingCycle('annuale');
    } else if (selectedPlan.includes('839,88')) {
      setFormAmount(839.88);
      setFormBillingCycle('annuale');
    } else if (selectedPlan.includes('1.199,88')) {
      setFormAmount(1199.88);
      setFormBillingCycle('annuale');
    } else if (selectedPlan.includes('29,99')) {
      setFormAmount(29.99);
      setFormBillingCycle('mensile');
    } else if (selectedPlan.includes('49,99')) {
      setFormAmount(49.99);
      setFormBillingCycle('mensile');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formClientName.trim() || !formEmail.trim()) {
      alert('Nome cliente ed email sono obbligatori.');
      return;
    }

    const payload: SubscriptionItem = {
      id: editingSub ? editingSub.id : `sub-${Date.now()}`,
      clientName: formClientName.trim(),
      businessName: formBusinessName.trim() || formClientName.trim(),
      email: formEmail.trim(),
      phone: formPhone.trim(),
      domain: formDomain.trim().replace(/^https?:\/\//, ''),
      plan: formPlan,
      billingCycle: formBillingCycle,
      amount: Number(formAmount) || 0,
      startDate: formStartDate,
      renewalDate: formRenewalDate,
      paymentMethod: formPaymentMethod,
      status: formStatus,
      autoRenew: formAutoRenew,
      notes: formNotes.trim(),
      createdAt: editingSub?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    onSaveSubscription(payload);
    setIsModalOpen(false);
  };

  return (
    <div className="h-full w-full flex flex-col overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-chrome)]">
      {/* Top KPI Summary Strip */}
      <div className="shrink-0 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-3">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-chrome)] px-3.5 py-2.5">
            <div className="text-[11px] font-medium text-[var(--fg-muted)]">MRR (Entrate Mensili)</div>
            <div className="text-lg font-semibold font-mono tabular-nums text-[var(--state-success)] mt-0.5">
              {formatCurrency(metrics.mrr)}
              <span className="text-xs font-normal text-[var(--fg-muted)] ml-1">/mese</span>
            </div>
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-chrome)] px-3.5 py-2.5">
            <div className="text-[11px] font-medium text-[var(--fg-muted)]">ARR (Proiezione Annua)</div>
            <div className="text-lg font-semibold font-mono tabular-nums text-[var(--fg-primary)] mt-0.5">
              {formatCurrency(metrics.arr)}
              <span className="text-xs font-normal text-[var(--fg-muted)] ml-1">/anno</span>
            </div>
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-chrome)] px-3.5 py-2.5">
            <div className="text-[11px] font-medium text-[var(--fg-muted)]">Clienti Attivi</div>
            <div className="text-lg font-semibold font-mono tabular-nums text-[var(--fg-primary)] mt-0.5">
              {metrics.activeCount}
              <span className="text-xs font-normal text-[var(--fg-muted)] ml-1.5">
                su {metrics.totalCount}
              </span>
            </div>
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-chrome)] px-3.5 py-2.5">
            <div className="text-[11px] font-medium text-[var(--fg-muted)]">Rinnovi entro 30 gg</div>
            <div className="text-lg font-semibold font-mono tabular-nums text-[var(--state-warning)] mt-0.5">
              {metrics.expiringIn30DaysCount}
              <span className="text-xs font-normal text-[var(--fg-muted)] ml-1.5">in scadenza</span>
            </div>
          </div>
        </div>

        {/* Filter & Action Row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-52 sm:w-64">
              <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--fg-muted)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cerca cliente, dominio, piano..."
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] py-1.5 pl-8 pr-3 text-xs text-[var(--fg-primary)] placeholder-[var(--fg-muted)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-0.5 overflow-x-auto">
              {(['all', 'Attivo', 'In Rinnovo', 'In Sospeso', 'Cancellato'] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                    statusFilter === st
                      ? 'bg-[var(--bg-raised)] text-[var(--fg-primary)] font-semibold'
                      : 'text-[var(--fg-muted)] hover:text-[var(--fg-primary)]'
                  }`}
                >
                  {st === 'all' ? `Tutti (${subscriptions.length})` : st}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={openNewModal}
            className="flex items-center gap-1.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)] px-3.5 py-1.5 text-xs font-semibold transition-colors"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={2.25} />
            <span>Nuovo Abbonamento</span>
          </button>
        </div>
      </div>

      {/* Subscriptions List */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3">
        {subscriptions.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-subtle)] text-center p-6 text-xs text-[var(--fg-muted)]">
            <div className="rounded-full bg-[var(--bg-surface)] p-3 text-[var(--accent)] mb-3 border border-[var(--border-subtle)]">
              <CreditCard className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <h4 className="font-semibold text-sm text-[var(--fg-primary)] mb-1">
              Nessun abbonamento attivo registrato
            </h4>
            <p className="max-w-md text-[var(--fg-secondary)] text-[13px] mb-4">
              Dati sincronizzati con <span className="font-mono text-[var(--accent)]">subscriptions</span> su Supabase.
            </p>
            <button
              onClick={openNewModal}
              className="flex items-center gap-1.5 rounded-lg bg-[var(--accent)] text-[var(--accent-fg)] px-3.5 py-2 text-xs font-semibold hover:bg-[var(--accent-hover)] transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>Aggiungi Abbonamento</span>
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="h-44 flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-subtle)] text-center text-xs text-[var(--fg-muted)]">
            <p>Nessun abbonamento trovato con i filtri selezionati.</p>
          </div>
        ) : (
          filtered.map((sub) => {
            const isExpiringSoon = (() => {
              if (!sub.renewalDate || sub.status !== 'Attivo') return false;
              const diffDays = Math.ceil(
                (new Date(sub.renewalDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
              );
              return diffDays >= 0 && diffDays <= 30;
            })();

            const isOverdue = (() => {
              if (!sub.renewalDate || sub.status !== 'Attivo') return false;
              return new Date(sub.renewalDate).getTime() < new Date().getTime();
            })();

            return (
              <div
                key={sub.id}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 hover:border-[var(--border-strong)] transition-colors space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-medium border ${
                        sub.status === 'Attivo'
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                          : sub.status === 'In Rinnovo'
                          ? 'bg-[var(--accent)]/15 text-[var(--accent)] border-[var(--accent)]/30'
                          : sub.status === 'In Sospeso'
                          ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                          : 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                      }`}
                    >
                      {sub.status}
                    </span>

                    <h4 className="font-semibold text-sm text-[var(--fg-primary)]">
                      {sub.businessName || sub.clientName}
                    </h4>

                    {sub.businessName && sub.businessName !== sub.clientName && (
                      <span className="text-xs text-[var(--fg-muted)]">({sub.clientName})</span>
                    )}

                    {sub.domain && (
                      <a
                        href={`https://${sub.domain}`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1 rounded-md bg-[var(--bg-chrome)] px-2 py-0.5 border border-[var(--border-subtle)] text-xs font-mono text-[var(--accent)] hover:underline"
                      >
                        <Globe className="h-3 w-3" />
                        <span>{sub.domain}</span>
                        <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="rounded-md bg-[var(--bg-chrome)] px-2.5 py-0.5 border border-[var(--border-subtle)] text-xs text-[var(--fg-secondary)] font-medium">
                      {sub.plan}
                    </span>
                    <span className="text-sm font-semibold font-mono tabular-nums text-[var(--state-success)]">
                      {formatCurrency(sub.amount)}
                      <span className="text-xs font-normal text-[var(--fg-muted)] ml-0.5">
                        /{sub.billingCycle === 'annuale' ? 'anno' : 'mese'}
                      </span>
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--fg-secondary)]">
                  <button
                    type="button"
                    onClick={() => openEmailModal(sub)}
                    className="flex items-center gap-1.5 font-mono text-[var(--accent)] hover:underline"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    <span>{sub.email}</span>
                  </button>

                  {sub.phone && (
                    <span className="flex items-center gap-1.5 font-mono tabular-nums text-[var(--fg-muted)]">
                      <Phone className="h-3.5 w-3.5" />
                      <span>{sub.phone}</span>
                    </span>
                  )}

                  <span className="flex items-center gap-1.5 text-[var(--fg-muted)]">
                    <CreditCard className="h-3.5 w-3.5" />
                    <span>{sub.paymentMethod}</span>
                  </span>

                  <span className="flex items-center gap-1.5 font-mono tabular-nums text-[var(--fg-muted)]">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>Inizio: {formatDate(sub.startDate)}</span>
                  </span>

                  <span
                    className={`flex items-center gap-1.5 font-mono tabular-nums font-medium ${
                      isOverdue
                        ? 'text-rose-400'
                        : isExpiringSoon
                        ? 'text-amber-300'
                        : 'text-[var(--fg-secondary)]'
                    }`}
                  >
                    <Clock className="h-3.5 w-3.5" />
                    <span>Rinnovo: {formatDate(sub.renewalDate)}</span>
                    {isExpiringSoon && (
                      <button
                        type="button"
                        onClick={() => openEmailModal(sub, 'renewal_upcoming')}
                        className="ml-1 rounded-md border border-amber-500/30 bg-amber-500/15 px-2 py-0.5 text-[11px] font-sans font-medium text-amber-300 hover:bg-amber-500/25"
                      >
                        Avvisa rinnovo
                      </button>
                    )}
                    {isOverdue && (
                      <button
                        type="button"
                        onClick={() => openEmailModal(sub, 'payment_reminder')}
                        className="ml-1 rounded-md border border-rose-500/30 bg-rose-500/15 px-2 py-0.5 text-[11px] font-sans font-medium text-rose-300 hover:bg-rose-500/25"
                      >
                        Scaduto — Sollecita
                      </button>
                    )}
                  </span>

                  {sub.autoRenew && (
                    <span className="text-[11px] text-[var(--state-success)]">
                      Rinnovo automatico
                    </span>
                  )}
                </div>

                {sub.notes && (
                  <p className="text-[13px] text-[var(--fg-secondary)] leading-relaxed border-t border-[var(--border-subtle)]/50 pt-2.5">
                    {sub.notes}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-[var(--border-subtle)]">
                  <div className="flex items-center gap-2">
                    <label className="text-xs text-[var(--fg-muted)]">Stato:</label>
                    <select
                      value={sub.status}
                      onChange={(e) => onUpdateStatus(sub.id, e.target.value as SubscriptionStatus)}
                      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-2.5 py-1 text-xs text-[var(--fg-primary)] focus:border-[var(--accent)] focus:outline-none"
                    >
                      {SUBSCRIPTION_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openEmailModal(sub)}
                      className="flex items-center gap-1.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)] px-3 py-1.5 text-xs font-semibold transition-colors"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      <span>Invia Email</span>
                    </button>

                    <button
                      onClick={() => openEditModal(sub)}
                      className="flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-chrome)] hover:bg-[var(--bg-raised)] text-[var(--fg-secondary)] hover:text-[var(--fg-primary)] px-2.5 py-1.5 text-xs font-medium transition-colors"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                      <span>Modifica</span>
                    </button>

                    <button
                      onClick={() => {
                        if (
                          window.confirm(
                            `Eliminare definitivamente l'abbonamento di ${sub.businessName || sub.clientName}?`
                          )
                        ) {
                          onDeleteSubscription(sub.id);
                        }
                      }}
                      className="rounded p-1 text-gray-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                      title="Elimina abbonamento"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal Nuovo / Modifica Abbonamento */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm">
          <div className="w-full max-w-xl max-h-[92vh] flex flex-col rounded-xl border border-brand-border bg-[#0f1115] shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-brand-border p-3.5 bg-[#090a0c]">
              <div className="flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-emerald-400" />
                <h3 className="font-extrabold text-sm text-white">
                  {editingSub ? 'Modifica Abbonamento' : 'Nuovo Abbonamento Ricorrente'}
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 space-y-3.5 text-xs">
              {/* Client & Business */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">
                    Nome Referente / Cliente *
                  </label>
                  <input
                    type="text"
                    required
                    value={formClientName}
                    onChange={(e) => setFormClientName(e.target.value)}
                    placeholder="es. Mario Rossi"
                    className="w-full rounded border border-brand-border bg-[#181a20] p-2 text-white placeholder-gray-500 focus:border-brand-blue focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">
                    Nome Azienda / Attività
                  </label>
                  <input
                    type="text"
                    value={formBusinessName}
                    onChange={(e) => setFormBusinessName(e.target.value)}
                    placeholder="es. Ristorante Da Mario"
                    className="w-full rounded border border-brand-border bg-[#181a20] p-2 text-white placeholder-gray-500 focus:border-brand-blue focus:outline-none"
                  />
                </div>
              </div>

              {/* Contacts & Domain */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">Email *</label>
                  <input
                    type="email"
                    required
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    placeholder="info@azienda.it"
                    className="w-full rounded border border-brand-border bg-[#181a20] p-2 text-white placeholder-gray-500 focus:border-brand-blue focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">Telefono</label>
                  <input
                    type="tel"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="+39 333 1234567"
                    className="w-full rounded border border-brand-border bg-[#181a20] p-2 text-white placeholder-gray-500 focus:border-brand-blue focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">Dominio Web</label>
                  <input
                    type="text"
                    value={formDomain}
                    onChange={(e) => setFormDomain(e.target.value)}
                    placeholder="nomedominio.it"
                    className="w-full rounded border border-brand-border bg-[#181a20] p-2 text-white placeholder-gray-500 focus:border-brand-blue focus:outline-none"
                  />
                </div>
              </div>

              {/* Plan Presets */}
              <div>
                <label className="block text-gray-300 font-semibold mb-1">
                  Piano Selezionato (southdv.studio)
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {SUBSCRIPTION_PLANS_SUGGESTIONS.map((sug) => (
                    <button
                      key={sug}
                      type="button"
                      onClick={() => handlePlanSelect(sug)}
                      className={`rounded px-2 py-1 text-[11px] font-semibold transition-colors border ${
                        formPlan === sug
                          ? 'bg-brand-blue text-black border-brand-blue font-bold'
                          : 'bg-[#181a20] text-gray-300 border-brand-border hover:border-gray-500'
                      }`}
                    >
                      {sug}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={formPlan}
                  onChange={(e) => setFormPlan(e.target.value)}
                  placeholder="Nome piano personalizzato..."
                  className="w-full rounded border border-brand-border bg-[#181a20] p-2 text-white placeholder-gray-500 focus:border-brand-blue focus:outline-none"
                />
              </div>

              {/* Amount & Billing Cycle */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">Importo (€)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formAmount}
                    onChange={(e) => setFormAmount(parseFloat(e.target.value) || 0)}
                    className="w-full rounded border border-brand-border bg-[#181a20] p-2 text-white font-bold text-emerald-400 focus:border-brand-blue focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">Ciclo Fatturazione</label>
                  <select
                    value={formBillingCycle}
                    onChange={(e) => setFormBillingCycle(e.target.value as SubscriptionBillingCycle)}
                    className="w-full rounded border border-brand-border bg-[#181a20] p-2 text-white focus:border-brand-blue focus:outline-none"
                  >
                    <option value="mensile">Mensile</option>
                    <option value="annuale">Annuale</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">Metodo di Pagamento</label>
                  <select
                    value={formPaymentMethod}
                    onChange={(e) =>
                      setFormPaymentMethod(e.target.value as SubscriptionPaymentMethod)
                    }
                    className="w-full rounded border border-brand-border bg-[#181a20] p-2 text-white focus:border-brand-blue focus:outline-none"
                  >
                    {PAYMENT_METHODS.map((pm) => (
                      <option key={pm} value={pm}>
                        {pm}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Dates & Status */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">Data Inizio</label>
                  <input
                    type="date"
                    value={formStartDate}
                    onChange={(e) => setFormStartDate(e.target.value)}
                    className="w-full rounded border border-brand-border bg-[#181a20] p-2 text-white focus:border-brand-blue focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">Prossimo Rinnovo</label>
                  <input
                    type="date"
                    value={formRenewalDate}
                    onChange={(e) => setFormRenewalDate(e.target.value)}
                    className="w-full rounded border border-brand-border bg-[#181a20] p-2 text-white focus:border-brand-blue focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">Stato</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as SubscriptionStatus)}
                    className="w-full rounded border border-brand-border bg-[#181a20] p-2 text-white focus:border-brand-blue focus:outline-none"
                  >
                    {SUBSCRIPTION_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Auto Renew & Notes */}
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="autoRenew"
                  checked={formAutoRenew}
                  onChange={(e) => setFormAutoRenew(e.target.checked)}
                  className="rounded border-brand-border text-emerald-500 focus:ring-0"
                />
                <label htmlFor="autoRenew" className="text-gray-300 text-xs font-semibold cursor-pointer">
                  Rinnovo automatico attivo
                </label>
              </div>

              <div>
                <label className="block text-gray-300 font-semibold mb-1">Note Interne</label>
                <textarea
                  rows={2}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Dettagli contratto, credenziali o richieste speciali..."
                  className="w-full rounded border border-brand-border bg-[#181a20] p-2 text-white placeholder-gray-500 focus:border-brand-blue focus:outline-none"
                />
              </div>

              {/* Modal Buttons */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-brand-border">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded border border-brand-border bg-transparent px-3 py-1.5 text-xs text-gray-400 hover:text-white"
                >
                  Annulla
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-1.5 rounded bg-emerald-500 hover:bg-emerald-400 text-black px-4 py-1.5 text-xs font-bold transition-colors"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>{editingSub ? 'Salva Modifiche' : 'Crea Abbonamento'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Invia Email ad Abbonato */}
      {isEmailModalOpen && emailSub && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-2xl max-h-[92vh] flex flex-col rounded-xl border border-brand-border bg-[#0f1115] shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-brand-border p-3.5 bg-[#090a0c]">
              <div className="flex items-center gap-2">
                <div className="rounded-lg bg-blue-500/20 p-1.5 text-blue-400 border border-blue-500/30">
                  <Mail className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-white">
                    Invia Email ad Abbonato
                  </h3>
                  <p className="text-[11px] text-brand-muted">
                    {emailSub.businessName || emailSub.clientName} • {emailSub.plan} ({formatCurrency(emailSub.amount)}/{emailSub.billingCycle})
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsEmailModalOpen(false)}
                className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-gray-800 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-xs scrollbar-thin">
              {/* Template selector pills */}
              <div>
                <label className="block text-gray-300 font-semibold mb-1.5">
                  Scegli Template Comunicazione:
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {SUBSCRIPTION_EMAIL_TEMPLATES.map((tmpl) => (
                    <button
                      key={tmpl.id}
                      type="button"
                      onClick={() => handleSelectEmailTemplate(tmpl.id)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-all border ${
                        selectedEmailTemplate === tmpl.id
                          ? 'bg-blue-600 text-white border-blue-500 shadow-neo-blue font-bold'
                          : 'bg-[#181a20] text-gray-300 border-brand-border hover:border-gray-500 hover:text-white'
                      }`}
                    >
                      {tmpl.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Destination Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">
                    Destinatario (Email Cliente) *
                  </label>
                  <input
                    type="email"
                    required
                    value={emailTo}
                    onChange={(e) => setEmailTo(e.target.value)}
                    placeholder="email@cliente.it"
                    className="w-full rounded border border-brand-border bg-[#181a20] p-2 text-white placeholder-gray-500 focus:border-brand-blue focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">
                    Dominio Collegato
                  </label>
                  <input
                    type="text"
                    disabled
                    value={emailSub.domain || 'Nessun dominio registrato'}
                    className="w-full rounded border border-brand-border/60 bg-[#121417] p-2 text-gray-400 text-xs cursor-not-allowed"
                  />
                </div>
              </div>

              {/* Subject */}
              <div>
                <label className="block text-gray-300 font-semibold mb-1">
                  Oggetto Email *
                </label>
                <input
                  type="text"
                  required
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  placeholder="Oggetto dell'email..."
                  className="w-full rounded border border-brand-border bg-[#181a20] p-2 text-white placeholder-gray-500 focus:border-brand-blue focus:outline-none"
                />
              </div>

              {/* Message Body */}
              <div>
                <label className="block text-gray-300 font-semibold mb-1">
                  Testo del Messaggio *
                </label>
                <textarea
                  rows={9}
                  required
                  value={emailBody}
                  onChange={(e) => setEmailBody(e.target.value)}
                  className="w-full font-mono text-xs leading-relaxed rounded border border-brand-border bg-[#181a20] p-2.5 text-white placeholder-gray-500 focus:border-brand-blue focus:outline-none resize-y"
                />
              </div>

              {/* Status Banner */}
              {emailSendStatus.type && (
                <div
                  className={`rounded-lg p-3 text-xs flex items-center gap-2 border ${
                    emailSendStatus.type === 'success'
                      ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                      : 'bg-rose-500/15 border-rose-500/30 text-rose-300'
                  }`}
                >
                  {emailSendStatus.type === 'success' ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  ) : (
                    <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
                  )}
                  <span>{emailSendStatus.message}</span>
                </div>
              )}
            </div>

            {/* Footer Send Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-[#090a0c] border-t border-brand-border">
              <span className="text-[11px] text-brand-muted hidden sm:inline">
                Scegli la modalità di invio preferita:
              </span>

              <div className="flex items-center gap-2 ml-auto flex-wrap">
                {/* 1. Gmail Web */}
                <button
                  type="button"
                  onClick={handleOpenGmail}
                  className="flex items-center gap-1.5 rounded-lg border border-brand-border bg-[#181a20] hover:bg-gray-800 text-gray-200 px-3 py-1.5 text-xs font-semibold transition-colors"
                  title="Apri composizione in Gmail Web con tutti i campi pre-compilati"
                >
                  <ExternalLink className="h-3.5 w-3.5 text-red-400" />
                  <span>Apri in Gmail Web</span>
                </button>

                {/* 2. Client Predefinito */}
                <button
                  type="button"
                  onClick={handleOpenMailto}
                  className="flex items-center gap-1.5 rounded-lg border border-brand-border bg-[#181a20] hover:bg-gray-800 text-gray-200 px-3 py-1.5 text-xs font-semibold transition-colors"
                  title="Apri nel programma di posta predefinito (Outlook, Apple Mail, etc.)"
                >
                  <Mail className="h-3.5 w-3.5 text-gray-400" />
                  <span>Client Predefinito</span>
                </button>

                {/* 3. Invia con SMTP */}
                <button
                  type="button"
                  disabled={isSendingEmail}
                  onClick={handleSendDirectSmtp}
                  className="flex items-center gap-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-black px-4 py-1.5 text-xs font-bold shadow-neo-green transition-all"
                  title="Invia direttamente con il server SMTP southdvstudio"
                >
                  {isSendingEmail ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Invio in corso...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-3.5 w-3.5" />
                      <span>Invia Direttamente (SMTP)</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
