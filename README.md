# TRTT CLIENTFLOW — Diamond Command Experience

**An independent TRTT-VOYAGE enterprise product.**

TRTT-CLIENTFLOW is developed and released as a standalone product. It is not a skin, fork, module, deployment target, or runtime dependency of `DR-DK-SAAS-NEW`.

## Product direction

A premium, mobile-first business command experience with a distinctive TRTT design language. CRM, ERP, and Smart Invoice may be presented as separate product workspaces under a shared ClientFlow experience, while preserving clear domain and data boundaries.

## Independence rules

- This repository is the sole source of truth for ClientFlow.
- No runtime imports, shared database, deployment coupling, or release dependency on `DR-DK-SAAS-NEW`.
- No copied third-party source without provenance, license, security, and owner approval.
- No paid service, external API, secret, or production integration without Owner approval.
- UI sample figures are clearly labelled as illustrative until connected to verified business data.

## Current implementation

The initial Diamond Command dashboard shell is a dependency-free static front-end:
- responsive navigation and nested product menu;
- command overview with explicitly illustrative metrics;
- local search across navigation destinations, including matching nested destinations;\n- keyboard focus indicators, mobile drawer focus handling, and reduced-motion support;\n- zero-dependency navigation filter regression tests (`node --test tests/navigation.test.cjs`);
- mobile sidebar and accessible controls;
- design tokens separated from layout and components.

## Run locally

Open `index.html` in a modern browser. No build step, package installation, API key, or network service is required.

## Truthful status

This is an interactive front-end foundation, **not a production SaaS backend**. Authentication, authorization enforcement, persistent multi-user data, audit storage, billing, integrations, backend/integration tests and deployment are not implemented or verified yet. The T-2 navigation unit tests were run in an isolated local Node.js harness against the committed navigation source: 5/5 PASS. Browser and assistive-technology checks remain NOT TESTED.

**Owner:** ABU TAHER — TRTT-VOYAGE
