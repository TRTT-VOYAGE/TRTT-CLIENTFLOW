# TRTT-CLIENTFLOW + DR-DK OS — Product Readiness Blueprint

**Status:** BLUEPRINT READY · OWNER REVIEW REQUIRED · IMPLEMENTATION NOT CLAIMED  
**Owner:** Abu Taher · TRTT-VOYAGE  
**Prepared:** 2026-12-15  
**Product repository:** `TRTT-VOYAGE/TRTT-CLIENTFLOW`  
**Engineering-factory repository:** `TRTT-VOYAGE/DR-DK-SOVEREIGN-AI-OS`

> HUMAN LEADS. AI ASSISTS. GITHUB PROVES.

## 1. Owner-authorized scope

This blueprint records the Owner's 2026-12-15 instruction to prepare ClientFlow together with DR-DK SOVEREIGN AI OS as one coordinated workstream. This is a narrow exception for these two named repositories only; it does not authorize writes to the other portfolio repositories, fleet-wide changes, or any private-repository discovery.

- ClientFlow remains the sole source of truth for product UI, CRM/ERP/Smart Invoice domain behavior, customer data, database schema, and product runtime.
- DR-DK OS provides engineering-factory capabilities: repository inspection, task contracts, quality gates, evidence collection, and PR preparation.
- OS-AI is not a ClientFlow runtime dependency and must not store customer records, credentials, or production business data.
- The repositories require separate feature branches and separate repository-scoped PRs. Neither PR may claim to merge changes in the other repository.
- Owner review and merge remain mandatory. No direct default-branch writes, self-approval, deployment, publication, paid service, billing gateway, production API, or secret provisioning is authorized by this blueprint.

## 2. Verified source baseline

The following facts were observed from the public default-branch source during preparation:

| Area | Observed baseline | Evidence status |
|---|---|---|
| Product UI | Mobile-first static HTML/CSS/JavaScript command shell and CRM workspace modules exist. | SOURCE PRESENT |
| CRM features | Customer preview, segments, pipeline, follow-ups, interaction history, import/export and local persistence modules exist. | SOURCE PRESENT |
| Tests | 19 Node.js built-in test files are present under `tests/`. | SOURCE PRESENT; NOT RUN IN THIS PREPARATION |
| Package/build | No root `package.json` was present in the inspected root listing; README documents direct browser use. | NOT VERIFIED beyond root listing |
| Local data | CRM preview data and persistence use browser-local storage. | DOCUMENTED / SOURCE PRESENT |
| Database | `supabase/schema.sql` defines workspace, member, lead, interaction, task and audit tables with RLS enabled. | SOURCE PRESENT |
| Hardening migration | `supabase/migrations/20261214_t3_tenant_isolation_hardening.sql` adds owner bootstrap, role checks, fixed search paths, tenant-scoped foreign keys and stricter policies. | SOURCE PRESENT |
| SQL tests | `tests/schema-security-contract.test.cjs` statically checks important migration invariants. | SOURCE PRESENT; NOT RUN HERE |
| Supabase project | No `supabase/config.toml` was found at the expected path. No live project/migration evidence was available. | NOT VERIFIED |
| Licence | Root listing did not show a `LICENSE` file; third-party/provenance notes exist. | OWNER DECISION / LICENCE REVIEW REQUIRED |
| Production SaaS | README explicitly says authentication, server authorization, tenant isolation, durable storage, audit persistence, billing, integrations, deployment and monitoring are not implemented or verified. | NOT PRODUCTION READY |

This is a source-level preparation snapshot, not a complete security audit, penetration test, database execution, deployment test, or production readiness certification.

## 3. Product architecture and data ownership

### ClientFlow owns
- Identity-facing product flows and workspace membership experience.
- CRM customers, leads, opportunities, follow-ups and interaction history.
- ERP foundations and Smart Invoice domain logic as separately bounded workspaces.
- Database schema, migrations, data retention, export/deletion, audit writer, backups and product release.
- Product security, privacy notices, localization and accessibility.

### DR-DK OS owns
- Repository/task descriptors and stable work-unit contracts.
- Safe, read-only inspection and approved test orchestration.
- Quality-gate definitions, test evidence manifests and PR preparation.
- Cross-repository dependency references and integration status.

### Allowed integration
Use versioned, minimal, non-customer-data contracts. OS-AI may read approved public metadata and receive synthetic test summaries or artifact manifests. Any future service-to-service API requires a separate threat model, versioned contract, least-privilege identity, failure isolation and explicit Owner approval.

### Forbidden by default
- Shared database, auth tenant, storage bucket, runtime import, deployment coupling or release dependency.
- Customer records, personal data, secrets, session tokens or raw CRM exports flowing into OS-AI.
- Client-controlled role switches being treated as server-side authorization.
- Automatic cross-repository writes, merge, publishing, deployment or billing.

