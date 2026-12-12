# T-3 — Access Control, Audit and Data Governance

**Status:** Proposed security and governance baseline  
**Implementation status:** Documentation only. No authentication, authorization enforcement, audit persistence or compliance certification is claimed.

## 1. Authorization model

Use organization-scoped role-based access control (RBAC), with optional workspace scope and explicit record ownership rules.

- A user must have an active Membership in the target Organization.
- Roles grant named permissions; the UI only reflects permissions and is never the enforcement boundary.
- The server must authorize every read, create, update, export, issue, approve and delete operation.
- Deny by default. Unknown roles, missing membership, stale sessions and ambiguous scope are rejected.
- A user may hold more than one role; effective permissions are the union of explicitly granted permissions, subject to deny rules and separation-of-duty constraints.
- High-risk actions require re-authentication or step-up authentication when supported by the selected identity architecture.

## 2. Proposed roles

| Role | Intended responsibility | Default boundary |
|---|---|---|
| Owner | Organization configuration, role assignment, all business domains | Organization |
| Admin | Day-to-day administration, excluding ownership transfer and sensitive security controls | Organization |
| CRM Manager | CRM configuration, customer and pipeline oversight | CRM |
| Sales Agent | Assigned leads, customers, interactions, tasks and opportunities | Assigned records / CRM |
| Finance Manager | Invoice, credit note, payment and finance reporting | Smart Invoice |
| Billing Operator | Draft and issue invoices within approved policy | Smart Invoice |
| ERP Manager | Items, locations, orders and stock policy | ERP |
| Operations Staff | Assigned operational records and permitted stock movements | ERP |
| Auditor | Read-only access to permitted records and audit exports | Explicitly granted scope |

Role names are proposals. Do not automatically grant all roles or assume that a single user should hold every role in production.

## 3. Permission catalogue

Permission identifiers are stable examples for design review; they are not currently enforced.

| Permission | Owner | Admin | CRM Manager | Sales Agent | Finance Manager | Billing Operator | ERP Manager | Operations Staff | Auditor |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| org.settings.manage | ✓ | ✓ | — | — | — | — | — | — | — |
| access.roles.manage | ✓ | Limited | — | — | — | — | — | — | — |
| crm.customer.read | ✓ | ✓ | ✓ | Assigned | — | — | — | — | Scoped |
| crm.customer.write | ✓ | ✓ | ✓ | Assigned | — | — | — | — | — |
| crm.pipeline.manage | ✓ | ✓ | ✓ | Assigned | — | — | — | — | — |
| crm.task.assign | ✓ | ✓ | ✓ | Own | — | — | — | — | — |
| invoice.read | ✓ | ✓ | — | — | ✓ | ✓ | — | — | Scoped |
| invoice.draft | ✓ | ✓ | — | — | ✓ | ✓ | — | — | — |
| invoice.issue | ✓ | Policy | — | — | ✓ | Policy | — | — | — |
| invoice.credit_note.create | ✓ | — | — | — | ✓ | — | — | — | — |
| payment.record | ✓ | — | — | — | ✓ | Policy | — | — | — |
| erp.item.manage | ✓ | ✓ | — | — | — | — | ✓ | — | — |
| erp.stock.adjust | ✓ | Policy | — | — | — | — | ✓ | Policy | — |
| audit.read | ✓ | Limited | — | — | Scoped | — | Scoped | — | Scoped |
| data.export | ✓ | Policy | Policy | — | Policy | — | Policy | — | Policy |

**Policy** means an explicit organization policy and possibly approval are required. **Assigned** means only records within the user's authorized assignment scope. **Scoped** means read-only and limited to explicitly granted domain/record scope. The table is a starting point, not a production-ready authorization matrix.

## 4. Separation of duties

- A person who creates a sensitive payment or credit note should not approve their own action when an approval policy is enabled.
- Role assignment and ownership transfer require a higher-privilege actor and an audit event.
- Invoice issue approval thresholds must be configurable and approved by the Owner.
- Stock adjustments above an approved threshold require a second authorized actor.
- Emergency access must be time-bound, justified, logged and reviewed.

## 5. Audit event minimum

For every security-sensitive or financially significant action, record:

- event_id and schema_version;
- organization_id;
- actor_id and effective role/permission context;
- action and target type/ID;
- occurred_at (UTC);
- outcome (success / denied / failed);
- reason or approval reference when required;
- correlation_id and request_id;
- before/after version references or a carefully minimized change summary.

Do not store passwords, access tokens, full card data, secrets, or unnecessary personal data in audit records. Audit history should be append-only to application roles; corrections are new events, not edits to history. Define retention and export access before implementation.

## 6. Privacy and data governance

- Collect only data needed for a documented business purpose.
- Define data classification, retention, correction, export and deletion rules before production onboarding.
- Restrict personal-data visibility by role and business need.
- Avoid putting personal or financial data into logs, analytics events or cross-domain event payloads unless strictly necessary and approved.
- Define backup encryption, restore testing, incident response and data residency with the selected infrastructure.
- Jurisdiction-specific privacy, tax, invoice and employment requirements need qualified review; this document is not legal advice or a compliance certification.

## 7. Security acceptance checklist

- [x] Organization-scoped authorization principles documented.
- [x] Proposed role and permission catalogue documented.
- [x] Separation-of-duty and audit requirements documented.
- [x] Privacy and operational security decisions called out.
- [ ] Owner approves roles and sensitive permission boundaries.
- [ ] Authentication provider and session policy selected.
- [ ] Server-side authorization tests cover cross-tenant access denial.
- [ ] Audit storage, retention, export and tamper-resistance implemented and tested.
- [ ] Backup, restore, incident response and security review completed.
