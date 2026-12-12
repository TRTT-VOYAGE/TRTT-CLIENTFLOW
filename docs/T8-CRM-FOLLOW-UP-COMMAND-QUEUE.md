# T-8 — CRM Follow-up Command Queue

**Status:** Browser-only interaction slice for Owner review.  
**Data status:** Fictional preview tasks; memory-only; no server or persistence.

## Delivered
- Follow-up queue linked to customer records.
- Owner, due date, priority and lifecycle state.
- Open, Overdue, Completed, Cancelled and All filters.
- Overdue is derived from the due date and current local date.
- Workflow transitions follow the T-3 contract: Open → In Progress → Done, with Cancelled as a separate terminal state.
- Create-follow-up dialog with required title, customer, owner and due date.
- Record values are rendered with textContent; no dynamic record values are interpolated into HTML.
- Seven zero-dependency tests for overdue calculation, filters, valid transitions and invalid/terminal transitions.

## Boundaries
- Seed tasks are fictional.
- New tasks and status changes exist only in current page memory and disappear when the page reloads.
- No notifications, reminders, server audit log, authentication, authorization, tenant isolation, database, API, external service or paid service is added.
- This is not a production task-management workflow.
- TRTT-CLIENTFLOW remains independent from DR-DK-SAAS-NEW.

## Verification
- `node --test tests/crm-followups.test.cjs`: **PASS 7/7** in an isolated local Node.js harness using the committed source and test contents.
- `node --check assets/js/crm-followups.js`: **PASS**.
- Browser, mobile-device and assistive-technology checks: **NOT TESTED**.
- GitHub Actions: **NOT RUN**.
- Deployment: **NOT PERFORMED**.
- Browser, mobile-device and assistive-technology checks: NOT TESTED unless separately evidenced.
- GitHub Actions: NOT RUN.
- Deployment: NOT PERFORMED.

## Acceptance checklist
- [x] Follow-up queue is visible inside CRM.
- [x] Due-date-based overdue derivation is explicit.
- [x] State transitions reject invalid moves.
- [x] New follow-ups can be created in the local preview.
- [x] Preview-only boundary is visible and documented.
- [ ] Server persistence, permission enforcement, notifications and audit storage require a later approved implementation phase.
