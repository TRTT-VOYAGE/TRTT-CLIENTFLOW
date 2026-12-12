<div align="center">

<img src="My%20Loving%20Brother.jpeg" alt="TRTT-CLIENTFLOW — My Loving Brother" width="100%">

</div>

# TRTT CLIENTFLOW — Diamond Command Experience

**An independent TRTT-VOYAGE enterprise product.**

TRTT-CLIENTFLOW is developed and released as a standalone product. It is not a skin, fork, module, deployment target, or runtime dependency of `DR-DK-SAAS-NEW`.

## Product direction

A premium, mobile-first business command experience with a distinctive TRTT design language. CRM, ERP, and Smart Invoice are separate product workspaces under one coherent ClientFlow experience, with clear domain and data boundaries.

## Independence and cost rules

- This repository is the sole source of truth for ClientFlow.
- No runtime imports, shared database, deployment coupling, or release dependency on `DR-DK-SAAS-NEW`.
- No copied third-party source without provenance, license, security, and Owner approval.
- No paid service, external API, secret, or production integration without Owner approval.
- No GitHub Actions workflow is required for the current static front-end.
- Preview records are never represented as verified business data.

## Current implementation

- Responsive Diamond Command navigation and nested product menu.
- Live local clock and elapsed browser-session timer.
- In-session activity stream that records actual navigation events in this browser tab.
- Explicit connection and implementation status: local front-end active; server, authentication and live business data not connected.
- Independent CRM customer workspace preview with search, status filtering, actionable quick segments (leads, active accounts, unassigned ownership and unrecorded communication preferences), in-memory add-customer flow, safe filtered CSV export, duplicate-prevention checks and session-only communication preference controls.
- CRM follow-up command queue with due-date-derived overdue state, owner/priority, workflow transitions and session-only task creation.
- Keyboard navigation, focus-visible styling, mobile drawer handling and reduced-motion support.
- Zero-dependency Node.js tests for navigation, CRM filtering and session utilities.

## Run locally

Open `index.html` in a modern browser. No build step, package installation, API key, or network service is required.

## Truthful status

This is an interactive static front-end, **not a production SaaS backend**. The clock and activity feed are live only within the local browser session. CRM preview records are fictional and newly added records are not persisted. Authentication, authorization enforcement, tenant isolation, durable storage, audit persistence, billing, integrations, server-side business metrics, production deployment and monitoring are not implemented or verified.

**Owner:** ABU TAHER — TRTT-VOYAGE
