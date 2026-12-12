# T-3 — ClientFlow Business Domain Model

**Status:** Architecture proposal for Owner review  
**Scope:** Standalone TRTT-CLIENTFLOW only  
**Implementation status:** Documentation only. No database, API, authentication, or persistence is implemented by this document.

## 1. Design principles

1. **Business concepts have explicit owners.** CRM owns customer relationships and sales work; ERP owns operational resources and fulfilment; Smart Invoice owns commercial documents and payment allocation.
2. **Workspaces are distinct.** They may share the ClientFlow shell and organization identity, but must not become one undifferentiated table or permission bucket.
3. **Stable identifiers, explicit contracts.** Cross-domain references use opaque IDs and versioned contracts, not direct access to another domain's tables.
4. **Truthful financial data.** Amounts carry currency, precision, source, and lifecycle state. Preview figures never become production facts.
5. **Auditability by design.** Important state changes record actor, time, reason, and correlation context.
6. **Affordable operation.** Prefer simple, portable components and avoid mandatory paid integrations until their business value and total cost are approved.

## 2. Organization and identity boundary

| Entity | Purpose | Key relationships |
|---|---|---|
| Organization | Tenant/business boundary | Owns members, workspace configuration and business records |
| User | Human or approved service identity | May belong to multiple organizations through Membership |
| Membership | User's organization membership and status | Links User + Organization; carries assigned roles |
| Role | Named permission bundle | Scoped to an organization and optionally a workspace |
| Audit Event | Append-only record of a security- or business-significant action | References organization, actor, target and correlation ID |

Every tenant-owned record must carry an organization identifier. A request must never infer organization access from a client-supplied ID alone; authorization must verify active membership and record ownership on the server.

## 3. Domain ownership

### CRM workspace

CRM is the system of record for relationship and sales activity.

- **Customer** — a person or business relationship, with lifecycle state and organization scope.
- **Contact** — an individual contact point linked to a customer; store only necessary personal data.
- **Lead** — an unqualified potential relationship, with source and qualification state.
- **Opportunity** — a potential sale with owner, stage, expected close date and optional value/currency.
- **Interaction** — a call, email, meeting or note with actor, timestamp, channel and visibility.
- **Task** — assigned follow-up with due date, priority, status and linked customer/opportunity.

A Customer may have many Contacts, Interactions, Tasks and Opportunities. A Lead may be converted into a Customer/Opportunity through an explicit, auditable operation; conversion must not silently duplicate a customer.

### ERP workspace

ERP owns operational resources and fulfilment. Initial scope should be staged, not implemented all at once.

- **Item** — a product or service catalogue entry, with SKU/code, unit and active state.
- **Location** — a stock or fulfilment location, if inventory is enabled.
- **Inventory Balance** — quantity by item and location; derived from stock movements, not edited as an unexplained number.
- **Stock Movement** — immutable inbound, outbound, transfer or adjustment record with reason and actor.
- **Purchase / Sales Order** — operational commitment with explicit status and line items.

Inventory must not be introduced until units of measure, negative-stock policy, reservation rules, valuation method, and adjustment approval are decided.

### Smart Invoice workspace

Smart Invoice owns invoice documents and payment allocation.

- **Invoice** — issued commercial document with immutable issued snapshot, number, dates, currency, totals and lifecycle state.
- **Invoice Line** — description, quantity, unit, unit price, tax treatment and line total.
- **Credit Note** — adjustment linked to an issued invoice; never rewrite the original issued document.
- **Payment** — recorded receipt with amount, currency, date, method/reference and reconciliation state.
- **Payment Allocation** — amount of a payment applied to an invoice.
- **Tax Profile** — jurisdiction-specific tax configuration, subject to legal/accounting review before use.

An invoice references a customer by stable ID and stores the legally relevant customer/address/tax details as an immutable snapshot at issue time. Customer edits later must not rewrite an issued invoice.

## 4. Relationship overview

```text
Organization
 ├── Membership ── User ── Role
 ├── CRM
 │    ├── Customer ── Contact
 │    │      ├── Interaction
 │    │      ├── Task
 │    │      └── Opportunity
 │    └── Lead ──(audited conversion)──> Customer / Opportunity
 ├── ERP
 │    ├── Item ── Inventory Balance ── Location
 │    ├── Stock Movement
 │    └── Order ── Order Line
 ├── Smart Invoice
 │    ├── Invoice ── Invoice Line
 │    ├── Credit Note
 │    └── Payment ── Payment Allocation ── Invoice
 └── Audit Event
```

The diagram is conceptual. It does not prescribe a physical database schema or imply that these records currently exist in the application.

## 5. Data and integrity rules

- Use opaque, non-sequential identifiers for externally exposed records.
- Store timestamps in UTC; render in the user's selected locale and timezone.
- Store money as integer minor units plus ISO 4217 currency code and defined currency exponent. Never use binary floating-point for financial arithmetic.
- Never sum or compare amounts across currencies without an explicit, timestamped exchange-rate source and conversion policy.
- Quantities use decimal precision defined by the item's unit of measure.
- Enforce organization scoping in every read and write path.
- Use explicit status enums and validated transitions; do not treat arbitrary strings as states.
- Use idempotency keys for retried create/issue/payment operations.
- Preserve issued invoice snapshots and append corrections through credit notes or adjustment records.
- Record provenance for imported or externally supplied data.
- Define retention, export, correction and deletion policies before storing personal or financial data.

## 6. Deliberately deferred decisions

The following require Owner approval and/or jurisdiction-specific professional review before implementation:

- Backend framework, database and hosting provider.
- Organization tenancy strategy and identity provider.
- Tax, invoice numbering, e-invoicing and retention rules for each operating jurisdiction.
- Inventory valuation, units, reservation and negative-stock rules.
- Payment provider, reconciliation and refund handling.
- Data residency, backup objectives, recovery objectives and retention periods.

## 7. Acceptance criteria for this blueprint

- [x] CRM, ERP and Smart Invoice have separate domain ownership.
- [x] Cross-domain relationships use stable references and explicit contracts.
- [x] Tenant ownership and financial integrity rules are documented.
- [x] High-risk and jurisdiction-specific decisions are explicitly deferred.
- [ ] Owner approves the proposed domain boundaries.
- [ ] Physical schema and migrations are designed in a later, separately reviewed slice.
- [ ] Server-side authorization and persistence are implemented and tested in a later slice.
