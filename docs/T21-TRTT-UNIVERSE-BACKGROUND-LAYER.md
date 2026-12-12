# T-21 — TRTT Universe Background Layer & Mobile Fade

## Problem
The decorative Universe canvas could visually compete with dashboard copy, including the “Know what needs attention” heading. The canvas was a fixed z-index layer without an explicit foreground stacking context for the application.

## Changes
- Establish `.app-shell` as the foreground stacking context above the decorative canvas.
- Keep the canvas pointer-transparent and lower its opacity to 0.55.
- Fade the Universe toward the bottom with a CSS mask; on screens up to 700px, the visible sky fades out by 220px.
- Move the mobile solar system to a compact 220px sky region and reduce its orbit radii.
- Make orbital labels smaller, softer and backed by a subtle translucent dark plate; remove their bright text glow.
- Soften the Sun/crown glow so it does not compete with foreground text.
- Preserve reduced-motion handling and the existing zero-dependency canvas implementation.

## Scope and boundaries
- Only `TRTT-CLIENTFLOW` is changed; it remains independent from `DR-DK-SAAS-NEW`.
- No new dependencies, APIs, remote assets, paid services, secrets, backend changes or database changes.
- No Actions were triggered and no deployment was performed.

## Verification
- GitHub read-back of both changed CSS/JS files and this document: PASS (contents and blob SHAs re-fetched from the feature branch).
- JavaScript syntax / automated tests: NOT RUN.
- Browser visual QA at 360px, 390px, 768px, 1024px and 1440px: NOT TESTED.
- Actual mobile device, screen reader and measured performance: NOT TESTED.
- GitHub Actions: NOT RUN. Deployment: NOT PERFORMED.

## Owner review
Prepared for Owner review only. No merge performed.
