# T-18 — TRTT UNIVERSE: Spider Web of Love

## Owner reference
The visual direction is based on the repository's second README image, spider web love.jpeg: a Big Bang burst, a crowned golden sun, orbiting planets, a deep starfield and a continuous gold spider-web constellation. The image is a design reference; the application draws a lightweight live scene rather than loading the large portrait image as a full-screen background.

## Product intent
A quiet, live visual layer for the independent TRTT-CLIENTFLOW command experience. It expresses the Owner's Big Bang, Solar System, Universe and golden Spider Web metaphor without turning the dashboard into a game or obscuring business workflows.

## Visual system
- Deep royal-night canvas with restrained diamond-blue stars.
- A brief Big Bang burst and expanding rings near the upper-left sky.
- A crowned golden sun with four understated orbit paths and small planets.
- Golden constellation links across the starfield and between visible, enabled interactive controls.
- Clicking an interactive control sends a soft wave through the background web and a linked pulse through the control constellation.

## Performance and accessibility contract
- No external libraries, fonts, APIs, images, paid services or network requests.
- Canvas is decorative, fixed, pointer-transparent and hidden from assistive technology.
- Device pixel ratio is capped at 1.25; star count is bounded; interactive nodes are capped at 36.
- Animation is capped at 25 frames per second and pauses when the document is hidden.
- Reduced-motion preference renders a static scene and disables animated pulses.
- UI remains usable if Canvas 2D is unavailable; the decorative layer is removed.
- No layout reads occur in the animation loop. Node positions refresh after resize, scroll and DOM changes.

## Truth boundary
CRM is the only currently active product workspace in this build. ERP and Smart Invoice remain planned; the universe illustration does not represent them as connected production systems. Distant stars are decorative and do not claim Meta, ChatGPT or GitHub integrations. No backend, account integration, external platform integration or persistent data connection is added.

## Validation
- Pure constellation graph tests: node --test tests/universe-graph.test.cjs.
- JavaScript syntax checks: node --check assets/js/universe-graph.js and node --check assets/js/trtt-universe.js.
- Browser rendering, real-device performance, touch interaction and screen-reader testing require separate QA and are not claimed by this change.
