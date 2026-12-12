# TRTT-CLIENTFLOW Independence Boundary

## Decision

TRTT-CLIENTFLOW is a standalone product and repository. It must not depend on, import from, deploy with, or require runtime services from `TRTT-VOYAGE/DR-DK-SAAS-NEW`.

## Allowed relationship

- Product concepts may be compared at a requirements level.
- Shared design principles may be documented independently.
- Any future integration must use an explicitly versioned public contract, be optional, and be approved by the Owner.

## Prohibited by default

- Relative or package imports from another repository.
- Shared production database, auth tenant, storage bucket, environment variables, secrets, or release pipeline.
- CI workflows that dispatch or require Actions in the other repository.
- Copying code or assets without source, license, provenance, security review, and Owner approval.
- Hidden cross-repository build steps.

## Data and deployment isolation

ClientFlow owns its future schema, migrations, secrets, environments, backup/restore policy, and release process. The initial front-end uses static local sample data only. No external API or paid service is configured.

## Change control

Any proposal to cross this boundary must document:
1. business reason and user benefit;
2. contract and versioning strategy;
3. authentication and authorization model;
4. data ownership, privacy, and failure isolation;
5. cost, operational ownership, rollback, and test evidence;
6. explicit Owner approval.

## Current status

Boundary documented and static front-end shell created. Backend isolation, cloud infrastructure, authentication, deployment, and security controls are **NOT IMPLEMENTED / NOT TESTED**.
