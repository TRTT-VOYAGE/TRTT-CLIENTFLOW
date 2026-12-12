-- ============================================================================
-- TRTT CLIENTFLOW — DIAMOND EDITION (T-46–50 Production Schema)
-- Independent CRM Database (PostgreSQL / Supabase)
-- Includes: Workspaces (Tenants), Leads/Customers, Notes, Tasks, Audit Trail
-- ============================================================================

-- 1. Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Workspaces (Multi-tenant isolation for SME & Enterprise clients)
CREATE TABLE IF NOT EXISTS public.cf_workspaces (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  default_currency TEXT NOT NULL DEFAULT 'BDT' CHECK (default_currency IN ('BDT', 'EUR', 'USD')),
  default_lang TEXT NOT NULL DEFAULT 'bn' CHECK (default_lang IN ('bn', 'en', 'it')),
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Workspace Members & Roles (Owner, Admin, Sales_Agent, Viewer)
CREATE TABLE IF NOT EXISTS public.cf_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  workspace_id UUID NOT NULL REFERENCES public.cf_workspaces(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'Sales_Agent' CHECK (role IN ('Owner', 'Admin', 'Sales_Agent', 'Viewer')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (workspace_id, user_id)
);

-- 4. Customer 360 & Leads
CREATE TABLE IF NOT EXISTS public.cf_leads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  workspace_id UUID NOT NULL REFERENCES public.cf_workspaces(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  company TEXT DEFAULT 'Independent',
  phone TEXT,
  email TEXT,
  segment TEXT NOT NULL DEFAULT 'SME',
  deal_value_bdt NUMERIC(14, 2) NOT NULL DEFAULT 0,
  stage TEXT NOT NULL DEFAULT 'New' CHECK (stage IN ('New', 'Qualified', 'Proposal', 'Won', 'Lost')),
  next_followup TEXT,
  assigned_to UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Customer 360 Interaction History & Notes
CREATE TABLE IF NOT EXISTS public.cf_interactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  workspace_id UUID NOT NULL REFERENCES public.cf_workspaces(id) ON DELETE CASCADE,
  lead_id UUID NOT NULL REFERENCES public.cf_leads(id) ON DELETE CASCADE,
  channel TEXT NOT NULL DEFAULT 'Note' CHECK (channel IN ('Call', 'WhatsApp', 'Email', 'Meeting', 'Note')),
  summary TEXT NOT NULL,
  logged_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Follow-up Tasks
CREATE TABLE IF NOT EXISTS public.cf_tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  workspace_id UUID NOT NULL REFERENCES public.cf_workspaces(id) ON DELETE CASCADE,
  lead_id UUID REFERENCES public.cf_leads(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  due_date DATE,
  is_done BOOLEAN NOT NULL DEFAULT FALSE,
  assigned_to UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Immutable Audit Trail (T-46–50 Security & Compliance)
CREATE TABLE IF NOT EXISTS public.cf_audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  workspace_id UUID NOT NULL REFERENCES public.cf_workspaces(id) ON DELETE CASCADE,
  actor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  meta JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- ROW-LEVEL SECURITY (RLS) — Strict Tenant Isolation
-- ============================================================================
ALTER TABLE public.cf_workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cf_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cf_leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cf_interactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cf_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cf_audit_logs ENABLE ROW LEVEL SECURITY;

-- Helper function: verify user belongs to workspace
CREATE OR REPLACE FUNCTION public.is_cf_member(ws_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.cf_members
    WHERE workspace_id = ws_id AND user_id = auth.uid()
  );
$$;

-- Workspace policies
CREATE POLICY "Owners and members can view workspace"
  ON public.cf_workspaces FOR SELECT
  USING (owner_id = auth.uid() OR public.is_cf_member(id));

CREATE POLICY "Authenticated users can create workspace"
  ON public.cf_workspaces FOR INSERT
  WITH CHECK (owner_id = auth.uid());

-- Leads policies
CREATE POLICY "Members can read workspace leads"
  ON public.cf_leads FOR SELECT
  USING (public.is_cf_member(workspace_id));

CREATE POLICY "Members can insert workspace leads"
  ON public.cf_leads FOR INSERT
  WITH CHECK (public.is_cf_member(workspace_id));

CREATE POLICY "Members can update workspace leads"
  ON public.cf_leads FOR UPDATE
  USING (public.is_cf_member(workspace_id));

-- Interactions policies
CREATE POLICY "Members can manage interactions"
  ON public.cf_interactions FOR ALL
  USING (public.is_cf_member(workspace_id));

-- Tasks policies
CREATE POLICY "Members can manage tasks"
  ON public.cf_tasks FOR ALL
  USING (public.is_cf_member(workspace_id));

-- Audit logs (Insert & Read only — no update/delete allowed)
CREATE POLICY "Members can read audit logs"
  ON public.cf_audit_logs FOR SELECT
  USING (public.is_cf_member(workspace_id));

CREATE POLICY "Members can append audit logs"
  ON public.cf_audit_logs FOR INSERT
  WITH CHECK (public.is_cf_member(workspace_id));
