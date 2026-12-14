# T-2 — ClientFlow Production Gate: Static Audit

**Status:** BLOCKED — production backend and security controls are not implemented or verified.
**Scope:** Read-only inspection of the current `main` source. No production service, database, customer data, secret, paid API, deployment, or GitHub Actions was used.

## Executive result

ClientFlow is currently an interactive static front end with browser-local CRM preview data. The repository README accurately states that authentication, server-side authorization, tenant isolation, durable storage, audit persistence, billing, integrations, production deployment and monitoring are not implemented or verified.

**Production release gate: FAIL / BLOCKED.** Do not onboard real customer data or describe this build as production SaaS.

## Evidence inspected

- `README.md`: explicitly labels the product an interactive static front end, not a production SaaS backend; states records are browser-local.
- `assets/js/crm-persistence.js`: persists the CRM snapshot through browser `localStorage`; no remote database adapter is present in this module.
- `assets/js/crm-workspace.js`: customer, task, opportunity, segment, interaction and preference flows are described in the UI as browser-local preview; seed records use `.example.test` addresses.
- `assets/js/app.js`: profile UI reports local session and authentication not connected.
- `assets/js/live-session.js`: records activity in an in-memory array for the browser session.
- `supabase/schema.sql`: contains a proposed multi-tenant schema and RLS policies, but the file alone does not prove deployment, migration success, policy correctness or runtime isolation.
- `docs/INDEPENDENCE-BOUNDARY.md`: backend isolation, cloud infrastructure, authentication, deployment and security controls are explicitly not implemented / not tested.
- `tests/crm-persistence.test.cjs` and `tests/dashboard-model.test.cjs`: source-level Node test files exist. Tests were not executed as part of this remote static inspection.
- Repository root has no `package.json` in the inspected tree. The `.github/workflows` directory lookup returned 404; no workflow files were found at that path. No workflow was dispatched or run for this audit.

## Critical findings

### P0 — No production identity or authorization

No connected authentication/session provider or server-side authorization path was found in the inspected application modules. A browser UI/profile label or local workspace switch is not an identity boundary. Do not treat client-controlled state as a role or permission decision.

### P0 — Browser-local data is not multi-user durable storage

The active CRM persistence module uses `window.localStorage`. Data is confined to the browser profile/device and can be cleared or modified by that user. It is not a shared tenant database, backup system or durable audit record.

### P0 — Tenant RLS design is incomplete / unsafe to certify

Static review of `supabase/schema.sql` identified issues requiring correction and database-backed negative tests before any production use:

1. `public.is_cf_member(ws_id)` is `SECURITY DEFINER` but does not set a fixed safe `search_path`. Review function ownership, grants and execution privileges; use fully qualified references and a fixed safe search path.
2. The `cf_members` table has RLS enabled but no policies in this file. The shown workspace-creation policy does not create an owner membership row. The helper checks membership rows, not workspace `owner_id`, so the owner/member lifecycle is not complete.
3. `cf_workspaces` has SELECT and INSERT policies only; no explicit owner-scoped UPDATE/DELETE policy is defined.
4. `cf_leads` UPDATE has `USING` but no explicit `WITH CHECK`. Add a new-row tenant check to prevent moving a row to a workspace the actor cannot access.
5. `cf_interactions` references `lead_id` independently of `workspace_id`; no composite foreign key or equivalent constraint proves that the lead belongs to the same workspace. The same cross-workspace relationship risk must be reviewed for tasks.
6. `cf_members` role values and membership writes need a server-enforced least-privilege model. A member must not be able to grant themselves Owner/Admin or alter membership outside an approved owner workflow.
7. Audit rows are protected by the policies shown from ordinary update/delete through absence of such policies, but this alone is not proof of immutability against table owners, service-role credentials, privileged functions or administrators. No verified append-only integrity mechanism or tested audit event coverage was found.

These are static findings from the checked-in SQL, not a live penetration test. Do not apply a speculative SQL patch without a reviewed migration and an isolated database test plan.

### P1 — Product flows are still preview-only

Customer records, follow-ups, opportunities, interaction notes, custom segments and communication preferences are browser-local. The UI itself warns that preference selections are not legal consent evidence and timeline examples are not an audit log. These must not be represented as real customer records, consent evidence, or compliance controls.

### P1 — Operational controls are not verified

No evidence was established for production backup/restore, monitoring, incident response, data retention/deletion, tenant export, billing, integration secrets, rate limiting, or production deployment. Jurisdiction-specific invoicing/tax requirements for Italy and Bangladesh also remain an explicit product/legal review gate.

## Required gates before production

| Gate | Required evidence | Current status |
|---|---|---|
| Authentication | Real identity provider, secure session lifecycle, recovery and logout tests | BLOCKED |
| Authorization | Server-side role checks and least-privilege matrix | BLOCKED |
| Tenant isolation | Two-tenant negative CRUD tests, including forged IDs and relationship checks | BLOCKED |
| Database migrations | Reproducible migration, rollback and clean-install evidence | NOT VERIFIED |
| Durable CRM storage | Server-side CRUD, concurrency and failure handling | BLOCKED |
| Audit integrity | Server-generated events, actor attribution, tamper-resistance tests | BLOCKED |
| Privacy and consent | Purpose, lawful basis, retention, export/deletion and consent evidence design | NOT VERIFIED |
| Backup and recovery | Encrypted backup, restore drill and recovery objectives | NOT TESTED |
| Operations | Monitoring, alerting, incident response and support ownership | NOT TESTED |
| Billing and invoices | Approved provider, entitlement enforcement and Italy/Bangladesh tax review | NOT IMPLEMENTED |
| Release readiness | Security review, accessibility/regression evidence and owner sign-off | BLOCKED |

## Next safe implementation sequence

1. Define the authentication provider and threat model without introducing paid services or secrets.
2. Redesign the database authorization model: workspace owner bootstrap, membership lifecycle, role matrix, safe helper functions, explicit CRUD policies, same-tenant foreign keys and audit write rules.
3. Add isolated, synthetic two-tenant database tests that prove both allowed and denied access for every table and operation.
4. Implement a server-side data adapter behind a feature boundary; preserve the current local preview mode and clearly label it.
5. Add backup/restore, export/deletion, retention and operational runbooks.
6. Only after evidence passes, request explicit Owner approval for any external service, production deployment or real customer-data migration.

## Cost and execution boundary

- No GitHub Actions workflow was created, edited, enabled, dispatched or rerun.
- No paid runner, paid API, external service, database, or deployment was used.
- This is a static source audit only; no runtime test or live database test is claimed.
- Owner review and merge remain required. No merge was performed.

**Conclusion:** T-2 establishes the production gate and identifies concrete blockers. It does not make ClientFlow production-ready.
