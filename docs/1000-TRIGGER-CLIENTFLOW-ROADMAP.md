# ClientFlow — 800-Trigger Product Roadmap

**Program:** Coordinated 1,000-trigger ClientFlow + OS-AI program  
**Allocation:** T-000–T-799 (800 product triggers)  
**Repository:** `TRTT-VOYAGE/TRTT-CLIENTFLOW`  
**Status:** Initial roadmap and source audit; implementation status must be verified per trigger.

## Product boundary

ClientFlow is the independent customer-facing product and sole source of truth for CRM, ERP and Smart Invoice product behavior. DR-DK SOVEREIGN AI OS may coordinate checks and prepare changes, but must not become a runtime dependency or store ClientFlow customer data.

No paid service, production API, secret, billing gateway, production deployment or real customer-data migration is authorized by this roadmap. Use synthetic data for tests.

## Verified baseline from current repository files

- The repository contains a modular mobile-first front end, CRM modules, workspace navigation, customer segmentation, pipeline/follow-up and interaction-history code.
- A Node.js built-in test suite exists under `tests/*.test.cjs`; no root `package.json` was found in the repository root listing.
- `supabase/schema.sql` defines workspaces, members, leads, interactions, tasks, audit logs and RLS policies. Its existence is not proof that migrations have been applied or tested against a live Supabase project.
- `role-permission-system.html` describes a browser/localStorage UI role switch. It is not server-side authorization.
- `api-architecture.html` describes future integrations and labels the Supabase card "CLIENT READY", while also stating that URL/key configuration is required and the page is a blueprint. This wording needs review to prevent a false production-readiness impression.
- The README accurately says the current product is not a production SaaS backend and that authentication, authorization enforcement, tenant isolation, durable storage, audit persistence, billing, integrations, production deployment and monitoring are not implemented or verified.
- Existing open documentation PRs #34 and #35 were found. They are outside this product roadmap and are not modified by this change.

## Initial risk findings — NOT a completed security audit

1. RLS is enabled on `cf_members`, but the inspected schema excerpt contains no member-table policies. Expected member-management flows may therefore be inaccessible or incomplete.
2. The inspected `is_cf_member` helper is SECURITY DEFINER and does not declare a fixed `search_path`; review and harden it before production use.
3. Workspace owner access and membership-based access are not consistently represented: the helper checks `cf_members`, while workspace SELECT separately checks `owner_id`. Verify that workspace owners are safely represented as members for all tenant-owned records.
4. The inspected policies do not yet demonstrate a complete role/permission matrix, cross-tenant denial tests, privileged-operation enforcement, or full CRUD policy coverage.
5. The current UI role switch is client-controlled and must never be treated as an authorization boundary.
6. No live database, Auth provider, tenant-isolation test environment, backup/restore proof, billing gateway or production monitoring was verified.

These findings are an initial static review of selected files, not a penetration test or complete review of every SQL statement and application path.

## 800-trigger workstream allocation

| Workstream | Trigger range | Count | Primary outcome |
|---|---:|---:|---|
| Identity, organization, authentication and tenant model | T-000–T-099 | 100 | Reviewed identity and tenant architecture; server-side authorization design |
| CRM core and customer lifecycle | T-100–T-199 | 100 | Reliable customer/contact/lead lifecycle and duplicate-safe operations |
| Sales pipeline, tasks, calendar and collaboration | T-200–T-299 | 100 | Validated opportunities, assignments, reminders and workflow transitions |
| ERP foundations | T-300–T-399 | 100 | Approved item, order and stock-movement foundations; no premature stock accounting |
| Smart Invoice and finance | T-400–T-499 | 100 | Currency-safe invoice lifecycle, immutable issued snapshots and payment allocation design |
| Localization, accessibility and experience | T-500–T-599 | 100 | English/Bangla/Italian experience, keyboard and mobile accessibility |
| Integrations, import/export and notifications | T-600–T-699 | 100 | Versioned contracts, safe import/export and opt-in integrations |
| Quality, security, privacy, release and onboarding | T-700–T-799 | 100 | Automated tests, threat review, operational readiness and customer onboarding evidence |

## Initial execution batch: T-000–T-019

| Trigger | Initial task | Acceptance evidence |
|---|---|---|
| T-000 | Establish the product source inventory and baseline commit | File inventory, main SHA, open PR list, test entrypoints |
| T-001 | Reconcile README, SQL schema and current UI claims | Evidence-backed implementation matrix |
| T-002 | Review workspace/tenant ownership model | Approved organization and membership invariants |
| T-003 | Define owner-membership bootstrap behavior | Tests for owner access and membership lifecycle |
| T-004 | Audit all RLS-enabled tables and policies | Policy matrix for SELECT/INSERT/UPDATE/DELETE |
| T-005 | Review SECURITY DEFINER functions | Fixed search path, privilege review and tests |
| T-006 | Define server-side permission enforcement contract | Deny-by-default permission contract and negative tests |
| T-007 | Add synthetic cross-tenant test fixtures | Tenant A cannot read/write Tenant B records |
| T-008 | Review SQL migration idempotency and rollback strategy | Repeat-apply and rollback test plan |
| T-009 | Establish reproducible zero-dependency test command | Exact command and inspected output |
| T-010 | Define authentication/session architecture options | Cost, security and portability decision record |
| T-011 | Define workspace creation transaction | Atomic creation and owner membership tests |
| T-012 | Define invite/member lifecycle | Expiry, revocation and role-change acceptance criteria |
| T-013 | Define record-level access rules | Positive and negative authorization matrix |
| T-014 | Define audit-event integrity contract | Actor, action, target, timestamp and correlation requirements |
| T-015 | Review customer personal-data minimization | Field inventory and retention questions |
| T-016 | Define data export and deletion boundaries | Export authorization and deletion/retention tests |
| T-017 | Review UI role controls for misleading security claims | UI-only limitations made explicit |
| T-018 | Review integration blueprint status labels | No "ready/live" claim without a real tested connection |
| T-019 | Produce first Owner review checkpoint | Diff, tests, risks and explicit unresolved decisions |

## Definition of done for each trigger

- Bounded task and acceptance criteria recorded before implementation.
- Correct repository and feature branch selected; no direct default-branch writes.
- Tests relevant to the changed behavior run and their output inspected.
- Complete diff and changed files read back from GitHub.
- Status recorded accurately: PASS, FAIL, NOT TESTED, NOT VERIFIED, BLOCKED or TODO.
- No secrets, real customer data, unapproved paid services or unreviewed third-party code.
- Owner review and merge remain separate.

## Commit and PR discipline

Commits must represent meaningful changes. There is no fixed ten-commit quota per trigger; artificial commit splitting is prohibited. ClientFlow changes must be delivered through repository-scoped coherent PRs. A single GitHub PR cannot contain changes from both ClientFlow and OS-AI.

## Release gates

Do not call ClientFlow a production SaaS or onboard real customer data until authentication, server-side authorization, tenant isolation, durable storage, audit behavior, backup/restore, privacy controls, operational monitoring and the required jurisdiction-specific invoice/tax decisions have been implemented and verified. No legal/tax compliance claim is implied by this roadmap.
