# ClientFlow Phase 1 — Offline Resource Profile & Scheduler Core

**Status:** IMPLEMENTED IN FEATURE BRANCH — Owner Review Required  
**Architecture reference:** [ClientFlow Hybrid Hardware Resource Architecture](./CLIENTFLOW-HYBRID-HARDWARE-RESOURCE-ARCHITECTURE.md)

## Scope

Phase 1 adds a dependency-free, offline JavaScript core:

- `assets/js/resource-profile.js` normalizes and validates a capability-only resource profile.
- `assets/js/resource-scheduler.js` makes deterministic eligibility decisions against supplied profiles.
- Node's built-in test runner covers profile normalization and routing policy.

The modules expose browser globals and CommonJS exports. They do not probe hardware, start processes, make network requests, persist profiles or execute workloads.

## Fail-closed capability model

Each CPU, memory, GPU, NPU and storage capability uses one of:

- `available`
- `unavailable`
- `unknown`
- `not_probed`

Unknown and unprobed accelerators are never treated as available. GPU eligibility requires a verified runtime. Dedicated VRAM and shared GPU memory remain separate nullable fields.

## Scheduler policy

- Only enrolled, non-cloud nodes can be considered.
- Cloud and paid compute must both be explicitly false in the task policy.
- Restricted data must remain local-only.
- CPU is required for invoice calculations; AI accelerators are not an authority for financial arithmetic.
- Required memory must be present and sufficient.
- No network, provider fallback, cost estimation, cloud adapter or task execution is implemented.

The scheduler returns an eligibility decision only; it is not an executor or production task API.

## Validation

Run from the repository root with Node.js:

```sh
node --test tests/resource-profile.test.cjs tests/resource-scheduler.test.cjs
```

The tests use only Node's built-in `node:test` and `node:assert/strict` modules.

## Explicitly not implemented

- Android/Termux physical hardware probing.
- GPU/NPU runtime discovery or inference.
- Local node enrollment protocol or authentication.
- Backend task API, queue, durable audit or tenant integration.
- Cloud AI API, Cloud GPU, external network calls or paid services.
- Production deployment or activation.

**HUMAN LEADS. AI ASSISTS. GITHUB PROVES.**
