# TRTT-CLIENTFLOW — Integrated Product Roadmap

**Program:** 100,000-trigger integrated ClientFlow + DR-DK SOVEREIGN AI OS program  
**Repository:** `TRTT-VOYAGE/TRTT-CLIENTFLOW`  
**Status:** Roadmap and initial source-audit snapshot; implementation status must be verified per trigger.

## Product mission

Build ClientFlow into a secure, dependable, customer-facing SaaS that can serve businesses in Italy and Bangladesh. DR-DK SOVEREIGN AI OS supports engineering, GitOps, testing, quality, evidence and approved publishing workflows. Both are developed together as one integrated program, not as disconnected projects or a fixed 80/20 split.

## Program discipline

- 100,000 triggers total across the integrated program.
- Each trigger contains 1–100 meaningful tasks.
- Up to 250 meaningful commits per trigger is a hard ceiling, not a quota.
- No artificial tasks, empty commits, duplicate work or contribution farming.
- GitHub PRs are repository-scoped; ClientFlow product changes belong here, OS-AI changes belong in the OS-AI repository, and companion PRs must be linked rather than copied.

## Product boundary

ClientFlow is the independent customer-facing product and sole source of truth for CRM, ERP and Smart Invoice behavior. OS-AI may coordinate checks and prepare changes, but must not become a runtime dependency or store ClientFlow customer data.

No paid service, production API, secret, billing gateway, production deployment or real customer-data migration is authorized by this roadmap. Use synthetic data for tests.

## Known baseline and limitations

Prior repository inspection reported a modular mobile-first front end, CRM modules, workspace navigation, customer segmentation, pipeline/follow-up and interaction-history code. A Node.js built-in test suite exists under `tests/*.test.cjs`; no root `package.json` was found in the repository root listing at that time.

The inspected `supabase/schema.sql` defines workspaces, members, leads, interactions, tasks, audit logs and RLS policies. Its existence is not proof that migrations have been applied or tested against a live Supabase project. The browser/localStorage role switch is UI behavior, not server-side authorization. The README previously stated that production authentication, authorization enforcement, tenant isolation, durable storage, audit persistence, billing, integrations, production deployment and monitoring were not implemented or verified. Reinspect current files before relying on this snapshot.

## Initial risks requiring verification

1. Confirm RLS policy coverage for every tenant-owned table, including member lifecycle and all CRUD operations.
2. Review SECURITY DEFINER functions and ensure a safe fixed search_path and least-privilege execution.
3. Prove workspace owner/member invariants and tenant isolation with negative cross-tenant tests.
4. Enforce roles and permissions on the server/database; never trust a client-controlled role switch.
5. Verify migration idempotency, rollback, backup/restore and audit-event integrity.
6. Verify authentication/session security, data retention, export/deletion and privacy requirements.
7. No live database, production Auth provider, tenant-isolation test environment, backup/restore proof, billing gateway or production monitoring is claimed by this document.

These are initial static-review findings, not a complete security audit or penetration test.

## Product capability roadmap

| Capability | Required outcome |
|---|---|
| Identity and tenancy | Secure authentication, organization membership, tenant isolation and server-side authorization |
| CRM core | Reliable customer/contact/lead lifecycle, deduplication and interaction history |
| Sales workflow | Pipeline, tasks, reminders, calendar, assignments and auditable state transitions |
| ERP foundations | Safe item, order and stock-movement foundations with explicit accounting boundaries |
| Smart Invoice | Currency-safe invoice lifecycle, immutable issued snapshots and payment allocation |
| Localization and accessibility | English, Bangla and Italian experience; mobile and keyboard accessibility |
| Integrations | Versioned contracts, safe import/export and opt-in notifications |
| Billing and subscriptions | Plan/entitlement model, secure payment integration and subscription lifecycle after approval |
| Operations | Automated tests, security review, backups, monitoring, incident response and onboarding evidence |

## Definition of done for each trigger

- Bounded task, dependencies, risk and acceptance criteria are recorded.
- Correct repository and feature branch are used; no direct default-branch writes.
- Relevant tests run and their exact output is inspected.
- Complete diff and changed files are read back from GitHub.
- Status is recorded accurately: PASS, FAIL, NOT TESTED, NOT VERIFIED, BLOCKED or TODO.
- No secrets, real customer data, unapproved paid services or unreviewed third-party code.
- Owner review and merge remain separate.

## Release gates

Do not call ClientFlow a production SaaS or onboard real customer data until authentication, server-side authorization, tenant isolation, durable storage, audit behavior, backup/restore, privacy controls, operational monitoring and jurisdiction-specific invoice/tax decisions have been implemented and verified. No legal/tax compliance claim is implied by this roadmap.
