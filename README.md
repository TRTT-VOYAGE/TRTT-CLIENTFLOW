undefined

## Operational Contract — ClientFlow Product

**System role:** customer-facing CRM/product workspace. ClientFlow is an independent product source of truth; DR-DK SOVEREIGN AI OS may coordinate and prepare changes but is not a ClientFlow runtime dependency.

### Product workflow
- Keep customer, account, lead, opportunity, follow-up and interaction-note behavior within this repository's product boundaries.
- Keep preview/browser-local data clearly distinguished from durable server-side business records.
- Document data fields, validation, ownership, retention and export behavior before introducing persistent customer data or external integrations.
- Preserve keyboard accessibility, mobile behavior, safe rendering and privacy boundaries when changing UI workflows.

### GitOps change lifecycle
Inspect → plan → feature branch → implement → run relevant tests → inspect diff → read back → PR → Owner review/merge → post-merge verification. No direct default-branch writes or automatic merge.

### Input / output contract
- **Inputs:** Owner-approved product requirements, existing UI/domain contracts, test fixtures and documented integration specifications.
- **Outputs:** tested product changes, updated data/UI contracts, regression evidence and a review-ready PR.
- **External services:** authentication, database, billing, messaging, analytics and production APIs remain unconnected or unverified unless separately demonstrated with authorized live tests.

### Quality gates and truthful status
For each feature, state IMPLEMENTED, PARTIAL, PLANNED, NOT TESTED or BLOCKED. Run the repository's relevant Node.js tests and any additional checks required by changed code. Do not describe browser-local preview records as live customer data, or this static front end as production SaaS.

### Owner approval
Owner approval is required before paid services, external APIs, secrets, customer-data migrations, production integrations, deployment, destructive changes or merge. Record test commands/results, commit SHA, changed paths, PR URL and known limitations.
