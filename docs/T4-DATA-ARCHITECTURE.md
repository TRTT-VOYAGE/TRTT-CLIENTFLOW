# T-4 — ClientFlow Logical Data Architecture

**Status:** Technical blueprint for Owner review  
**Scope:** Standalone TRTT-CLIENTFLOW  
**Implementation status:** Specification only. No database engine, migrations, API, or persistence has been selected or implemented.

## 1. Architecture decision boundary

T-3 defined business ownership and workflow invariants. T-4 turns those concepts into a storage-neutral logical model that can be reviewed before choosing a database or backend.

This document intentionally does **not** select PostgreSQL, MySQL, SQLite, a cloud provider, an ORM, or a backend framework. Those choices require an explicit cost, operational, portability and capability review.

## 2. Logical storage principles

- Every tenant-owned entity includes `organization_id`; all foreign-key relationships between tenant-owned records must preserve the same organization boundary.
- IDs are opaque and generated server-side. Never trust a client-provided organization or actor identity.
- Each mutable aggregate has a monotonically increasing `version` for optimistic concurrency.
- Every record has `created_at`, `created_by`, `updated_at`, and `updated_by` where applicable. Store timestamps in UTC.
- Soft deletion is not a universal default. Use explicit lifecycle states for business records; define retention and erasure rules for personal data separately.
- Financial documents and ledger-like events are immutable after posting/issue. Corrections are compensating records.
- Store money as integer minor units with an ISO 4217 currency code and currency exponent; do not use floating-point.
- Store quantities as fixed-precision decimal values with a unit-of-measure reference.
- Avoid polymorphic foreign keys where referential integrity cannot be enforced. Use explicit link tables or typed references.
- Never store passwords, access tokens, card security codes or provider secrets in business tables.

## 3. Logical entity catalogue

### Organization and access

| Entity | Required fields | Important constraints |
|---|---|---|
| organizations | id, name, status, default_currency, timezone | status enum; default currency is ISO 4217 |
| users | id, login_identifier, display_name, status | login identifier unique under approved normalization policy |
| memberships | id, organization_id, user_id, status, joined_at | unique organization_id + user_id |
| roles | id, organization_id, code, name | unique organization_id + code |
| permissions | code, description | controlled system catalogue |
| role_permissions | role_id, permission_code | unique pair |
| membership_roles | membership_id, role_id, workspace_scope | explicit membership-to-role assignment |
| audit_events | id, organization_id, actor_id, action, target_type, target_id, outcome, occurred_at, correlation_id | append-only; indexes for organization/time and target/time |

### CRM

| Entity | Required fields | Important constraints |
|---|---|---|
| customers | id, organization_id, display_name, customer_type, lifecycle_state, version | organization-scoped; no silent cross-tenant references |
| contacts | id, organization_id, customer_id, name, contact_kind, value, is_primary | customer must belong to same organization |
| leads | id, organization_id, title, source, status, owner_membership_id, version | owner must be an active membership in same organization |
| opportunities | id, organization_id, customer_id, name, stage, owner_membership_id, expected_value_minor, currency, expected_close_date, version | value and currency are both null or both present |
| interactions | id, organization_id, customer_id, opportunity_id, channel, occurred_at, actor_id, summary | minimize sensitive content; visibility policy required |
| tasks | id, organization_id, title, status, priority, assignee_membership_id, due_at, completed_at, version | due/complete timestamps validated against state |

### Smart Invoice

| Entity | Required fields | Important constraints |
|---|---|---|
| invoices | id, organization_id, customer_id, invoice_number, status, currency, issue_date, due_date, subtotal_minor, tax_minor, total_minor, customer_snapshot, version | unique organization_id + invoice_number; issued snapshot immutable |
| invoice_lines | id, organization_id, invoice_id, position, description, quantity, unit_code, unit_price_minor, tax_code, line_total_minor | unique invoice_id + position; totals calculated server-side |
| credit_notes | id, organization_id, invoice_id, credit_note_number, status, currency, total_minor, reason | unique organization_id + credit_note_number; original invoice retained |
| payments | id, organization_id, currency, amount_minor, received_at, method, external_reference, status | idempotent external reference policy; no card secrets |
| payment_allocations | id, organization_id, payment_id, invoice_id, amount_minor, created_at | same organization and currency unless approved FX policy; total allocation cannot exceed payment or invoice outstanding |

