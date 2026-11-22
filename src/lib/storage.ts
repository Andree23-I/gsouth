import { CompanyLead } from '../types/crm';
import { INITIAL_LEADS } from '../data/initialLeads';

const STORAGE_KEY = 'southdv_crm_leads_v1';
const DAILY_TARGET_KEY = 'southdv_crm_daily_target_v1';

export function loadLeadsFromStorage(): CompanyLead[] {
  if (typeof window === 'undefined') {
    return INITIAL_LEADS;
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      saveLeadsToStorage(INITIAL_LEADS);
      return INITIAL_LEADS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
    return INITIAL_LEADS;
  } catch (err) {
    console.error('Error loading leads from localStorage:', err);
    return INITIAL_LEADS;
  }
}

export function saveLeadsToStorage(leads: CompanyLead[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(leads));
  } catch (err) {
    console.error('Error saving leads to localStorage:', err);
  }
}

export function clearAllLeads(): CompanyLead[] {
  saveLeadsToStorage([]);
  return [];
}

export function resetToInitialLeads(): CompanyLead[] {
  saveLeadsToStorage(INITIAL_LEADS);
  return INITIAL_LEADS;
}

export function exportLeadsToJSON(leads: CompanyLead[]): void {
  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(leads, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', dataStr);
  downloadAnchor.setAttribute('download', `southdv-leads-export-${new Date().toISOString().slice(0, 10)}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

export function exportLeadsToCSV(leads: CompanyLead[]): void {
  const headers = [
    'ID',
    'Nome Attività',
    'Categoria',
    'Indirizzo',
    'Zona',
    'Telefono',
    'Cellulare/WhatsApp',
    'Email',
    'Stato',
    'Priorità',
    'Presenza Online Attuale',
    'Leva di Vendita / Hook',
    'Piano Consigliato',
    'Valore Stimato (€)',
    'Data Ultimo Contatto',
    'Note',
  ];

  const rows = leads.map((l) => [
    `"${l.id}"`,
    `"${l.name.replace(/"/g, '""')}"`,
    `"${l.category}"`,
    `"${l.address.replace(/"/g, '""')}"`,
    `"${l.zone.replace(/"/g, '""')}"`,
    `"${l.phone || ''}"`,
    `"${l.mobile || ''}"`,
    `"${l.email || ''}"`,
    `"${l.status}"`,
    `"${l.priority}"`,
    `"${l.presenceType} (${l.currentOnlinePresence.replace(/"/g, '""')})"`,
    `"${l.hook.replace(/"/g, '""')}"`,
    `"${l.suggestedPlan}"`,
    `"${l.estimatedValue}"`,
    `"${l.lastContactDate || ''}"`,
    `"${l.notes.replace(/"/g, '""')}"`,
  ]);

  const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(';'), ...rows.map((r) => r.join(';'))].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `southdv-leads-salerno-${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  link.remove();
}

export function getDailyOutboundCount(): { count: number; date: string } {
  if (typeof window === 'undefined') return { count: 0, date: '' };
  try {
    const today = new Date().toISOString().slice(0, 10);
    const raw = localStorage.getItem(DAILY_TARGET_KEY);
    if (!raw) return { count: 0, date: today };
    const parsed = JSON.parse(raw);
    if (parsed.date === today) {
      return parsed;
    }
    return { count: 0, date: today };
  } catch {
    return { count: 0, date: new Date().toISOString().slice(0, 10) };
  }
}

export function incrementDailyOutboundCount(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const today = new Date().toISOString().slice(0, 10);
    const current = getDailyOutboundCount();
    const newCount = current.date === today ? current.count + 1 : 1;
    localStorage.setItem(DAILY_TARGET_KEY, JSON.stringify({ count: newCount, date: today }));
    return newCount;
  } catch {
    return 0;
  }
}

export function resetDailyOutboundCount(): void {
  if (typeof window === 'undefined') return;
  const today = new Date().toISOString().slice(0, 10);
  localStorage.setItem(DAILY_TARGET_KEY, JSON.stringify({ count: 0, date: today }));
}
