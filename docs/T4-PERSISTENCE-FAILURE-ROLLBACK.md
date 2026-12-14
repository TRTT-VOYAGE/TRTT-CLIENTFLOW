# T-4 — Browser Storage Failure Rollback

**Scope:** Browser-local CRM preview only.  
**Production status:** NOT PRODUCTION-READY. Server persistence, authentication and cloud backup remain unimplemented.

## Defect addressed

Several CRM actions changed in-memory records and displayed a success message even when browser storage rejected the save (for example, because storage was unavailable or quota was exhausted). This could make the screen show a change that would disappear after reload.

## Change

- Adds `assets/js/crm-mutations.js`, a small transaction helper that applies a mutation, persists it, and invokes rollback when persistence returns false or throws.
- Customer creation now restores the prior customer list and timeline when save fails.
- Communication-preference changes now restore the previous preference values and timeline when save fails.
- Follow-up creation now restores the previous task list when save fails.
- Follow-up status changes now restore the previous status and re-render the task list when save fails.
- The helper is loaded before the CRM workspace script.
- Existing rollback handling for segment changes, opportunity changes, imports and interactions was retained.

## Tests

Run locally from the repository root:

```bash
node --test tests/crm-mutations.test.cjs
```

The five tests cover successful persistence, a false persistence result, a thrown storage error, a partially applied mutation that throws, and missing callbacks.

## Manual browser acceptance

With browser storage forced to reject writes, verify each action below leaves both the UI and in-memory data unchanged:

1. Add a customer.
2. Change communication preferences.
3. Create a follow-up.
4. Start, complete or cancel a follow-up.

Then restore storage and verify each action saves normally. Also verify the existing JSON backup/export path remains available.

## Evidence boundary

- The isolated mutation-helper test harness was executed locally: **5/5 PASS**.
- The repository's committed Node test command was **NOT RUN against a full checkout**.
- Browser/manual quota simulation: **NOT TESTED**.
- No GitHub Actions workflow, paid runner, external API, database or production service was used.
- No production readiness or bug-free guarantee is claimed.
