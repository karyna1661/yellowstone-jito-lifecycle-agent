# DEV_RULES

## Metadata
- Status: Active
- Last Updated: 2026-05-30
- Owner: repo maintainer
- Reviewed By: pending
- Source Of Truth: `PROJECT_BRIEF.md`, `PROJECT_UPGRADE_PIPELINE.md`, `docs/specs/phase-1.md`

## General Rules
- Do not refactor unrelated files.
- Do not widen scope beyond the approved phase.
- Keep repo changes minimal and high-signal.
- Prefer explicit infrastructure language over vague AI/product claims.
- Keep public code generic: transaction lifecycle, bundle submission, stream observation, failure classification, agent execution strategy.

## Public Boundary Rules
- Read `docs/PUBLIC_BOUNDARY.md` before changing runtime code, README, architecture docs, logs, or demo copy.
- Do not commit secrets, private keys, endpoint tokens, or real `.env` files.
- Do not introduce private product primitives or private protocol names.
- Do not expose private authorization, eligibility, proof-scoring, market/replay, or deterministic reconciliation schemas.
- If a private concept is needed, translate it into a generic public infrastructure term first.
- Do not use banned concepts from `docs/PUBLIC_BOUNDARY.md` except inside explicit banned-term lists or boundary-review text.

## Collaboration Rules
- Read `docs/specs/ACTIVE_PHASE.md` before implementing.
- Read SEC files before implementing.
- Follow `docs/ORCHESTRATION_PROTOCOL.md` for non-trivial implementation work.
- Run new ideas through `PROJECT_UPGRADE_PIPELINE.md`.
- Update SEC when a decision changes what another collaborator or agent should do.
- Do not assume private planning context is shared unless it is exported into the repo.
- In Phase 2, agent decisions must be deterministic from evidence, auditable, and bounded by policy.

## Orchestration Rules
- Select exactly one approved task file before implementation.
- Give the implementer only the selected task, active phase spec, SEC files, public boundary, and directly relevant source files.
- Run fresh spec compliance review after implementation.
- Run fresh code quality review only after spec compliance passes.
- Do not allow review agents to write fixes; route failed review feedback back to the original implementer.
- Do not accept implementation without public-boundary review.

## Verification Rules
- Do not claim completion without verification.
- Keep proof artifacts aligned with milestone claims.
- Update compactions when major verified state changes.
- Bounty readiness requires real lifecycle logs, not simulated claims.
- Stream-based confirmation is required; RPC polling alone is insufficient for final submission.
- Each implementation phase must pass a fresh public-boundary review before acceptance.
