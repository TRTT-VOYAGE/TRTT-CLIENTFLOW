-- T-3: Harden ClientFlow tenant authorization and relationship integrity.
-- Apply only after reviewing existing data. The composite foreign keys intentionally
-- fail if cross-workspace lead relationships already exist; repair those rows first.
BEGIN;

CREATE OR REPLACE FUNCTION public.is_cf_workspace_owner(ws_id uuid)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = pg_catalog, public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.cf_workspaces AS w
    WHERE w.id = ws_id
      AND w.owner_id = auth.uid()
  );
$$;

CREATE OR REPLACE FUNCTION public.is_cf_member(ws_id uuid)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = pg_catalog, public
AS $$
  SELECT auth.uid() IS NOT NULL
    AND (
      public.is_cf_workspace_owner(ws_id)
      OR EXISTS (
        SELECT 1
        FROM public.cf_members AS m
        WHERE m.workspace_id = ws_id
          AND m.user_id = auth.uid()
      )
    );
$$;

CREATE OR REPLACE FUNCTION public.is_cf_member_user(ws_id uuid, target_user_id uuid)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = pg_catalog, public
AS $$
  SELECT target_user_id IS NOT NULL
    AND (
      EXISTS (
        SELECT 1
        FROM public.cf_workspaces AS w
        WHERE w.id = ws_id
          AND w.owner_id = target_user_id
      )
      OR EXISTS (
        SELECT 1
        FROM public.cf_members AS m
        WHERE m.workspace_id = ws_id
          AND m.user_id = target_user_id
      )
    );
$$;

CREATE OR REPLACE FUNCTION public.can_cf_edit(ws_id uuid)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = pg_catalog, public
AS $$
  SELECT auth.uid() IS NOT NULL
    AND (
      public.is_cf_workspace_owner(ws_id)
      OR EXISTS (
        SELECT 1
        FROM public.cf_members AS m
        WHERE m.workspace_id = ws_id
          AND m.user_id = auth.uid()
          AND m.role IN ('Owner', 'Admin', 'Sales_Agent')
      )
    );
$$;

CREATE OR REPLACE FUNCTION public.can_cf_manage(ws_id uuid)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = pg_catalog, public
AS $$
  SELECT auth.uid() IS NOT NULL
    AND (
      public.is_cf_workspace_owner(ws_id)
      OR EXISTS (
        SELECT 1
        FROM public.cf_members AS m
        WHERE m.workspace_id = ws_id
          AND m.user_id = auth.uid()
          AND m.role IN ('Owner', 'Admin')
      )
    );
$$;

