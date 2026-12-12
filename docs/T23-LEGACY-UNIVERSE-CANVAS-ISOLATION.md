# T-23 — Legacy Universe Canvas Isolation

## Incident
The Owner's mobile CRM screenshot still showed orbital labels and a starfield above the CRM heading after T-22 merged. T-22 had not tested the deployed browser route flow and did not explicitly clean up a legacy canvas left directly under `body`.

## Likely cause and correction
A stale cached copy of the previous fixed-canvas script is a plausible cause; the repository had no cache-busting version on the Universe CSS/JS URLs. This is a hypothesis, not a confirmed browser-network trace.

- Add a T-23 version query to the Universe stylesheet and runtime URLs.
- Load a small, dependency-free route-scope contract before the Universe runtime.
- Permit mounting only on the visible Command Center Home hero, and only while the CRM workspace is not visible.
- Remove every Universe canvas not owned by the active Home hero, including legacy body-level canvases.
- Add CSS fail-closed guards for body-level canvases, CRM descendants and a hidden Command Center.
- Add Node tests for Home-only mounting and canvas ownership.

## Boundaries
- Only TRTT-CLIENTFLOW is changed. No runtime, database, deployment or code coupling to DR-DK-SAAS-NEW or DR-DK-SOVEREIGN-AI-OS.
- AI-OS governance patterns inform the review process only; no private AI-OS source is copied into ClientFlow.
- No new third-party dependencies, APIs, remote assets, secrets or paid services.
- No Actions triggered, deployment performed, merge performed or branch deleted.

## Verification
- Node route-scope tests: PASS (2 tests).
- JavaScript syntax check: pending final local validation.
- GitHub branch read-back and PR diff: pending.
- Browser route QA on the live GitHub Pages site: NOT TESTED.
- Actual Android cache/network behavior: NOT TESTED.
