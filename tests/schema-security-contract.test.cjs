const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const sql = fs.readFileSync(
  "supabase/migrations/20261214_t3_tenant_isolation_hardening.sql",
  "utf8"
);

function functionDefinition(name) {
  const match = sql.match(new RegExp(
    "CREATE OR REPLACE FUNCTION public\\." + name +
    "\\([\\s\\S]*?\\n\\$\\$;"
  ));
  assert.ok(match, `missing function definition: ${name}`);
  return match[0];
}

test("migration is transaction-wrapped and dollar-quoted SQL bodies are balanced", () => {
  assert.match(sql, /^\s*(?:--[^\n]*\n)*BEGIN;/);
  assert.match(sql, /COMMIT;\s*$/);
  assert.equal((sql.match(/\$\$/g) || []).length % 2, 0);
  assert.doesNotMatch(sql, /^AS \$$|^\$;$/m);
});

test("every security-definer helper fixes its search path", () => {
  for (const name of [
    "is_cf_workspace_owner",
    "is_cf_member",
    "is_cf_member_user",
    "can_cf_edit",
    "can_cf_manage",
    "cf_bootstrap_workspace_owner"
  ]) {
    const definition = functionDefinition(name);
    assert.match(definition, /SECURITY DEFINER/);
    assert.match(definition, /SET search_path = pg_catalog, public/);
  }
});

test("workspace creation bootstraps the owner membership and repairs existing owners", () => {
  assert.match(sql, /CREATE TRIGGER cf_workspace_owner_bootstrap[\s\S]*?EXECUTE FUNCTION public\.cf_bootstrap_workspace_owner\(\)/);
  assert.match(sql, /INSERT INTO public\.cf_members \(workspace_id, user_id, role\)[\s\S]*?SELECT w\.id, w\.owner_id, 'Owner'/);
});

test("members cannot self-assign Owner and membership changes are owner-controlled", () => {
  assert.match(sql, /CREATE POLICY cf_members_insert_owner[\s\S]*?role IN \('Admin', 'Sales_Agent', 'Viewer'\)/);
  assert.match(sql, /CREATE POLICY cf_members_update_owner[\s\S]*?public\.is_cf_workspace_owner\(workspace_id\)[\s\S]*?role <> 'Owner'[\s\S]*?WITH CHECK/);
  assert.match(sql, /CREATE POLICY cf_members_delete_owner[\s\S]*?role <> 'Owner'/);
});

test("lead updates enforce the new row tenant and assignee membership", () => {
  const start = sql.indexOf("CREATE POLICY cf_leads_update_member");
  const end = sql.indexOf("CREATE POLICY cf_leads_delete_member", start);
  const policy = sql.slice(start, end);
  assert.match(policy, /USING \(public\.can_cf_edit\(workspace_id\)\)/);
  assert.match(policy, /WITH CHECK \([\s\S]*public\.can_cf_edit\(workspace_id\)/);
  assert.match(policy, /public\.is_cf_member_user\(workspace_id, assigned_to\)/);
});

test("interaction and task lead references are workspace-scoped composite foreign keys", () => {
  assert.match(sql, /FOREIGN KEY \(workspace_id, lead_id\)[\s\S]*?REFERENCES public\.cf_leads \(workspace_id, id\)[\s\S]*?ON DELETE CASCADE/);
  assert.match(sql, /CONSTRAINT cf_tasks_workspace_lead_fkey[\s\S]*?FOREIGN KEY \(workspace_id, lead_id\)[\s\S]*?ON DELETE RESTRICT/);
});

test("viewer role is read-only and destructive CRM changes require manager role", () => {
  assert.match(sql, /role IN \('Owner', 'Admin', 'Sales_Agent'\)/);
  assert.match(sql, /role IN \('Owner', 'Admin'\)/);
  assert.match(sql, /CREATE POLICY cf_leads_delete_member[\s\S]*?public\.can_cf_manage\(workspace_id\)/);
  assert.match(sql, /CREATE POLICY cf_tasks_delete_member[\s\S]*?public\.can_cf_manage\(workspace_id\)/);
});

test("interaction history and audit logs have no authenticated update/delete policy", () => {
  assert.doesNotMatch(sql, /CREATE POLICY [^;]+ ON public\.cf_interactions FOR (?:UPDATE|DELETE|ALL)/i);
  assert.doesNotMatch(sql, /CREATE POLICY [^;]+ ON public\.cf_audit_logs FOR (?:UPDATE|DELETE|ALL)/i);
  assert.match(sql, /CREATE POLICY cf_interactions_insert_member[\s\S]*?logged_by = auth\.uid\(\)/);
  assert.doesNotMatch(sql, /CREATE POLICY [^;]+ ON public\.cf_audit_logs FOR INSERT/i);
  assert.match(sql, /REVOKE INSERT, UPDATE, DELETE ON public\.cf_audit_logs FROM PUBLIC, anon, authenticated/);
});

test("assignee membership lookup is scoped to the caller workspace", () => {
  const definition = functionDefinition("is_cf_member_user");
  assert.match(definition, /auth\.uid\(\) IS NOT NULL[\s\S]*?public\.is_cf_member\(ws_id\)/);
});

test("workspace ownership cannot be rewritten by multi-tenant members", () => {
  assert.match(sql, /CREATE OR REPLACE FUNCTION public\.prevent_cf_workspace_reassignment[\s\S]*?AS \$\$[\s\S]*?OLD\.workspace_id IS DISTINCT FROM NEW\.workspace_id[\s\S]*?ERRCODE = '23514'[\s\S]*?\n\$\$;/);
  for (const table of ["cf_members", "cf_leads", "cf_interactions", "cf_tasks", "cf_audit_logs"]) {
    assert.match(sql, new RegExp("CREATE TRIGGER " + table + "_workspace_immutable[\\s\\S]*?ON public\\." + table));
  }
});

test("legacy permissive policies are explicitly removed before replacements", () => {
  for (const legacy of [
    '"Members can manage interactions"',
    '"Members can manage tasks"',
    '"Members can update workspace leads"',
    '"Members can append audit logs"'
  ]) {
    assert.ok(sql.includes("DROP POLICY IF EXISTS " + legacy));
  }
});
