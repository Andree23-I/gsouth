-- =========================================================================
-- SOUTHDV.CRM - SUPABASE DATABASE SCHEMA
-- Esegui questo script nel SQL Editor di Supabase (https://app.supabase.com)
-- =========================================================================

CREATE TABLE IF NOT EXISTS public.crm_leads (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  address TEXT,
  zone TEXT,
  phone TEXT,
  mobile TEXT,
  email TEXT,
  instagram TEXT,
  facebook TEXT,
  current_online_presence TEXT,
  presence_type TEXT DEFAULT 'Social Only',
  pain_point TEXT,
  hook TEXT,
  status TEXT DEFAULT 'da_contattare',
  priority TEXT DEFAULT 'Media',
  suggested_plan TEXT DEFAULT 'Vetrina Ready',
  estimated_value NUMERIC DEFAULT 0,
  draft_url TEXT,
  notes TEXT,
  history JSONB DEFAULT '[]'::jsonb,
  last_contact_date TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Abilita Row Level Security (RLS) e policy pubbliche in lettura/scrittura con anon key
ALTER TABLE public.crm_leads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public all crm_leads" ON public.crm_leads
  FOR ALL USING (true) WITH CHECK (true);