### ERP — staged, not first implementation target

| Entity | Required fields | Important constraints |
|---|---|---|
| items | id, organization_id, code, name, unit_code, status | unique organization_id + code |
| locations | id, organization_id, code, name, status | unique organization_id + code |
| stock_movements | id, organization_id, item_id, movement_type, quantity, unit_code, source_location_id, destination_location_id, reason, actor_id, occurred_at | immutable posted movements; transfer legs balance |
| orders / order_lines | id, organization_id, customer_id, status, currency, totals; line references and quantities | separate order lifecycle from invoice lifecycle |

ERP tables are a future domain boundary. Do not implement stock accounting before unit, valuation, reservation and negative-stock policies are approved.

## 4. Relationship and integrity map

- Organization 1:N Membership, Role, Customer, Lead, Opportunity, Task, Invoice, Payment, Item, Location and Audit Event.
- User 1:N Membership; Membership N:M Role through Membership Roles.
- Customer 1:N Contact, Interaction, Opportunity, Task and Invoice.
- Invoice 1:N Invoice Line and Credit Note; Payment N:M Invoice through Payment Allocation.
- Item and Location 1:N Stock Movement references when ERP is enabled.

All tenant-owned foreign keys must be validated as composite tenant-aware relationships (for example, organization_id + referenced_id), or by an equivalent server-enforced constraint strategy. A globally unique ID alone is not sufficient authorization.

## 5. Transaction boundaries

The following operations must be atomic:

1. Lead conversion: create/link target customer and opportunity, mark lead converted, write audit event.
2. Invoice issue: validate draft, allocate number, freeze customer/line/tax snapshot, transition status, write audit event.
3. Payment allocation: lock or version-check payment and invoice balances, validate currency and remaining amounts, write allocation and audit event.
4. Stock transfer: record balanced source and destination movements as one transaction.
5. Role change: validate actor authority, update membership-role assignments, record audit event.

If the chosen storage system cannot guarantee these invariants natively, use an explicit transaction/locking strategy and prove it with concurrency tests before launch.

## 6. Index and query strategy

Initial index candidates (validate against measured query plans before production):

- memberships: unique (organization_id, user_id); (user_id, status)
- customers: (organization_id, lifecycle_state, updated_at); normalized search key scoped by organization
- leads: (organization_id, status, owner_membership_id, updated_at)
- opportunities: (organization_id, stage, owner_membership_id, expected_close_date)
- tasks: (organization_id, status, due_at, assignee_membership_id)
- invoices: unique (organization_id, invoice_number); (organization_id, status, due_date)
- payments: (organization_id, received_at, status)
- allocations: (organization_id, invoice_id); (organization_id, payment_id)
- audit_events: (organization_id, occurred_at); (organization_id, target_type, target_id, occurred_at)

Do not add indexes blindly: each index increases storage and write cost. Validate with realistic tenant-sized data and explain plans.

## 7. Data lifecycle and recovery

Before production data is accepted, define:

- data classification and purpose for each personal/financial field;
- retention and lawful deletion/anonymization rules by jurisdiction;
- export format and access approval;
- backup encryption and key management;
- recovery point objective (RPO) and recovery time objective (RTO);
- restore test cadence and evidence retention;
- incident response and breach notification ownership.

A backup is not considered proven until a restore has been tested.

## 8. Acceptance criteria

- [x] Logical entity catalogue maps to T-3 domains.
- [x] Tenant-aware relationship and financial integrity constraints documented.
- [x] Transaction boundaries and index candidates documented.
- [x] ERP implementation explicitly staged behind policy decisions.
- [ ] Owner approves the logical model and first delivery domain.
- [ ] Database and backend stack selected through documented cost/risk review.
- [ ] Migrations and constraints implemented with automated tests.
- [ ] Cross-tenant isolation and concurrent financial operations tested.
