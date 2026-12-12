# T-22 — Universe Home-Hero-Only Scope

## Owner requirement
The TRTT Universe is decorative art for the home hero only. It must not appear or animate on CRM, Customer, Follow-up, Invoice, or any other inner workspace.

## Implementation
- Canvas is created only when the active route is `overview` and the visible Command Center contains `.command-hero`.
- Canvas is appended inside `.command-hero`, never to `document.body`.
- Hero is the positioning/stacking boundary: relative, isolated, clipped, 320px desktop and 220px mobile.
- Canvas is absolute, z-index 0, pointer-transparent and opacity 0.45.
- Hero copy and clock use z-index 10.
- Orbital labels are 10px with subdued opacity and no text glow.
- On route change away from overview, the canvas is removed, animation frame cancelled, ResizeObserver disconnected and hero listeners removed.
- No global pointer/click listeners; pulses are triggered only by a click inside the home hero.
- Reduced-motion preference renders a static scene without animation.

## Scope
Only TRTT-CLIENTFLOW is changed. No coupling to DR-DK-SAAS-NEW. No dependencies, network requests, APIs, paid services, secrets, database changes, Actions or deployment.

## Verification
- GitHub branch read-back: pending.
- Automated tests / JavaScript syntax: NOT RUN.
- Browser route QA (Home → CRM → Customer → Follow-up → Invoice → Home): NOT TESTED.
- Desktop/mobile visual QA: NOT TESTED.
- Actions: NOT RUN. Deployment: NOT PERFORMED.

## Owner review
PR only. No merge performed.
