# ClientFlow Hybrid Hardware Resource Architecture

**Document ID:** DK-CF-HRM-001  
**Status:** PROPOSED — Owner Review Required  
**Product:** TRTT-CLIENTFLOW  
**Architecture mode:** Hybrid (Phone/Edge + Local Compute + Cloud)  
**Runtime status:** NOT IMPLEMENTED  
**Last updated:** 2026-12-17

## 1. Purpose

Define a safe, capability-aware resource architecture for ClientFlow business workloads across:

1. Owner-controlled Android/phone edge devices.
2. Owner-controlled local computers or servers.
3. Separately authorized cloud AI APIs and cloud GPU compute.

The architecture is intended to support CRM, ERP, Smart Invoice, document processing, reporting and future AI-assisted workflows without making ClientFlow dependent on one device or one compute provider.

This document is a design contract. It does not claim that a backend, agent, scheduler, provider, cloud account, GPU, NPU or production integration currently exists.

## 2. Current product baseline and constraints

The current repository describes ClientFlow as an interactive static front-end. Customer records, tasks, opportunities, segments and interaction notes are browser-local; authentication, authorization enforcement, tenant isolation, durable server storage, persistent audit, billing, integrations and production monitoring are not implemented or verified.

Current front-end persistence uses browser storage. Browser-local storage is not a secure server-side database and must not be treated as a production multi-user persistence layer.

The current workspace registry identifies CRM as PREVIEW and ERP and Smart Invoice as PLANNED. The resource architecture must preserve these truthful states.

No AGENTS.md or docs/OWNER-MEMORY-AND-GITHUB-RULES.md was found at the repository root / requested path during this inspection. The repository README's Operational Contract is therefore the available repository-specific guidance for this change.

## 3. Architecture principles

- **Hybrid, not cloud-dependent:** Edge, local and cloud are distinct execution domains.
- **Capability-based routing:** Select a resource only when its required capability is detected and verified.
- **Unknown is not absent:** Missing GPU/NPU/VRAM evidence is reported as UNKNOWN, never inferred to mean hardware absence.
- **Default local / default deny:** Cloud transfer and external providers are disabled unless explicitly authorized.
- **Data minimization:** Resource discovery reports coarse capabilities and capacity, not customer data or device identifiers.
- **Owner control:** Paid services, external APIs, provider activation, production integrations and sensitive data movement require separate Owner approval.
- **No false readiness:** A schema or design document does not prove a running agent, scheduler, hardware accelerator or cloud connection.
- **Auditable execution:** Planned server-side execution must record task ID, selected resource class, policy decision, outcome and timestamps without copying task payloads into diagnostic logs.

## 4. Logical architecture

