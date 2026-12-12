# T-33 — Customer-linked Sales Pipeline

## Delivery
A local-first opportunity tracker is integrated into the existing ClientFlow CRM workspace. It uses the CRM's customer IDs and the same validated browser persistence and JSON backup contract; it does not create a second lead store.

## Opportunity contract
- Required: unique ID, existing customer ID, title, stage, currency and non-negative finite amount.
- Stages: Qualification, Discovery, Proposal, Negotiation, Won, Lost.
- Currencies: BDT, EUR, USD. These are labels only; no exchange rates or conversions are applied.
- Optional expected close date and owner.
- Orphan customer references, duplicate opportunity IDs, unsupported stages/currencies, invalid dates and out-of-range amounts are rejected by the persistence normalizer.

## Backup compatibility
- Persistence schema is version 2.
- Version 1 backups remain importable and migrate to an empty opportunities collection.
- Version 2 backups require an opportunities array.
- Import merges by opportunity ID and preserves existing records on collision.
- The complete merged candidate is validated before state is committed.

## Product and security boundary
- All opportunity data remains in this browser's local storage.
- No login, server, cloud sync, tenant isolation, billing, or live revenue forecast is provided.
- User-supplied values are rendered with DOM text nodes/textContent in this module.
- This module does not reuse the separate HTML fragment modules or their unvalidated localStorage keys.

## Verification
- Added persistence tests for v1 migration, valid customer-linked opportunities, and orphan/duplicate/invalid opportunity rejection.
- Runtime tests and browser QA: NOT TESTED in this delivery.
- GitHub Actions, deployment and external services: NOT RUN.
