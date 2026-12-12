# T-25 — Command Navigation Architecture

## Objective
Give TRTT-CLIENTFLOW an explicit, truthful workspace model and a real workspace switcher without pretending planned products are live.

## Implemented
- Added a dependency-free workspace registry with stable IDs, route ownership, descriptions and availability status.
- Added an accessible workspace switcher in the sidebar with menu semantics, keyboard Escape handling, outside-click dismissal and focus entry.
- Bound the selected workspace label/product descriptor to the current route.
- Disabled planned ERP and Smart Invoice destinations in the switcher; their statuses remain visible as PLANNED.
- Kept the existing route navigation and command palette contracts intact.
- Added focused tests for registry uniqueness, route lookup, planned availability and immutable listing behavior.

## Product truth
- Diamond HQ / Command overview: READY.
- ClientFlow CRM: PREVIEW (local browser/session experience).
- Enterprise ERP: PLANNED.
- Smart Invoice: PLANNED.
- The switcher is navigation UI only. It does not create authentication, multi-tenancy, separate databases or server-side workspace isolation.

## Boundaries
- Only TRTT-CLIENTFLOW is changed.
- No dependency on DR-DK-SAAS-NEW.
- No AI-OS private code copied.
- No third-party dependencies, APIs, backend, paid service, secrets or database changes.
- No Actions triggered, deployment performed, merge performed or branch deleted.

## Verification
- Registry unit tests: added (4); execution status NOT RUN in this environment.
- Browser keyboard/focus/mobile QA: NOT TESTED.
- Full Node test suite: NOT RUN.
- GitHub Actions / deployment: NOT RUN.
