# T-34 — Customer Segmentation Engine

## Scope

Extend the existing T-12 quick-segment baseline into reusable, user-defined customer segments without creating a second customer model or importing the Owner's monolithic v5 application.

## Delivered in this PR

- Preserve the five existing quick segments: all customers, leads, active accounts, unassigned ownership and communication-preference review.
- Build custom segments from 1–5 validated rules.
- Support **ALL** (AND) and **ANY** (OR) rule composition.
- Supported fields: relationship status, owner, customer type, email, phone, email marketing preference and SMS marketing preference.
- Supported operators: exact match and contains; enum fields only allow exact match.
- Validate rule fields, operators, enum values, text lengths, rule count, segment count and duplicate IDs before persistence.
- Save, select and delete custom segments in the existing browser-local CRM workspace.
- Keep custom segments in versioned JSON backup/export and validated non-destructive import/merge.
- Merge imported segments by ID and case-insensitive name without overwriting existing definitions.
- Keep custom segment selection composable with existing search and status filters; CSV export continues to use the same visible result set.
- Render customer-entered values with DOM text APIs; no user-controlled HTML interpolation is introduced.

## Persistence compatibility

- Workspace schema advances from v2 to v3.
- Schema v1 backups migrate to v3 with empty opportunities and custom segments.
- Schema v2 backups retain validated opportunities and migrate with empty custom segments.
- Schema v3 requires both opportunity and segment arrays.
- Custom segments are capped at 50 per browser workspace; each definition is capped at five rules.

## Data and privacy boundaries

- Definitions and customer records remain in this browser's local storage.
- No server, account sync, shared team segments, backend, authentication, authorization, tenant isolation, paid service, external API or new dependency is introduced.
- Local segment counts are computed from the current browser-local records; they are not server analytics or verified business KPIs.
- Do not store sensitive customer data in this preview.

## Verification

- Focused tests added for custom rule validation, ALL/ANY matching, preference matching, unknown segment fallback, v1/v2 migration and invalid/duplicate segment rejection.
- Automated Node tests: **NOT TESTED** in this PR preparation.
- Browser/mobile and assistive-technology QA: **NOT TESTED**.
- GitHub Actions: **NOT RUN**.
- Deployment: **NOT RUN**.

## Acceptance

- [x] Existing T-12 quick segments preserved.
- [x] Custom segment builder supports 1–5 rules and ALL/ANY.
- [x] Definitions persist and survive validated JSON backup/restore.
- [x] Imported segment collisions do not overwrite existing definitions.
- [x] Search, status and segment filters compose.
- [ ] Production persistence, team sharing, authorization and server-side segmentation remain out of scope.

**Status:** Local-first feature implementation prepared for Owner review; tests and browser QA remain unverified.
