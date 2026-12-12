# T-10 — CRM Duplicate Prevention and Data Integrity

**Status:** Local preview validation; Owner review required.

## Delivered
- Normalize email by trimming surrounding whitespace and case-folding.
- Normalize phone values to digits for formatting-insensitive comparison.
- Treat phone values shorter than seven digits as insufficient for duplicate matching.
- Check email first, then phone, before adding a customer to the in-memory CRM directory.
- Block a duplicate and focus the conflicting form field; no record is added.
- Add six zero-dependency regression tests.
- Remove the duplicate CRM feature bullet from the README and document the new guard.

## Boundaries
- This is a client-side preview safeguard, not an authoritative uniqueness constraint.
- It does not prevent concurrent duplicates across users, devices, organizations or server requests.
- Phone normalization is intentionally simple and is not full international numbering-plan validation.
- No customer data is sent over the network; no database, backend, API, paid service or external dependency is added.
- Production uniqueness must be enforced server-side with organization-scoped database constraints and safe conflict handling.

## Verification
- Automated test command: `node --test tests/crm-identity.test.cjs`.
- JavaScript syntax check: `node --check assets/js/crm-identity.js` and `node --check assets/js/crm-workspace.js`.
- Browser form interaction: NOT TESTED.
- GitHub Actions: NOT RUN. Deployment: NOT PERFORMED.

## Acceptance
- [x] Email comparison is whitespace- and case-insensitive.
- [x] Phone comparison ignores display punctuation.
- [x] Blank and short phone values do not create false duplicate matches.
- [x] Duplicate submissions are blocked before mutating the customer collection.
- [ ] Server-side uniqueness and cross-tenant enforcement remain future implementation work.
