# Diamond Command Dashboard Experience — v1

## Experience objective

Create a distinctive business command environment, not a generic cloud-admin template. The interface prioritizes orientation, decision clarity, keyboard access, mobile use, and domain separation.

## Visual language

- Base: midnight navy `#11152D` and near-black navy `#0B0E20`.
- Accent: diamond gold `#D6A542`, rose `#E98BAF`, cyan `#67E8F9`, white.
- Surfaces use restrained contrast, fine borders, subtle depth, and clear typography.
- Motion is restrained and must respect reduced-motion preferences when added.

## Navigation model

- Command overview is the home destination.
- CRM, ERP, and Smart Invoice are separate workspaces.
- Operations, intelligence, and settings are separate navigation groups.
- Nested navigation is expandable and keyboard operable.
- Global search filters navigation destinations; Ctrl/Cmd+K focuses search.
- Mobile uses an off-canvas navigation with a dismissible scrim.

## Dashboard hierarchy

1. Owner greeting and page context.
2. Product independence notice.
3. Business pulse metrics.
4. Activity trend and priority signals.
5. Separate CRM, ERP, and Smart Invoice workspace entry cards.

## Data integrity

All initial figures are illustrative and labelled as preview data. Never present them as customer records, financial truth, or live analytics. A production data layer must define source, timestamp, currency, aggregation, permissions, and empty/error/loading states.

## Acceptance checklist

- [x] Responsive shell and navigation.
- [x] Nested product menu.
- [x] Search navigation and keyboard shortcut.
- [x] Quick-action navigation dialog.
- [x] Explicit preview-data disclosure.
- [x] No runtime dependency on DR-DK-SAAS-NEW.
- [ ] Real authentication and role enforcement.
- [ ] Persistent multi-user data and audit trail.
- [ ] CRM/ERP/Invoice workflows.
- [ ] Automated accessibility, unit, and end-to-end tests.
- [ ] Production deployment, monitoring, backup and recovery.
