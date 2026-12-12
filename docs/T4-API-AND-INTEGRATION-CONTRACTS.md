# T-4 — API and Integration Contract Blueprint

**Status:** Proposed interface contract  
**Implementation status:** No API server, routes, authentication middleware, or event transport currently implemented by this specification.

## 1. API boundary

The future ClientFlow API is the only supported boundary between browser clients and business data. The browser must not connect directly to a production database or decide authorization.

Proposed base path: `/api/v1`. This is a naming proposal, not a deployed endpoint.

## 2. Common request requirements

Every authenticated business request must derive actor and organization scope from the verified server session/token. Client-supplied organization IDs are selectors only and must be checked against active membership.

For mutating requests:

- `Idempotency-Key`: required for create, issue, payment, allocation, conversion and other retry-sensitive commands.
- `If-Match` or expected resource version: required for updates to mutable aggregates.
- `X-Correlation-ID`: accepted or generated for tracing; never treated as identity or authorization.
- Content type and payload size are validated.
- Input is schema-validated and normalized server-side.
- Authorization is evaluated on every request and every referenced object.

## 3. Resource surface (proposed)

| Resource | Example route | Primary permissions |
|---|---|---|
| Session / identity | GET /session | authenticated |
| Customers | GET/POST /customers; GET/PATCH /customers/{id} | crm.customer.read/write |
| Leads | GET/POST /leads; POST /leads/{id}/qualify; POST /leads/{id}/convert | crm.lead.* |
| Opportunities | GET/POST /opportunities; POST /opportunities/{id}/stage | crm.pipeline.* |
| Tasks | GET/POST /tasks; POST /tasks/{id}/complete | crm.task.* |
| Invoices | GET/POST /invoices; POST /invoices/{id}/issue | invoice.read/draft/issue |
| Payments | POST /payments; POST /payments/{id}/allocations | payment.record |
| Audit | GET /audit-events | audit.read |
| ERP | deferred | erp.* |

Routes are illustrative. Do not implement a route until its permission, validation, transaction and audit behavior are specified.

## 4. Response envelope

Successful response (illustrative):

```json
{
  "data": {
    "id": "opaque-resource-id",
    "version": 3
  },
  "meta": {
    "request_id": "opaque-request-id",
    "correlation_id": "opaque-correlation-id"
  }
}
```

Error response (illustrative):

```json
{
  "error": {
    "code": "VERSION_CONFLICT",
    "message": "This record changed. Refresh and try again.",
    "field_errors": []
  },
  "meta": {
    "request_id": "opaque-request-id",
    "correlation_id": "opaque-correlation-id"
  }
}
```

Never return SQL errors, stack traces, secret values, internal hostnames or raw provider responses to a client.

## 5. Stable error code catalogue

| HTTP status | Code | Meaning |
|---|---|---|
| 400 | VALIDATION_FAILED | Payload or state transition invalid |
| 401 | AUTHENTICATION_REQUIRED | No valid authenticated session |
| 403 | PERMISSION_DENIED | Actor lacks permission |
| 404 | RESOURCE_NOT_FOUND | Resource absent or intentionally concealed by tenant boundary |
| 409 | VERSION_CONFLICT | Resource version changed |
| 409 | IDEMPOTENCY_CONFLICT | Same key reused with a different request |
| 422 | BUSINESS_RULE_VIOLATION | Domain invariant would be broken |
| 429 | RATE_LIMITED | Request throttled |
| 500 | INTERNAL_ERROR | Unexpected failure; no internals exposed |

## 6. Pagination and filtering

- Use cursor pagination for large or changing datasets.
- Enforce maximum page size server-side.
- Apply organization scope before filtering, sorting or pagination.
- Allowlist sortable/filterable fields; never interpolate raw client query fragments into database statements.
- Return a stable next cursor only when another page exists.
- Search results must respect record-level authorization, not only workspace membership.

## 7. Event contract

T-3 proposed versioned business events. A future event envelope should include:

```json
{
  "event_id": "opaque-event-id",
  "event_type": "crm.customer.created.v1",
  "schema_version": 1,
  "organization_id": "opaque-organization-id",
  "occurred_at": "UTC timestamp",
  "actor_id": "opaque-actor-id",
  "correlation_id": "opaque-correlation-id",
  "data": {}
}
```

- Events contain only the minimum fields needed by approved consumers.
- Consumers deduplicate by event_id and tolerate redelivery.
- Events are emitted only after the originating transaction commits (transactional outbox or equivalent reliable pattern).
- Consumer failure is retried and observable; it must not silently lose a committed business fact.
- No message broker or external integration is selected in this phase.

## 8. Security contract

- CSRF protection for cookie-authenticated state-changing requests.
- Secure, HttpOnly, SameSite cookies where cookie sessions are selected.
- Rate limits on authentication, exports, search and high-risk mutations.
- Strict CORS allowlist; no wildcard credentialed origins.
- Output encoding and contextual escaping for user content.
- Audit denied sensitive actions without logging secrets or unnecessary personal data.
- Export endpoints require explicit permission, bounded scope and audit record.
- Avoid user enumeration in authentication and recovery responses.
- Secrets are supplied through deployment secret management, never committed to the repository.

## 9. Contract acceptance

- [x] Proposed API surface, request controls and error envelope documented.
- [x] Tenant-aware pagination and event delivery requirements documented.
- [x] Security requirements identified without claiming implementation.
- [ ] Owner approves API style and authentication model.
- [ ] OpenAPI specification generated and validated after stack/API decisions.
- [ ] Contract tests verify authorization, idempotency, conflicts and error handling.