\`\`\`text
ClientFlow Product Workspaces
  CRM | ERP | Smart Invoice | Reporting
                  |
                  v
       ClientFlow Brain / Task API
                  |
                  v
       Hybrid Resource Manager
       - Task classifier
       - Data classification gate
       - Capability matcher
       - Capacity / health evaluator
       - Authorization gate
       - Scheduler and fallback policy
                  |
       +----------+-----------+
       |          |           |
       v          v           v
    PHONE       LOCAL       CLOUD
    EDGE        COMPUTE     (DISABLED)
    CPU/RAM     CPU/GPU     AI API
    shared GPU  RAM/VRAM    Cloud GPU
       |          |           |
       +----------+-----------+
                  |
                  v
       Result validation + audit
                  |
                  v
       ClientFlow data services
       (future backend; not present)
\`\`\`

The diagram is logical. It does not imply that these services or connections are currently deployed.

## 5. Resource responsibilities

| Resource | Responsibility | Routing notes |
|---|---|---|
| CPU | Business rules, orchestration, validation, lightweight inference and general compute | Always the baseline execution option when supported |
| GPU | Parallel workloads, graphics, image/video operations and compatible model inference | Use only when a verified runtime and sufficient memory exist |
| RAM | Working memory shared by active processes and, on many mobile systems, GPU workloads | Track available headroom; do not confuse total RAM with free RAM |
| Dedicated VRAM | GPU-local memory where hardware exposes it | Record only when a trustworthy source reports it |
| Shared GPU memory | System RAM accessible to an integrated/mobile GPU | Must not be labelled dedicated VRAM |
| NPU / AI accelerator | Supported neural-network operations | Optional capability; require verified device, driver and runtime support |
| Storage | Persistent files, model assets, databases and job artifacts | Separate from volatile RAM; encrypt sensitive production data when backend is implemented |

### Mobile-device rule

Many phones do not expose dedicated VRAM as a separate pool. The Android edge profile must therefore support a null dedicated-memory value and an explicit shared/unknown memory type.

The current Owner test device (Huawei ART-L29N, Kirin 710F, Android 10) has HiAI shared libraries visible, but the supplied shell evidence did not establish a usable NPU device node, executable or working accelerator runtime. Its NPU/GPU acceleration remains **NOT VERIFIED**. Do not claim NPU availability from the presence of HiAI libraries alone.

## 6. Compute domains

### 6.1 Phone / Edge Node

Intended work:
- Mobile ClientFlow access and lightweight user interactions.
- Small validation, formatting and bounded local tasks.
- Optional offline queueing of non-sensitive task metadata.
- Capability reporting initiated by an Owner-approved local agent.

Constraints:
- Battery, thermal state, network availability and memory pressure may reduce capacity.
- No root access is required.
- No broad device inventory, contacts, messages, IMEI, serial number, Android ID, phone number or installed-app inventory may be collected.
- Android system properties must be allowlisted.
- GPU/NPU acceleration is optional and disabled until verified.

### 6.2 Owner-controlled Local Compute

Intended work:
- Larger local model inference where compatible.
- Batch document processing and image workloads.
- CPU/GPU workloads that exceed phone capacity.
- Local development and test jobs.

Constraints:
- Node must be explicitly enrolled by the Owner.
- Advertised capabilities must be probed, not assumed.
- No inbound public listener by default.
- Credentials must be stored outside the repository and protected by the host OS.
- Local node must not receive restricted customer payloads unless the applicable authorization and security controls exist.

### 6.3 Cloud Compute (disabled by default)

Two different service types must remain separate:

- **Cloud AI API:** A hosted model provider performs inference through an external API.
- **Cloud GPU:** A remote compute instance runs an Owner-controlled workload or model.

Neither is active or registered under this proposal. Activation requires a separate Owner authorization that names provider, purpose, data classes, region where relevant, spending limit, duration, credential handling, retention and shutdown conditions.

No automatic cloud fallback is allowed.

## 7. Task routing policy

The scheduler evaluates the following gates in order:

1. Validate task contract and caller authorization.
2. Classify data: public, internal, confidential or restricted.
3. Determine whether task requires local-only processing.
4. Match required capabilities against verified node profiles.
5. Check available memory, CPU/GPU capability, node health, thermal/battery constraints and estimated execution time.
6. Apply Owner authorization and provider policy.
7. Select an eligible resource or return a typed blocked/unavailable result.
8. Validate output before returning it to the requesting workspace.
9. Record a minimal audit event.

### Initial routing matrix

| Workload | Preferred route | Permitted fallback |
|---|---|---|
| CRM CRUD and business rules | Application/server CPU | Queue/retry; no AI required |
| Invoice arithmetic and totals | Deterministic CPU logic | No AI fallback |
| Dashboard aggregation | Application/server CPU | Bounded local computation |
| Small text formatting | Local CPU | Owner-authorized AI only if needed |
| OCR / image processing | Verified local GPU, otherwise CPU if within limits | Cloud only with explicit data and spend authorization |
| Large model inference | Verified local compute | Cloud AI API only after explicit authorization |
| Batch GPU workload | Enrolled local GPU | Cloud GPU only after explicit authorization |
| Restricted customer data | Approved local/private environment only | No cloud route by default |

Business-critical calculations (invoice totals, tax, balances, permissions and financial records) must remain deterministic, validated application logic. An AI model may assist with extraction or explanation but must not be the authority for arithmetic or final ledger state.

### Failure and fallback behavior

- Capability missing: return CAPABILITY_UNAVAILABLE.
- Capacity insufficient: return RESOURCE_CAPACITY_EXCEEDED.
- Node unreachable: return RESOURCE_UNAVAILABLE.
- Authorization missing: return OWNER_AUTHORIZATION_REQUIRED.
- Data policy denies transfer: return DATA_TRANSFER_DENIED.
- Unknown hardware/runtime: do not schedule accelerator-specific work.
- Do not silently retry on a paid or external provider.

## 8. Data and security boundaries

- Resource profiles contain hardware capability and coarse capacity only.
- Task contracts carry references to authorized data, not raw customer payloads in scheduler metadata.
- Customer payloads must not be written to logs, telemetry or GitHub Actions output.
- Never store API keys, access tokens, private keys or credentials in Git, JSON contracts, screenshots or issue comments.
- Do not send customer records, invoices, interaction notes or restricted data to cloud providers by default.
- A future multi-user backend must implement authentication, authorization, tenant isolation, server-side validation, durable storage, audit retention and secure secret management before production customer data is accepted.
- Browser localStorage remains a local preview mechanism, not a secure production data service.
- Any node enrollment must use revocable credentials, least privilege, expiry and replay protection. The specific protocol is intentionally deferred until backend design and threat modelling.

## 9. Contracts

The first machine-readable contracts are:

- [Resource Profile Schema](../../contracts/resource-profile.schema.json)
- [Task Request Schema](../../contracts/task-request.schema.json)

These schemas describe proposed messages only. They are not yet wired to runtime code or validated by a deployed service.

## 10. Proposed module boundaries

Future implementation may introduce these modules after backend architecture is approved:

- resource-profile: capability discovery and normalization.
- task-classifier: task type and data classification.
- resource-policy: privacy, authorization and capability rules.
- resource-scheduler: eligible-node selection and queue policy.
- compute-adapters/android: optional Termux/Android edge adapter.
- compute-adapters/local: enrolled local CPU/GPU adapter.
- compute-adapters/cloud-ai: disabled provider adapter.
- compute-adapters/cloud-gpu: disabled remote-compute adapter.
- execution-audit: minimal, privacy-safe execution records.

No module in this list is claimed to exist as executable code in this PR.

## 11. Implementation phases and gates

| Phase | Deliverable | Exit evidence |
|---|---|---|
| 0 — Architecture | This document and JSON contracts | Owner review; schema parse and contract review |
| 1 — Offline capability model | Pure profile normalization and validation | Unit tests; unknown/partial hardware tests |
| 2 — Local scheduler core | Deterministic routing without network calls | Routing matrix tests; policy-denial tests |
| 3 — Android edge probe | Opt-in, read-only Termux capability report | Physical ART-L29N test; privacy review |
| 4 — Local compute adapter | Explicitly enrolled local node | Authentication, revocation and integration tests |
| 5 — Backend integration | Authenticated task API, queue and durable audit | Tenant isolation, access-control and security tests |
| 6 — Cloud adapters | Cloud AI / Cloud GPU integration | Separate Owner approval, spending cap, data policy and shutdown test |

Phases 3–6 are blocked until their prerequisites and separate authorizations are satisfied. Cloud adapters remain disabled even after code contracts exist.

## 12. Acceptance criteria for this architecture proposal

- [x] Hybrid phone, local and cloud domains are distinguished.
- [x] CPU, GPU, RAM, dedicated/shared VRAM, NPU and storage have separate roles.
- [x] Unknown hardware is not represented as absent.
- [x] Cloud AI API and Cloud GPU are distinct and disabled by default.
- [x] Existing browser-local preview limitations are documented.
- [x] Customer-data and secret boundaries are explicit.
- [x] Deterministic financial logic is kept outside AI authority.
- [x] Future implementation phases have evidence gates.
- [ ] Runtime implementation — NOT IN SCOPE / NOT IMPLEMENTED.
- [ ] Physical Android acceleration verification — NOT TESTED.
- [ ] Local server enrollment — NOT IMPLEMENTED.
- [ ] Cloud provider activation — DISABLED / NOT AUTHORIZED.

## 13. Owner authority and change control

Owner: **ABU TAHER — TRTT-VOYAGE**.

This PR proposes documentation and contracts only. It does not authorize:
- production deployment or release;
- paid API or GPU usage;
- external provider activation;
- transfer of customer data to external services;
- secret creation or storage;
- database migration or destructive changes;
- merge.

Owner review and merge are required. Any later runtime, cloud, data migration or production integration change must have its own scoped authorization and evidence.

**HUMAN LEADS. AI ASSISTS. GITHUB PROVES.**
