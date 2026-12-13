# T-35 — Relationship Timeline & Interaction History

## Scope

Upgrade the existing customer-profile interaction log from session-only memory to validated browser-local persistence.

## Included

- Call, Email, Meeting and Note event types.
- Customer-linked IDs, summaries (maximum 1,200 characters) and ISO timestamps.
- Newest-first relationship history rendered with DOM text nodes.
- Browser-local save through the existing CRM persistence boundary; failed saves do not report success or retain the new event in memory.
- JSON backup/export/import includes interactions; duplicate event IDs are skipped during merge.
- Persistence schema v3 → v4 migration; v1, v2 and v3 backups remain accepted and migrate while preserving customers, tasks, opportunities, segments and legacy timeline data.
- Validation rejects unknown customers, duplicate IDs, unsupported event types, invalid timestamps and oversized collections.

## Boundaries

- Browser-local only; no server sync, multi-device sharing, authentication, team permissions or cloud database.
- Notes are user-entered records, not immutable audit evidence or proof an interaction occurred.
- Do not enter passwords, payment data or sensitive personal information.
- Existing legacy sample timeline remains distinct and is preserved for backward compatibility.

## Verification

Automated tests, browser/mobile QA, Actions and deployment must be reported exactly as executed.
