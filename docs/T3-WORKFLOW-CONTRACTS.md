# T-3 — Business Workflow and State Contracts

**Status:** Proposed behavior contract; Owner review required  
**Implementation status:** Not implemented. These are specifications, not working workflows or API endpoints.

## 1. Workflow rules

- Every transition has a named actor permission, preconditions, resulting state and audit requirement.
- Invalid transitions fail closed; the UI must not imply success until the server confirms it.
- Mutating commands accept an idempotency key and return a stable result for safe retries.
- Commands carry organization scope, actor identity, request/correlation ID and contract version.
- Read models may be refreshed asynchronously, but financial or permission decisions must use authoritative server-side state.
- A failed downstream notification must not silently roll back a committed business transaction; it must be retried or surfaced as a delivery failure.

## 2. CRM workflows

### Lead qualification and conversion

| From | Command | To | Preconditions |
|---|---|---|---|
| New | Qualify | Qualified | Active CRM membership; required source and contact details |
| New / Qualified | Disqualify | Disqualified | Reason required |
| Qualified | Convert | Converted | Duplicate check completed; target customer/opportunity ownership verified |

Conversion must be atomic from the user's perspective: either the target Customer/Opportunity and conversion audit event are committed, or none are. Repeated submissions with the same idempotency key must not create duplicates.

### Opportunity pipeline

Suggested initial stages: **New → Qualified → Proposal → Negotiation → Won / Lost**.

- Stage changes require permission and an audit event.
- Won requires a recorded outcome and optional linked order/invoice intent; it must not automatically issue an invoice.
- Lost requires a reason.
- Reopening a closed opportunity is a separate permissioned transition with reason.

### Follow-up task

Suggested states: **Open → In Progress → Done**, with **Cancelled** as a separate terminal state.

- Task creation requires a title, owner and organization.
- Due date is stored as a timestamp with timezone context.
- Overdue is a derived condition, not a manually assigned status.
- Completing or cancelling a task records actor and time.

## 3. Smart Invoice workflows

Suggested lifecycle: **Draft → Approved (optional policy) → Issued → Partially Paid → Paid**; **Void** is allowed only under a jurisdiction-approved policy and before/after issue rules are defined. Overdue is derived from due date and outstanding balance, not a replacement for the invoice lifecycle.

### Draft and issue

1. Draft can be edited by an authorized billing role.
2. Validation checks customer snapshot, line calculations, currency, tax profile, dates, numbering policy and required fields.
3. Optional approval policy is evaluated before issue.
4. Issue is an atomic, idempotent operation that assigns the final number and freezes the document snapshot.
5. After issue, edits to legal/financial fields are prohibited; corrections use a credit note or legally valid adjustment path.

### Payment and allocation

- A payment is recorded with its own currency and external reference.
- Allocation cannot exceed the unapplied payment amount or the invoice's outstanding amount.
- Allocation currency must match invoice currency unless an explicit FX settlement policy is approved.
- Reversals are compensating records; do not delete the original payment or allocation history.
- Payment status is derived from allocations and reversals.

## 4. ERP workflows (deferred implementation)

### Stock movement

Suggested movement types: **Receipt, Issue, Transfer, Adjustment**.

- Every movement has item, quantity, unit, source/destination where applicable, reason, actor and timestamp.
- Transfer must create balanced outbound and inbound legs under one transaction.
- Adjustment requires a reason and a configurable approval threshold.
- Inventory balance is derived from posted movements; no silent direct balance edits.
- Reservations and negative-stock behavior remain undefined until Owner approval.

## 5. Cross-domain integration contract

Domains communicate through versioned business events or explicit application service contracts, never by reaching into another domain's private tables.

| Event name | Producer | Consumer (optional) | Minimum payload |
|---|---|---|---|
| `crm.customer.created.v1` | CRM | Invoice / ERP read model | organization_id, customer_id, occurred_at, event_id |
| `crm.opportunity.won.v1` | CRM | ERP / Invoice workflow | organization_id, opportunity_id, customer_id, occurred_at, event_id |
| `invoice.issued.v1` | Smart Invoice | CRM / ERP read model | organization_id, invoice_id, customer_id, currency, total_minor, occurred_at, event_id |
| `invoice.payment.recorded.v1` | Smart Invoice | CRM / Command overview | organization_id, invoice_id, payment_id, allocated_minor, currency, occurred_at, event_id |

Contract rules:

- Include `event_id`, `schema_version`, `organization_id`, `occurred_at`, `actor_id` (where applicable) and `correlation_id`.
- Consumers deduplicate by event ID and tolerate at-least-once delivery.
- Do not include unnecessary personal data, credentials, full payment-card details or secret values.
- Events are facts that already happened, not commands asking another domain to mutate.
- A consumer failure is observable and retryable; it must not create hidden coupling between workspaces.
- Cross-domain events are a future option, not a current integration. No event bus or API exists today.

## 6. Command response contract (conceptual)

A future command response should communicate:

- `status`: accepted / rejected / conflict;
- `resource_id`: stable identifier when accepted;
- `resource_version`: version for optimistic concurrency;
- `correlation_id`: support and trace reference;
- `errors[]`: stable machine-readable code and safe human message on rejection.

Never return secrets or internal stack traces to the client. A conflict must identify that the record changed and allow a safe refresh/retry path.

## 7. Workflow acceptance checklist

- [x] CRM lead, opportunity and task state transitions defined.
- [x] Invoice issue, correction and payment-allocation invariants documented.
- [x] ERP stock movement integrity rules documented; implementation explicitly deferred.
- [x] Cross-domain contracts versioned and data-minimized.
- [ ] Owner approves state names and workflow policies.
- [ ] Legal/accounting review confirms invoice and tax rules for launch jurisdiction.
- [ ] API, persistence, transaction and retry behavior implemented and tested.
