# T-5 — CRM Workspace Preview Slice

**Status:** Front-end interaction slice for Owner review  
**Implementation:** Browser-only preview; no server persistence or authentication.

## Delivered

- Dedicated CRM workspace route in the existing ClientFlow navigation.
- Customer directory with name, primary contact, email, status, owner and record ID.
- Case-insensitive search across customer name, contact, email, record ID and owner.
- Status filtering (All, Active, Lead, Inactive), including combined search + status filtering.
- Summary counts derived from the current in-memory customer collection.
- Customer profile dialog with contact and ownership details.
- Add-customer dialog with required name, contact and email validation.
- Semantic table, labelled search/filter controls, keyboard-operable buttons and responsive mobile layout.
- Customer-provided values are inserted into DOM nodes with `textContent`, not interpolated into HTML.

## Data boundary — read carefully

The six initial customer rows are fictional sample records using reserved `.test` email addresses and example phone values. They are not real customer data.

Adding a customer changes only the in-memory array in the current page session. A refresh discards it. No data is sent to a server, browser storage, database, external API or analytics provider.

This slice is **not** production CRM and does not provide:
- authentication or organization/tenant isolation;
- server-side authorization or durable persistence;
- duplicate detection across users or sessions;
- customer edit/archive operations;
- interaction history, tasks, pipeline or notifications;
- import/export, backups, audit storage or integrations.

## Test coverage

`tests/crm-workspace.test.cjs` covers the pure directory filtering contract:
- empty query and All status;
- case-insensitive trimmed search;
- contact, email, record ID and owner search;
- status-only filtering without mutating the source array;
- combined search and status;
- unmatched query.

The test file is committed, but no GitHub Actions workflow was added or run. Test execution status must be recorded separately from test coverage.

## Acceptance checklist

- [x] CRM route opens a distinct workspace view.
- [x] Directory search and status filter are implemented.
- [x] Customer profile details can be opened.
- [x] A preview customer can be added in-memory.
- [x] Preview-only data boundary is visible in the UI and documented.
- [x] Filtering logic has zero-dependency Node test coverage.
- [ ] Node test suite executed and result recorded.
- [ ] Browser, keyboard-only, screen-reader and mobile-device checks completed.
- [ ] Backend, authentication, tenant isolation and persistence implemented in a later approved phase.

## Owner review notes

This is the first functional CRM front-end slice, not a production data workflow. Before adding persistence, approve the backend/database/identity choices and implement tenant isolation, validation, audit and concurrency protections from T-3/T-4.
