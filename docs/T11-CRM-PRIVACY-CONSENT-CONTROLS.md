# T-11 — CRM Customer Privacy and Consent Controls

**Status:** Local preview controls; Owner review required.

## Delivered
- Add explicit email-marketing and SMS-marketing preference states: `unknown`, `granted`, and `withdrawn`.
- New and existing fictional preview customers default to `unknown`; no consent is inferred from having an email address or phone number.
- Add an accessible preference editor to the customer profile.
- Record preference changes only in the current browser session and show the local update timestamp.
- Add a clearly labelled preview-only timeline entry when preferences change.
- Add zero-dependency regression tests for defaults, normalization, state transitions and no-op updates.

## Privacy and evidence boundaries
- A preview state of `granted` is not proof of lawful consent, identity, notice delivery, opt-in wording, source, purpose or jurisdictional compliance.
- No consent evidence, IP address, device identifier, user identity or network request is collected.
- The displayed timestamp is a local preview change time, not an independently verified consent timestamp.
- No preference is persisted after reload; no server authorization or audit log exists.
- Existing CSV export remains a local preview export. No production data-subject export/deletion workflow is claimed.
- Legal basis, channel-specific rules, retention, withdrawal propagation, suppression lists, access control and audit retention require Owner-approved policy and qualified jurisdictional review before production use.

## Verification
- Automated command: `node --test tests/crm-consent.test.cjs`.
- JavaScript syntax checks: `node --check assets/js/crm-consent.js` and `node --check assets/js/crm-workspace.js`.
- Browser/mobile and assistive-technology testing: NOT TESTED.
- GitHub Actions: NOT RUN. Deployment: NOT PERFORMED.
- Paid services / external APIs: NONE ADDED.

## Acceptance
- [x] New customers default to unknown for both marketing channels.
- [x] Invalid states fail closed to unknown.
- [x] Preference changes are session-only and explicitly labelled.
- [x] Unchanged submissions do not rewrite the local update timestamp.
- [ ] Server-side enforcement, evidence retention, export/deletion requests and jurisdictional compliance review remain unimplemented.
