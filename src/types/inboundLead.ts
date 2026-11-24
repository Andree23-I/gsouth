export type InboundStatus =
  | 'Nuovo'
  | 'In Lavorazione'
  | 'Bozza Pronta'
  | 'Completato'
  | 'Bozza Inviata'
  | 'Approvato'
  | 'Archiviato';

export interface InboundDraftRequest {
  id: string;
  name: string;
  business: string;
  email: string;
  phone: string | null;
  plan: string;
  date: string;
  status: InboundStatus;
  notes: string;
  created_at: string;
}
