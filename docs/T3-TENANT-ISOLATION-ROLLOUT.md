# T-3 — Tenant Isolation Migration & Rollout Gate

**Implementation status:** Migration drafted and committed on the T-3 branch.  
**Database status:** NOT APPLIED. No Supabase project or database was accessed.  
**Release status:** BLOCKED until staging and negative authorization tests pass.

## What this change hardens

- Replaces the SECURITY DEFINER membership helper with fixed `search_path` functions.
- Adds explicit Owner, Admin, Sales_Agent and Viewer write boundaries.
- Creates the workspace owner's membership row automatically and backfills existing workspace owners.
- Restricts membership administration to the workspace owner; authenticated members cannot grant themselves Owner.
- Adds `WITH CHECK` validation to lead updates and validates assigned users against workspace membership.
- Adds composite `(workspace_id, lead_id)` foreign keys for interactions and tasks to prevent cross-workspace relationships.
- Makes `workspace_id` immutable on member, lead, interaction, task and audit rows, including for users who belong to multiple workspaces.
- Makes authenticated interaction history append-only; authenticated clients cannot insert, update or delete audit rows.
- Replaces the initial broad/incomplete policies with explicit workspace, membership, lead, task, interaction and audit policies.

## Migration file

`supabase/migrations/20261214_t3_tenant_isolation_hardening.sql`

Apply only after the current base schema exists. The migration is transaction-wrapped. The composite foreign keys intentionally reject existing cross-workspace relationships instead of silently accepting them.

## Mandatory preflight

Run these read-only checks against a **staging copy** before applying the migration:

```sql
-- Interactions whose lead belongs to a different workspace.
SELECT i.id, i.workspace_id AS interaction_workspace, l.workspace_id AS lead_workspace
FROM public.cf_interactions AS i
JOIN public.cf_leads AS l ON l.id = i.lead_id
WHERE i.workspace_id <> l.workspace_id;

-- Tasks whose linked lead belongs to a different workspace.
SELECT t.id, t.workspace_id AS task_workspace, l.workspace_id AS lead_workspace
FROM public.cf_tasks AS t
JOIN public.cf_leads AS l ON l.id = t.lead_id
WHERE t.workspace_id <> l.workspace_id;

-- Existing workspace owners whose membership role is not Owner.
SELECT w.id AS workspace_id, w.owner_id, m.role
FROM public.cf_workspaces AS w
JOIN public.cf_members AS m
  ON m.workspace_id = w.id AND m.user_id = w.owner_id
WHERE m.role <> 'Owner';
```

The first two queries must return zero rows before the migration can add the composite foreign keys. The third query is informational; the migration normalizes the workspace owner's membership to Owner.

Before applying, take a verified database backup and confirm a restore path. Do not apply directly to production from this PR.

## Required staging acceptance tests

| Actor | Allowed | Must be denied |
|---|---|---|
| Viewer | Read workspace data | Create, update or delete CRM records; append interactions/audit events |
| Sales_Agent | Read; create/update leads and tasks; append interaction history | Delete leads/tasks; write audit rows; manage memberships |
| Admin | Read; create/update/delete leads and tasks; append interaction history | Write audit rows; add, change or remove workspace memberships |
| Workspace Owner | Manage workspace and non-owner memberships; CRM management | Remove or demote the Owner membership through ordinary member policies |

Also verify:

1. Creating a workspace creates its Owner membership in the same transaction.
2. A user in Workspace A cannot read or write Workspace B by forging IDs.
3. A lead, task, interaction, member or audit row cannot be reassigned to another workspace, even by a user who belongs to both.
4. An assignee must be a member or owner of the same workspace.
5. A task or interaction cannot reference a lead in another workspace.
6. Authenticated users cannot update/delete interaction history or read/write audit rows beyond workspace-scoped SELECT; audit writes require a trusted server-side writer.
7. A Viewer cannot write, even when calling the database API directly rather than using the UI.
8. Owner membership transfer is not implemented; use a separately reviewed transfer workflow if required.

## Static contract test

Run locally from the repository root:

```bash
node --test tests/schema-security-contract.test.cjs
```

The test checks the migration's security contract and policy structure. It is **not** a substitute for PostgreSQL execution, Supabase RLS tests, or two-tenant negative tests. The trusted server-side audit writer is not implemented by this migration; audit rows are not yet certified as immutable against service-role or table-owner access.

## Cost and governance

- No GitHub Actions workflow was added, edited, enabled, dispatched or rerun.
- No paid service, external API, database, secret, or deployment was used.
- The migration has not been applied.
- Owner review and merge are required. Production release remains blocked until staging evidence is recorded.
