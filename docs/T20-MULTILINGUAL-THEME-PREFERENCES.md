# T-20 — Multilingual Interface & Theme Preferences

## Owner direction
Support customers who do not all read English. Bengali and English are first-class choices; Italian is included as a third language for the Italy-facing audience. Keep the language catalogue extensible. Add dark mode and light/system choices; dark remains the default.

## Implementation
- Adds a zero-dependency preference runtime with English, Bangla (বাংলা) and Italian (Italiano) selectors.
- Translates known interface labels and common command-centre strings while leaving untranslated content readable in English rather than inventing translations.
- Applies the chosen locale to the document language and exposes the selected locale for date/number formatting.
- Adds Dark / Light / System theme selection; Dark is default.
- Persists choices locally in this browser using guarded localStorage access. No account sync or server-side profile is implied.
- Uses a MutationObserver to translate newly rendered UI labels and accessible names without changing application data.
- Adds light-theme token overrides and responsive controls for narrow/mobile screens.
- No external translation APIs, analytics, remote fonts, paid services or new dependencies.

## Truth boundary / known limitations
- This is interface localisation, not a promise that every CRM field, user-entered record, exported file, or future feature is fully translated.
- Any string without a verified dictionary entry remains in English.
- Preferences are device/browser-local only; they are not synced across devices.
- RTL languages are not included yet; direction metadata must be added before enabling Arabic or Urdu.

## Validation
- Six focused preference tests are included in `tests/preferences.test.cjs`; execution: NOT RUN.
- JavaScript syntax, browser rendering, screen-reader behaviour, mobile device QA and locale completeness: NOT TESTED.
- GitHub Actions: NOT RUN. Deployment: NOT PERFORMED.
