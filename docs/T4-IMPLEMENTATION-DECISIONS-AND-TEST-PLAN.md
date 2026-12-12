# T-4 — Implementation Decisions, Cost Guardrails and Test Plan

**Status:** Decision register and staged delivery plan  
**Implementation status:** No stack or hosting provider selected; no production service created.

## 1. Decisions that must be explicit

| Decision | Options to evaluate | Required evidence before selection |
|---|---|---|
| Backend runtime | supported long-term runtimes with low operational overhead | maintenance horizon, security support, hiring/ecosystem, deployment cost |
| Database | relational systems with transactions and tenant-aware constraints | integrity features, backup/restore, portability, total cost |
| Identity | self-hosted or managed standards-based identity | MFA, session security, recovery, export, cost at expected user count |
| Hosting | static + API, single deployable service, or managed platform | monthly baseline, bandwidth/compute limits, region, backups, lock-in |
| File storage | local-compatible object interface or managed storage | encryption, lifecycle, egress, access control, cost |
| Email/notifications | SMTP-compatible or provider API | deliverability, data handling, per-message cost, fallback |
| Observability | structured logs and metrics with minimal PII | retention, alerting, export, pricing and operational burden |

No option is selected in this PR. Free-tier availability is not a lifetime zero-cost guarantee. Cost estimates must include storage, backups, bandwidth, email, logs, support and expected growth.

## 2. Delivery order

### Phase A — Core platform safety
1. Select runtime/database/identity/hosting with a written decision record.
2. Implement organization, user, membership, role and permission migrations.
3. Implement server-side tenant isolation and session lifecycle.
4. Add audit event persistence and safe export.
5. Add automated authorization and cross-tenant denial tests.

### Phase B — CRM vertical slice
1. Customer and contact CRUD with validation and tenant isolation.
2. Lead qualification and atomic conversion.
3. Opportunity stages and follow-up tasks.
4. Search, cursor pagination and audit visibility.
5. Browser UI uses real API responses; remove or clearly label illustrative data.

### Phase C — Smart Invoice
1. Currency/rounding/tax policy review for first launch jurisdiction.
2. Draft invoice and server-side calculation.
3. Approval and issue transaction with immutable snapshot.
4. Payment recording and safe allocation.
5. Credit note and reconciliation workflow.
6. Independent financial calculation and concurrency tests.

### Phase D — ERP
Start only after Owner approves item units, location model, stock valuation, reservation and negative-stock policy. Implement stock movements as immutable records and derive balances.

## 3. Minimum test strategy

### Unit tests
- state transition allow/deny matrix;
- currency exponent, rounding and decimal quantity rules;
- invoice line and total calculation;
- payment allocation bounds;
- permission resolution and separation-of-duty checks;
- idempotency request fingerprint behavior.

### Integration tests
- every tenant-owned query is scoped to the authenticated organization;
- user from organization A cannot read, update, export or reference organization B records;
- lead conversion is atomic under duplicate/retry requests;
- invoice issue allocates one number and freezes one snapshot under concurrency;
- payment allocation cannot over-allocate under concurrent requests;
- audit record is committed with each sensitive transaction;
- outbox/event retry does not duplicate consumer effects.

### Security tests
- authentication bypass and session expiry;
- privilege escalation and role assignment abuse;
- IDOR/BOLA across organizations;
- CSRF, CORS and rate-limit behavior;
- injection and output encoding;
- secret and personal-data leakage in logs/errors;
- export authorization and bounded result scope.

### Operational tests
- clean migration and rollback/forward-fix procedure;
- backup restore with measured RPO/RTO;
- load test with representative tenant distributions;
- dependency and license inventory;
- accessibility and low-bandwidth mobile regression.

## 4. Quality gates

A phase is not PASS unless its evidence exists:

- **G1 — Data integrity:** constraints and transaction tests pass.
- **G2 — Tenant isolation:** cross-tenant negative tests pass.
- **G3 — Access control:** permission matrix enforced server-side and tested.
- **G4 — Auditability:** sensitive mutations have traceable immutable audit records.
- **G5 — Operational recovery:** backup restore and incident procedure tested.
- **G6 — Product usability:** real workflows usable on mobile, keyboard and assistive technology.

A documentation checklist is not proof that a gate has passed. Use PASS / FAIL / NOT TESTED / BLOCKED accurately.

## 5. Cost and independence guardrails

- No paid API, hosted database, identity provider, email provider, or deployment is introduced without Owner approval.
- No GitHub Actions workflow is added or manually triggered as part of this phase.
- No external runtime dependency is added until its license, maintenance, security posture and cost are reviewed.
- Keep ClientFlow deployable and operable independently of `DR-DK-SAAS-NEW`; no shared runtime, database, credentials, deployment or release dependency.
- Prefer portable interfaces and documented export paths to reduce lock-in.
- Do not claim "free forever"; publish actual limits and likely cost drivers after provider selection.

## 6. Owner decision checklist

- [ ] Approve T-3 domain boundaries and role catalogue.
- [ ] Approve first implementation vertical slice: CRM core (recommended sequencing, not a commitment).
- [ ] Select launch jurisdiction for invoice/tax review before Smart Invoice implementation.
- [ ] Approve backend/database/identity/hosting after a comparable cost and risk review.
- [ ] Approve any paid provider, external API, deployment or automated workflow separately.

## 7. T-4 acceptance

- [x] Storage-neutral logical model and integrity constraints documented.
- [x] API and integration contract requirements documented.
- [x] Stack decision evidence requirements and cost guardrails documented.
- [x] Test strategy covers tenant isolation, financial concurrency, audit and recovery.
- [ ] Owner decisions recorded.
- [ ] No implementation gate is claimed passed by this blueprint.
