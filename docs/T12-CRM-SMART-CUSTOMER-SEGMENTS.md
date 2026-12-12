# T-12 — CRM Smart Customer Segments

**Status:** Local interactive preview; Owner review required.

## Delivered
- Add five quick segments: all customers, leads, active accounts, unassigned ownership and communication-preference review.
- Segment counts are computed from the current in-memory customer collection and update after a preview customer is added.
- Segment selection composes with the existing text search and relationship-status filter.
- CSV export uses the same visible result set, so exported rows match the active search, status and segment filters.
- Segment controls expose their selected state through `aria-pressed`, have visible keyboard focus and remain usable on narrow screens.
- Invalid segment keys safely fall back to the all-customer view.
- Preference review means at least one channel remains `unknown`; it is a workflow cue, not legal advice or proof of consent.

## Data and privacy boundaries
- All customer records remain fictional/session-only preview data.
- Segment counts are local calculations, not server-side analytics or business KPIs.
- No persistence, backend, authentication, authorization, network request, paid service or external API was added.
- No GitHub Actions workflow was triggered.

## Verification
- Automated command: `node --test tests/crm-segments.test.cjs`.
- `node --check assets/js/crm-segments.js` — PASS.
- `crm-workspace.js` is loaded by the Node integration test; its syntax and module initialization therefore execute as part of the 10-test run.
- Browser/mobile and assistive-technology testing: NOT TESTED.
- GitHub Actions: NOT RUN. Deployment: NOT PERFORMED.

## Acceptance
- [x] Five quick segments and dynamic counts.
- [x] Segment + search + status filters compose.
- [x] CSV export follows the same filtered result set.
- [x] Keyboard-visible focus and announced selected state.
- [ ] Production persistence, authorization and server-side reporting remain unimplemented.
