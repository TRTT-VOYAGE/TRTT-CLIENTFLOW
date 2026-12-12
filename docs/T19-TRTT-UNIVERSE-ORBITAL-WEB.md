# T-19 — TRTT UNIVERSE: Orbital Worlds & Whole-Web Pulse

## Owner intent
The Owner's PR #18 comment is the design authority: Big Bang, Abu Taher's crowned solar centre, CRM / Invoice / Customer / Follow-up orbiting worlds, a universe of distant decorative stars, and a golden web where touching one button sends a wave through the whole web. The Owner's README image order remains untouched: `My Loving Brother.jpeg` first, `spider web love.jpeg` second.

## What changed
- Four orbit labels now identify CRM, Customer, Follow-up and Invoice.
- CRM, Customer and Follow-up are marked ACTIVE because their local preview workflows exist in this repository.
- Invoice is marked PLANNED. It is not presented as a working billing product.
- A click on a visible connected control creates both a local node pulse and a global centre-origin wave through the background constellation.
- The graph helper now bridges disconnected nearest-neighbour clusters so the control web is connected and a wave can reach every sampled control node.
- The scene remains decorative and pointer-transparent; it does not intercept product interactions.

## Performance and accessibility
- No new dependencies, remote requests, fonts, images, APIs, paid services or backend services.
- Existing bounds remain: max 92 background stars, max 36 visible controls, DPR cap 1.25, 25 FPS cap.
- Existing hidden-tab pause and reduced-motion static mode remain.
- The global wave is short-lived and uses the existing animation loop.

## Truth boundary
This is still a static front-end with fictional/session-only CRM preview data. ACTIVE means the local preview workspace exists, not production SaaS readiness. Invoice remains planned. Distant stars do not claim ChatGPT, Meta or GitHub integration. TRTT-CLIENTFLOW remains independent of DR-DK-SAAS-NEW.

## Validation
- Graph helper tests: `node --test tests/universe-graph.test.cjs` (7 focused tests).
- JavaScript syntax: `node --check assets/js/universe-graph.js` and `node --check assets/js/trtt-universe.js`.
- Browser rendering, real mobile/touch behaviour, screen-reader testing and measured performance: NOT TESTED unless separately evidenced.
- GitHub Actions: NOT RUN. Deployment: NOT PERFORMED.