REVOKE ALL ON FUNCTION public.is_cf_workspace_owner(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.is_cf_member(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.is_cf_member_user(uuid, uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.can_cf_edit(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.can_cf_manage(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_cf_workspace_owner(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_cf_member(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_cf_member_user(uuid, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.can_cf_edit(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.can_cf_manage(uuid) TO authenticated;

-- Every newly created workspace receives its owner membership in the same transaction.
CREATE OR REPLACE FUNCTION public.cf_bootstrap_workspace_owner()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
BEGIN
  INSERT INTO public.cf_members (workspace_id, user_id, role)
  VALUES (NEW.id, NEW.owner_id, 'Owner')
  ON CONFLICT (workspace_id, user_id)
  DO UPDATE SET role = EXCLUDED.role;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.cf_bootstrap_workspace_owner() FROM PUBLIC;

DROP TRIGGER IF EXISTS cf_workspace_owner_bootstrap ON public.cf_workspaces;
CREATE TRIGGER cf_workspace_owner_bootstrap
AFTER INSERT ON public.cf_workspaces
FOR EACH ROW
EXECUTE FUNCTION public.cf_bootstrap_workspace_owner();

-- Repair the membership bootstrap for workspaces created before this migration.
INSERT INTO public.cf_members (workspace_id, user_id, role)
SELECT w.id, w.owner_id, 'Owner'
FROM public.cf_workspaces AS w
ON CONFLICT (workspace_id, user_id)
DO UPDATE SET role = EXCLUDED.role;

-- A lead is uniquely addressable within its workspace for composite relationship FKs.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'cf_leads_workspace_id_id_key'
      AND conrelid = 'public.cf_leads'::regclass
  ) THEN
    ALTER TABLE public.cf_leads
      ADD CONSTRAINT cf_leads_workspace_id_id_key UNIQUE (workspace_id, id);
  END IF;
END;
$$;

-- Prevent an interaction or task from linking to a lead in another workspace.
ALTER TABLE public.cf_interactions
  DROP CONSTRAINT IF EXISTS cf_interactions_lead_id_fkey;
ALTER TABLE public.cf_interactions
  DROP CONSTRAINT IF EXISTS cf_interactions_workspace_lead_fkey;
ALTER TABLE public.cf_interactions
  ADD CONSTRAINT cf_interactions_workspace_lead_fkey
  FOREIGN KEY (workspace_id, lead_id)
  REFERENCES public.cf_leads (workspace_id, id)
  ON DELETE CASCADE;

ALTER TABLE public.cf_tasks
  DROP CONSTRAINT IF EXISTS cf_tasks_lead_id_fkey;
ALTER TABLE public.cf_tasks
  DROP CONSTRAINT IF EXISTS cf_tasks_workspace_lead_fkey;
ALTER TABLE public.cf_tasks
  ADD CONSTRAINT cf_tasks_workspace_lead_fkey
  FOREIGN KEY (workspace_id, lead_id)
  REFERENCES public.cf_leads (workspace_id, id)
  ON DELETE RESTRICT;

-- Authenticated inserts receive an actor ID from the trusted database session.
ALTER TABLE public.cf_leads
  ALTER COLUMN created_by SET DEFAULT auth.uid();
ALTER TABLE public.cf_interactions
  ALTER COLUMN logged_by SET DEFAULT auth.uid();
ALTER TABLE public.cf_audit_logs
  ALTER COLUMN actor_id SET DEFAULT auth.uid();

-- Replace the incomplete policies from the initial schema.
DROP POLICY IF EXISTS "Owners and members can view workspace" ON public.cf_workspaces;
DROP POLICY IF EXISTS "Authenticated users can create workspace" ON public.cf_workspaces;
DROP POLICY IF EXISTS "Members can read workspace leads" ON public.cf_leads;
DROP POLICY IF EXISTS "Members can insert workspace leads" ON public.cf_leads;
DROP POLICY IF EXISTS "Members can update workspace leads" ON public.cf_leads;
DROP POLICY IF EXISTS "Members can manage interactions" ON public.cf_interactions;
DROP POLICY IF EXISTS "Members can manage tasks" ON public.cf_tasks;
DROP POLICY IF EXISTS "Members can read audit logs" ON public.cf_audit_logs;
DROP POLICY IF EXISTS "Members can append audit logs" ON public.cf_audit_logs;

DROP POLICY IF EXISTS cf_workspaces_select_member ON public.cf_workspaces;
DROP POLICY IF EXISTS cf_workspaces_insert_owner ON public.cf_workspaces;
DROP POLICY IF EXISTS cf_workspaces_update_owner ON public.cf_workspaces;
DROP POLICY IF EXISTS cf_workspaces_delete_owner ON public.cf_workspaces;
DROP POLICY IF EXISTS cf_members_select_member ON public.cf_members;
DROP POLICY IF EXISTS cf_members_insert_owner ON public.cf_members;
DROP POLICY IF EXISTS cf_members_update_owner ON public.cf_members;
DROP POLICY IF EXISTS cf_members_delete_owner ON public.cf_members;
DROP POLICY IF EXISTS cf_leads_select_member ON public.cf_leads;
DROP POLICY IF EXISTS cf_leads_insert_member ON public.cf_leads;
DROP POLICY IF EXISTS cf_leads_update_member ON public.cf_leads;
DROP POLICY IF EXISTS cf_leads_delete_member ON public.cf_leads;
DROP POLICY IF EXISTS cf_interactions_select_member ON public.cf_interactions;
DROP POLICY IF EXISTS cf_interactions_insert_member ON public.cf_interactions;
DROP POLICY IF EXISTS cf_tasks_select_member ON public.cf_tasks;
DROP POLICY IF EXISTS cf_tasks_insert_member ON public.cf_tasks;
DROP POLICY IF EXISTS cf_tasks_update_member ON public.cf_tasks;
DROP POLICY IF EXISTS cf_tasks_delete_member ON public.cf_tasks;
DROP POLICY IF EXISTS cf_audit_logs_select_member ON public.cf_audit_logs;
DROP POLICY IF EXISTS cf_audit_logs_insert_member ON public.cf_audit_logs;

CREATE POLICY cf_workspaces_select_member
  ON public.cf_workspaces FOR SELECT
  USING (public.is_cf_member(id));

CREATE POLICY cf_workspaces_insert_owner
  ON public.cf_workspaces FOR INSERT
  WITH CHECK (owner_id = auth.uid());

CREATE POLICY cf_workspaces_update_owner
  ON public.cf_workspaces FOR UPDATE
  USING (owner_id = auth.uid())
  WITH CHECK (owner_id = auth.uid());

CREATE POLICY cf_workspaces_delete_owner
  ON public.cf_workspaces FOR DELETE
  USING (owner_id = auth.uid());

CREATE POLICY cf_members_select_member
  ON public.cf_members FOR SELECT
  USING (public.is_cf_member(workspace_id));

-- Only the workspace owner may grant non-owner roles. Owner membership is trigger-managed.
CREATE POLICY cf_members_insert_owner
  ON public.cf_members FOR INSERT
  WITH CHECK (
    public.is_cf_workspace_owner(workspace_id)
    AND role IN ('Admin', 'Sales_Agent', 'Viewer')
  );

CREATE POLICY cf_members_update_owner
  ON public.cf_members FOR UPDATE
  USING (
    public.is_cf_workspace_owner(workspace_id)
    AND role <> 'Owner'
  )
  WITH CHECK (
    public.is_cf_workspace_owner(workspace_id)
    AND role IN ('Admin', 'Sales_Agent', 'Viewer')
  );

CREATE POLICY cf_members_delete_owner
  ON public.cf_members FOR DELETE
  USING (
    public.is_cf_workspace_owner(workspace_id)
    AND role <> 'Owner'
  );

CREATE POLICY cf_leads_select_member
  ON public.cf_leads FOR SELECT
  USING (public.is_cf_member(workspace_id));

CREATE POLICY cf_leads_insert_member
  ON public.cf_leads FOR INSERT
  WITH CHECK (
    public.can_cf_edit(workspace_id)
    AND created_by = auth.uid()
    AND (assigned_to IS NULL OR public.is_cf_member_user(workspace_id, assigned_to))
  );

CREATE POLICY cf_leads_update_member
  ON public.cf_leads FOR UPDATE
  USING (public.can_cf_edit(workspace_id))
  WITH CHECK (
    public.can_cf_edit(workspace_id)
    AND (assigned_to IS NULL OR public.is_cf_member_user(workspace_id, assigned_to))
  );

CREATE POLICY cf_leads_delete_member
  ON public.cf_leads FOR DELETE
  USING (public.can_cf_manage(workspace_id));

CREATE POLICY cf_interactions_select_member
  ON public.cf_interactions FOR SELECT
  USING (public.is_cf_member(workspace_id));

-- Relationship history is append-only for authenticated workspace members.
CREATE POLICY cf_interactions_insert_member
  ON public.cf_interactions FOR INSERT
  WITH CHECK (
    public.can_cf_edit(workspace_id)
    AND logged_by = auth.uid()
  );

CREATE POLICY cf_tasks_select_member
  ON public.cf_tasks FOR SELECT
  USING (public.is_cf_member(workspace_id));

CREATE POLICY cf_tasks_insert_member
  ON public.cf_tasks FOR INSERT
  WITH CHECK (
    public.can_cf_edit(workspace_id)
    AND (assigned_to IS NULL OR public.is_cf_member_user(workspace_id, assigned_to))
  );

CREATE POLICY cf_tasks_update_member
  ON public.cf_tasks FOR UPDATE
  USING (public.can_cf_edit(workspace_id))
  WITH CHECK (
    public.can_cf_edit(workspace_id)
    AND (assigned_to IS NULL OR public.is_cf_member_user(workspace_id, assigned_to))
  );

CREATE POLICY cf_tasks_delete_member
  ON public.cf_tasks FOR DELETE
  USING (public.can_cf_manage(workspace_id));

CREATE POLICY cf_audit_logs_select_member
  ON public.cf_audit_logs FOR SELECT
  USING (public.is_cf_member(workspace_id));

-- Audit events can be appended by their authenticated actor, never updated/deleted by RLS.
CREATE POLICY cf_audit_logs_insert_member
  ON public.cf_audit_logs FOR INSERT
  WITH CHECK (
    public.can_cf_edit(workspace_id)
    AND actor_id = auth.uid()
  );

COMMIT;
