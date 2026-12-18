# Six-Hub CRM Product Interface — TRTT-CLIENTFLOW

**Hub:** CRM Product  
**Canonical repository:** `TRTT-VOYAGE/TRTT-CLIENTFLOW`  
**Authorization:** `TRTT-GUP-SPIDER-WEB-ECOSYSTEM-002`  
**Status:** Documentation contract only; no product runtime or data integration changed.

## 1. Product ownership

TRTT-CLIENTFLOW owns its CRM product source, user interface, domain behavior, data contracts and product runtime. It remains an independent product source of truth.

The current README describes an interactive static front-end with browser-local preview data. It explicitly does not claim a production SaaS backend, durable server-side CRM records, authentication, tenant isolation or server-synced audit history. Those limitations must remain visible until independently implemented and verified.

## 2. Six-hub relationship map

| Hub | Repository | Relationship to ClientFlow |
|---|---|---|
| Governance | [TheRules](https://github.com/TRTT-VOYAGE/TheRules) | Supplies policy, privacy and evidence requirements |
| Factory / OS-AI | [DR-DK SOVEREIGN AI OS](https://github.com/TRTT-VOYAGE/DR-DK-SOVEREIGN-AI-OS) | May prepare scoped engineering plans and PRs |
| Discovery | [Discovery Hub](https://github.com/TRTT-VOYAGE/TRTT-VOYAGE-DISCOVERY-HUB) | Lists public repository metadata and evidence links |
| CRM Product | This repository | Owns CRM UI, domain logic and product behavior |
| Publishing | [TRTT Voyage Publishing Website](https://github.com/TRTT-VOYAGE/TRTT-Voyage-Publishing-Website) | Separate editorial and publishing workspace |
| Presentation | [Blogger Theme Design Center](https://github.com/TRTT-VOYAGE/TRTTVOYAG-BLOG-THEME-DESIGH-TEST-AND-DAILY-UPDATE-CENTER) | Separate presentation/theme workspace |

These links represent portfolio navigation and responsibility only. They do not establish technical dependencies.

## 3. Safe Factory / GUP handoff

The Factory may prepare a ClientFlow change proposal using:
- Public repository identity and current source commit.
- Public README, repository instructions, contracts, schemas and documented tests.
- A bounded task scope and an explicit Owner authorization reference.
- Source-backed dependency evidence, if any.

A proposal must identify the exact product paths, expected behavior, data/privacy impact, acceptance criteria, rollback considerations and PR evidence. ClientFlow remains responsible for product implementation and product-specific validation.

## 4. Customer-data boundary

- Do not export customer, lead, account, opportunity, follow-up or interaction-note records to OS-AI, Discovery, Publishing, Presentation or public governance artifacts.
- Do not copy browser-local preview records into a shared database or external service without a separate approved architecture and Owner authorization.
- Keep secrets, authentication material and connected-account data out of public docs, logs and PRs.
- Treat browser-local activity and notes as session/local application data, not immutable audit evidence.
- Any future API/database relationship requires an explicit data contract, least-privilege access, retention rules, audit design and separate verification.

## 5. Evidence states

Use `IMPLEMENTED`, `PARTIAL`, `PLANNED`, `NOT TESTED`, `NOT VERIFIED` or `BLOCKED` as appropriate. Do not infer backend readiness, production CRM status or a shared runtime from a README, screenshot, directory entry or open PR.

Under authorization `TRTT-GUP-SPIDER-WEB-ECOSYSTEM-002`, no tests, CI, workflow dispatch or runtime checks are run. Record **NOT RUN — OWNER INSTRUCTION**.

**HUMAN LEADS. AI ASSISTS. GITHUB PROVES.**
