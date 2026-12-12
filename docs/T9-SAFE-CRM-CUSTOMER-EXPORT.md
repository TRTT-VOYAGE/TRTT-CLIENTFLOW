# T-9 — Safe CRM Customer Export

**Status:** Local browser export for Owner review.  
**Source data:** Current CRM directory view; sample data remains fictional and in-memory.

## Delivered
- Export the currently filtered customer directory to CSV.
- Stable, explicit column allowlist: ID, customer, contact, email, phone, type, status, owner and updated label.
- UTF-8 BOM and CRLF rows for spreadsheet compatibility.
- Correct CSV quoting for commas, quotes and embedded line breaks.
- Spreadsheet formula-prefix neutralization for cells beginning with whitespace followed by =, +, - or @.
- Export filename includes the local date.
- Empty result sets are rejected with a clear message; no blank CSV is downloaded.

## Boundaries
- This exports only the current in-memory preview directory, including fictional sample records.
- It does not retrieve server data or prove any customer record is real.
- No upload, network request, telemetry, backend, database, external API or paid service is used.
- Exported CSV may contain contact details entered into the current browser session. Users must handle any real data according to their own privacy obligations.
- No hidden/internal fields are exported.

## Verification
- node --test tests/crm-export.test.cjs: test results recorded in the PR after local execution.
- node --check assets/js/crm-export.js: syntax check recorded in the PR after local execution.
- Browser download and spreadsheet-app compatibility: NOT TESTED unless separately evidenced.
- GitHub Actions: NOT RUN. Deployment: NOT PERFORMED.

## Acceptance
- [x] Export uses only an explicit allowlist of customer fields.
- [x] CSV quoting and spreadsheet formula-prefix neutralization are tested.
- [x] Current search/status filters determine the exported rows.
- [x] Export remains local-only and preview-only.
