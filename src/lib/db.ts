import { getSupabase } from './supabase';
import { CompanyLead } from '../types/crm';
import { INITIAL_LEADS } from '../data/initialLeads';

export function leadToDbRow(lead: CompanyLead) {
  return {
    id: lead.id,
    name: lead.name,
    category: lead.category,
    address: lead.address || '',
    zone: lead.zone || '',
    phone: lead.phone || '',
    mobile: lead.mobile || '',
    email: lead.email || '',
    instagram: lead.instagram || '',
    facebook: lead.facebook || '',
    current_online_presence: lead.currentOnlinePresence || '',
    presence_type: lead.presenceType || 'Social Only',
    pain_point: lead.painPoint || '',
    hook: lead.hook || '',
    status: lead.status || 'da_contattare',
    priority: lead.priority || 'Media',
    suggested_plan: lead.suggestedPlan || 'Vetrina Ready',
    estimated_value: lead.estimatedValue || 0,
    draft_url: lead.draftUrl || null,
    notes: lead.notes || '',
    history: lead.history || [],
    last_contact_date: lead.lastContactDate || null,
    updated_at: new Date().toISOString(),
  };
}

export function dbRowToLead(row: any): CompanyLead {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    address: row.address || '',
    zone: row.zone || '',
    phone: row.phone || '',
    mobile: row.mobile || '',
    email: row.email || '',
    instagram: row.instagram || '',
    facebook: row.facebook || '',
    currentOnlinePresence: row.current_online_presence || '',
    presenceType: row.presence_type || 'Social Only',
    painPoint: row.pain_point || '',
    hook: row.hook || '',
    status: row.status || 'da_contattare',
    priority: row.priority || 'Media',
    suggestedPlan: row.suggested_plan || 'Vetrina Ready',
    estimatedValue: Number(row.estimated_value) || 0,
    draftUrl: row.draft_url || undefined,
    notes: row.notes || '',
    history: Array.isArray(row.history) ? row.history : [],
    lastContactDate: row.last_contact_date || undefined,
    createdAt: row.created_at || new Date().toISOString(),
    updatedAt: row.updated_at || new Date().toISOString(),
  };
}

export async function fetchLeadsFromSupabase(): Promise<{ leads: CompanyLead[] | null; error: any }> {
  const supabase = getSupabase();
  if (!supabase) return { leads: null, error: 'Supabase client not configured' };

  try {
    const { data, error } = await supabase
      .from('crm_leads')
      .select('*')
      .order('created_at', { ascending: true });

    if (error) {
      return { leads: null, error };
    }

    if (!data || data.length === 0) {
      return { leads: [], error: null };
    }

    return {
      leads: data.map(dbRowToLead),
      error: null,
    };
  } catch (err) {
    return { leads: null, error: err };
  }
}

export async function upsertLeadToSupabase(lead: CompanyLead): Promise<boolean> {
  const supabase = getSupabase();
  if (!supabase) return false;

  try {
    const row = leadToDbRow(lead);
    const { error } = await supabase.from('crm_leads').upsert(row);
    if (error) {
      console.warn('Error saving lead to Supabase:', error);
      return false;
    }
    return true;
  } catch (err) {
    console.warn('Error saving lead to Supabase:', err);
    return false;
  }
}

export async function deleteLeadFromSupabase(leadId: string): Promise<boolean> {
  const supabase = getSupabase();
  if (!supabase) return false;

  try {
    const { error } = await supabase.from('crm_leads').delete().eq('id', leadId);
    if (error) return false;
    return true;
  } catch (err) {
    return false;
  }
}

export async function clearAllLeadsFromSupabase(): Promise<boolean> {
  const supabase = getSupabase();
  if (!supabase) return false;

  try {
    const { error } = await supabase.from('crm_leads').delete().neq('id', '___non_existent___');
    if (error) return false;
    return true;
  } catch (err) {
    return false;
  }
}

export async function seedInitialLeadsToSupabase(): Promise<boolean> {
  const supabase = getSupabase();
  if (!supabase) return false;

  try {
    const rows = INITIAL_LEADS.map(leadToDbRow);
    const { error } = await supabase.from('crm_leads').upsert(rows);
    if (error) return false;
    return true;
  } catch (err) {
    return false;
  }
}