## 4. Readiness work packages

| ID | Work package | Required acceptance evidence | Initial status |
|---|---|---|---|
| CF-01 | Baseline and repeatable checks | Documented Node test command; all current tests executed; exact output and commit recorded. | TODO |
| CF-02 | Database migration discipline | Supabase CLI/project configuration decision, ordered migrations, clean apply, repeat apply/idempotency and rollback evidence in an isolated synthetic environment. | BLOCKED / ENVIRONMENT NOT VERIFIED |
| CF-03 | Authentication and sessions | Real auth provider selected by Owner; secure session lifecycle, logout, recovery and negative tests. | TODO |
| CF-04 | Tenant isolation | At least two synthetic tenants; positive and negative CRUD tests for every tenant-owned table; cross-tenant access denied. | TODO |
| CF-05 | Server-side authorization | Owner/Admin/Sales_Agent/Viewer policy matrix enforced in database/server, never from browser state alone. | PARTIAL / STATIC SQL PRESENT |
| CF-06 | Durable CRM service | Replace browser-only persistence with ClientFlow-owned API/database service; preserve safe import/export and migration path. | TODO |
| CF-07 | Audit integrity | Trusted server-side audit writer, actor binding, append-only guarantees, tamper/permission tests and retention policy. | PARTIAL / DATABASE POLICY PRESENT; WRITER NOT VERIFIED |
| CF-08 | Privacy lifecycle | Consent history, data export, correction/deletion policy, retention, privacy notice and incident process. | PARTIAL / CONSENT UI PRESENT |
| CF-09 | ERP and Smart Invoice | Separate bounded schemas and workflows; currency-safe calculations, immutable issued invoice snapshots and explicit tax/legal review before claims. | TODO |
| CF-10 | Accessibility and localization | Automated accessibility checks plus manual keyboard/mobile review; EN/BN/IT content completeness. | PARTIAL / UI SUPPORT PRESENT |
| CF-11 | Operations | Owner-approved hosting, environment separation, monitoring, alerting, backup/restore drills and rollback evidence. | BLOCKED / DEPLOYMENT NOT AUTHORIZED |
| CF-12 | Release gate | Security review, regression/E2E evidence, operational runbook, privacy review and Owner release approval. | BLOCKED |

## 5. Security review requirements

Before any real customer data is accepted:

1. Apply migrations only in a dedicated synthetic test project after review; never infer that a checked-in SQL file has been applied.
2. Validate every RLS policy for SELECT, INSERT, UPDATE and DELETE, including new-row `WITH CHECK` behavior.
3. Test workspace-owner bootstrap, member lifecycle, role escalation prevention, cross-tenant references and assignee membership.
4. Review every `SECURITY DEFINER` function, fixed `search_path`, execute grants and ownership.
5. Verify audit event creation through a trusted server-side writer; current migration revokes direct client inserts.
6. Verify session expiration, CSRF/origin boundaries where applicable, rate limits, input validation, export safety and deletion/retention.
7. Run dependency, secret, static and dynamic security checks. A static regex test is not a penetration test.

## 6. Implementation sequence

1. **Foundation:** repeatable tests, migration inventory, license decision and architecture records.
2. **Identity:** authentication/session provider and server-side authorization.
3. **Tenancy:** isolated workspace membership and negative cross-tenant tests.
4. **CRM persistence:** service layer, durable data and trusted audit events.
5. **Product workflows:** CRM lifecycle, pipeline, tasks and interaction history.
6. **ERP / Smart Invoice:** implement only after domain and tax/legal decisions are recorded.
7. **Operations:** backup/restore, monitoring, incident response and deployment.
8. **Release:** complete acceptance evidence and wait for Owner approval.

Do not skip gates or describe a later phase as complete because an earlier phase passes.

## 7. AI-OS integration contract

The OS-AI companion blueprint must define the producer/consumer contract for:
- `repository_descriptor`
- `product_job`
- `artifact_manifest`
- `approval_gate`
- `release_record`

The first integration remains metadata/evidence-only. It must not call ClientFlow production APIs, read customer data, provision secrets, run migrations against a live project, or deploy the product.

## 8. Required evidence and release language

Every work package records repository, branch, base/head SHA, changed paths, exact test command, exit code, test artifact, review status, limitations and Owner action.

Use:
- **PASS** only when the named check ran and evidence was read back.
- **FAIL** when a named check ran and failed.
- **NOT TESTED** when it was not run.
- **NOT VERIFIED** when source/service evidence is insufficient.
- **BLOCKED** when a named dependency or permission prevents progress.
- **TODO** for remaining work.
- **WAITING FOR OWNER** for a decision or approval.

Until every required production gate passes, describe ClientFlow as an interactive product front-end / work in progress, not a production SaaS.

---

**HUMAN LEADS. AI ASSISTS. GITHUB PROVES.**
