export type LeadStatus =
  | 'da_contattare'
  | 'contattato'
  | 'interessato'
  | 'bozza_inviata'
  | 'chiuso'
  | 'rifiutato';

export type LeadCategory =
  | 'Ristorazione & Food'
  | 'Fotografi & Wedding'
  | 'Barber & Beauty'
  | 'Salute & Fisioterapia'
  | 'Fitness & CrossFit'
  | 'Studi Professionali'
  | 'Altro';

export type OnlinePresenceType =
  | 'Social Only'
  | 'No Site Found'
  | 'Third-party'
  | 'Sito Obsoleto / Lento';

export type PriorityLevel = 'Alta' | 'Media' | 'Bassa';

export type ContactChannel =
  | 'WhatsApp'
  | 'Telefono'
  | 'Email'
  | 'Instagram DM'
  | 'Di Persona / Volantino';

export interface ActivityLogItem {
  id: string;
  date: string;
  channel: ContactChannel;
  action: string;
  note: string;
  result?: string;
}

export interface CompanyLead {
  id: string;
  name: string;
  category: LeadCategory;
  address: string;
  zone: string;
  phone: string;
  mobile: string;
  email: string;
  instagram?: string;
  facebook?: string;
  currentOnlinePresence: string;
  presenceType: OnlinePresenceType;
  painPoint: string;
  hook: string;
  status: LeadStatus;
  priority: PriorityLevel;
  suggestedPlan: string;
  estimatedValue: number;
  draftUrl?: string;
  notes: string;
  history: ActivityLogItem[];
  lastContactDate?: string;
  nextFollowUpDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OutreachTemplate {
  id: string;
  title: string;
  category: LeadCategory | 'Generale';
  channel: ContactChannel;
  subject?: string;
  content: string;
}
