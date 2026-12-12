# T-8 — CRM Follow-up Desk

**Status:** Owner review preview slice  
**Implementation boundary:** Browser-only, in-memory sample workflow. No server persistence or authentication.

## Delivered scope

- A dedicated CRM follow-up queue linked to the six fictional sample customers.
- Task creation with customer, title, owner and due date.
- Open, In Progress, Done and Cancelled workflow states.
- Overdue is derived from the due timestamp; it is not stored as a task lifecycle state.
- Filters for All, Open, In Progress, Overdue, Done and Cancelled.
- Completion action for active tasks; completed and cancelled tasks cannot be completed again.
- Customer profile includes a clearly labelled sample interaction timeline.
- Task counts are derived from the in-memory task collection.
- Safe DOM text rendering for user-entered task and customer values.

## Data and safety boundary

- All customer, task and timeline records are fictional preview data.
- Tasks and status changes exist only in the current page memory and disappear on refresh.
- No localStorage, cookies, IndexedDB, network requests, APIs, backend, authentication or external analytics are used.
- No server-side actor identity, organization isolation, authorization or durable audit trail exists.
- A local timeline is illustrative UI content, not a compliance audit record.
- Due dates use the browser's local timezone for display and preview comparisons. Production timezone policy remains an architecture decision.

## Verification

- `tests/crm-operations.test.cjs` covers derived overdue state, terminal states, filters, fallback behavior, summary counts and completion eligibility.
- Test execution must be reported separately from test coverage.
- Browser, mobile, screen-reader and real workflow usability checks are not claimed unless performed.

## Acceptance checklist

- [x] Follow-up task queue and creation flow implemented as local preview.
- [x] Due-date overdue state derived without mutating stored lifecycle status.
- [x] Customer profile sample timeline displayed.
- [x] Preview-only and non-persistent boundaries shown.
- [ ] Owner approves task lifecycle, assignment and timezone policy.
- [ ] Server-side persistence, authorization, tenant isolation, idempotency and audit events implemented and tested before production use.

**Independence:** TRTT-CLIENTFLOW remains a standalone product. No runtime, data, database, deployment or release dependency on `DR-DK-SAAS-NEW`.