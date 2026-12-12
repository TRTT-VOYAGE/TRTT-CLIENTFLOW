# T-16 — Diamond Command Product Experience

## Outcome
Make the independent TRTT-CLIENTFLOW front-end easier to operate by turning the Command Center into a truthful, CRM-driven starting point. This is a product-experience improvement, not a backend or production-readiness claim.

## Included
- Replace illustrative headline metrics with counts derived from the current CRM preview customer and follow-up records.
- Prioritize overdue follow-ups and show the next actionable CRM items.
- Add direct actions to open CRM, add a customer and create a follow-up.
- Add command-palette shortcuts for the same CRM actions.
- Refresh the dashboard when returning to the Command Center so session changes are reflected.
- Keep ERP and Smart Invoice clearly marked as planned and unavailable.
- Add zero-dependency unit coverage for the dashboard summary model.

## Data truth
All current CRM seed records are fictional. New customers, follow-ups, interaction notes and preference changes remain in browser memory and disappear when the page is reloaded. Dashboard counts are derived from those same local preview objects; they are not production customer metrics, persisted records or server analytics.

## Boundaries
- No backend, authentication, authorization, tenant isolation, database, external API, paid service, secret, CI workflow or deployment is introduced.
- No dependency on DR-DK-SAAS-NEW is introduced.
- No Actions workflow is dispatched.
- Owner retains merge and deployment authority.

## Verification
- Automated dashboard-model tests: recorded in the PR after local execution.
- Existing Node.js test suite: recorded in the PR after local execution.
- JavaScript syntax checks: recorded in the PR after local execution.
- Browser, mobile-device, screen-reader and production integration checks remain manual / NOT TESTED unless separate evidence is added.
