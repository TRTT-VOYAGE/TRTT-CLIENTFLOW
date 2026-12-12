# T-24 — Diamond CRM Experience Foundation

## Objective
Establish a distinct, responsive CRM visual hierarchy before adding more workflow surface area.

## Design basis
- TheRules is the canonical design and governance source.
- Follow the TRTT Family Diamond/Royal Diamond palette and semantic color rules.
- Keep the existing Vanilla HTML/CSS/JavaScript stack and existing CRM behavior.
- Prefer hierarchy, legibility, restrained accents, clear data truth and touch-friendly controls over decorative density.
- Keep the TRTT Universe out of inner pages; no Universe assets or markup are added here.

## Delivered in this batch
- CRM workspace max-width and spacing system.
- Distinct editorial-style CRM masthead with restrained geometric accent.
- More legible local-preview disclosure.
- Clearer directory toolbar and larger touch targets.
- Stronger customer metric hierarchy and responsive two-column mobile grid.
- More legible quick segments and customer directory table.
- Follow-up desk surface, task metrics and action controls.
- Mobile layout rules for narrow phones, contained table scrolling, keyboard focus and reduced motion.

## Data and product boundaries
- CRM data remains fictional/session-only as documented in the existing product contract.
- No backend, database, authentication, authorization, tenant isolation, billing, external API or paid service is introduced.
- TRTT-CLIENTFLOW remains independent from DR-DK-SAAS-NEW.
- No private AI-OS source is copied into this repository.

## Verification
- GitHub branch writes: 3 sequential commits.
- CSS file read-back: pending.
- Automated browser rendering at 360/390/768/1024/1440px: NOT TESTED.
- Android real-device visual QA: NOT TESTED.
- Existing Node test suite: NOT RUN.
- GitHub Actions: NOT RUN.
- Deployment: NOT PERFORMED.

## Acceptance checks for Owner review
- Home-only Universe behavior remains unchanged.
- CRM page has no page-level horizontal overflow at target widths.
- CRM masthead, preview note, metrics, quick segments, follow-up desk and table remain readable.
- Buttons and selectors remain usable by touch and keyboard.
