# Phase 0: Hackathon Foundation

## Status
`Verified`

Allowed values:
- `Roadmapped`
- `Spec Written`
- `Approved`
- `Implementing`
- `Verified`

## Summary
Establish the public, IP-safe repo foundation for the Yellowstone/Jito lifecycle-agent bounty submission.

## Bounty Source
- Listing: Advanced Infrastructure Challenge - Build a Smart Transaction Stack by Superteam Nigeria.
- Region: Nigeria-only.
- Prize pool: 5,000 USDG total.
- Final deliverables require open-source code, setup instructions, a separately hosted public architecture document, 10 real bundle submissions, at least 2 failure cases, and README answers to the three official network questions.

## Phase Goal
Create the execution contract, architecture framing, docs, environment boundaries, and starter code needed to build the bounty stack without leaking private product semantics.

## Why Now
The bounty requires open-source code and a public architecture document. The repo must separate public execution infrastructure from private decision/reconciliation IP before implementation starts.

## Non-Goals
- implementing the full Yellowstone stream client
- implementing Jito bundle submission
- producing real lifecycle logs
- exposing private intent, authorization, proof, market, or replay semantics
- building a dashboard before the lifecycle stack works

## Scope
- Rewrite Project OS docs for this bounty repo.
- Lock public/private boundaries.
- Add a binding public boundary document and isolated implementation task queue.
- Define phase sequence and task board.
- Keep README and `docs/architecture.md` generic and bounty-ready.
- Preserve `.env.example` without secrets.
- Maintain base TypeScript types for public demo intents, receipts, observations, and decisions.

## Interfaces / Contracts
- Public demo intent:
  - `intentId`
  - `signer`
  - `memoReference`
  - `createdAt`
- Public lifecycle receipt:
  - signature
  - stage timestamps
  - stage slots
  - tip lamports
  - reference match status
  - optional classified failure
- Public agent contract:
  - observation
  - network-state interpretation
  - decision
  - reason

## Implementation Guardrails
- Open source the mechanism, not private meaning.
- Use generic names: `intentId`, `expectedReference`, `memoReference`, `lifecycleReceipt`.
- Do not introduce private domain terms into public source, docs, logs, or architecture diagrams.
- Do not hardcode tip values as final logic. Temporary defaults must be marked as scaffolding only.
- Keep AI logic separate from transaction construction and failure classification.

## Scope Boundaries
- In scope:
  - docs/process conversion from starter to bounty repo
  - architecture and public README framing
  - base public type definitions
  - starter agent decision skeleton
- Out of scope:
  - private product protocol implementation
  - real key management beyond `.env.example`
  - production deployment infrastructure
  - frontend dashboard

## Implementation Plan
- Replace imported template defaults with real bounty execution context.
- Update `PROJECT_UPGRADE_PIPELINE.md` with hackathon intake decisions.
- Update `PROJECT_PHASE_BACKLOG.md` with deferred future phases.
- Update SEC files: `BUILD_CONTEXT`, `PHASE_RULES`, `NEXT_STEPS`, `TASK_BOARD`, `DEV_RULES`, `SEC.json`.
- Add `docs/PUBLIC_BOUNDARY.md` to define the protected public adapter boundary.
- Add `docs/ORCHESTRATION_PROTOCOL.md` to define the mandatory implementer/reviewer flow.
- Add `docs/plans/hackathon-adapter/` with isolated implementation task files for later handoff.
- Keep `README.md` and `docs/architecture.md` aligned with public-safe positioning.

## Acceptance Criteria
- Active phase points to this spec.
- Project brief names the Yellowstone/Jito lifecycle-agent mission.
- Upgrade pipeline records what is `BUILD NOW`, what is deferred, and what is rejected for public repo scope.
- SEC files no longer contain starter-example language.
- Private primitives are explicitly blocked from public implementation.
- Official bounty metadata, deliverables, README questions, and AI decision options are reflected in planning docs without starting runtime implementation.
- `docs/PUBLIC_BOUNDARY.md` defines allowed public terms, banned private terms, safe demo claims, and review gates.
- `docs/ORCHESTRATION_PROTOCOL.md` defines one-task implementer handoff, fresh reviews, and no reviewer-authored fixes.
- Hackathon adapter task files are decomposed into isolated, testable implementation blocks.

## Verification Evidence Required
- `git status --short` shows expected documentation edits only for this milestone.
- Source-level review confirms no private domain terms were introduced into public docs beyond generic safety warnings.
- Future implementation can proceed from `docs/NEXT_STEPS.md` without relying on chat history.

## Test Plan
- Documentation consistency check:
  - `docs/specs/ACTIVE_PHASE.md` points to `docs/specs/phase-0.md`.
  - `docs/SEC.json` matches active phase and SEC file status.
  - `docs/TASK_BOARD.md` current tasks match `docs/NEXT_STEPS.md`.
- Public-boundary check:
  - no secrets or private product schemas are present.
  - bounty framing remains generic: Yellowstone, Jito, lifecycle, failure classification, agent execution strategy.
- Bounty-alignment check:
  - README question 2 explains why `finalized` should not be used for time-sensitive blockhash fetching.
  - Phase 5 packaging requires a separately hosted public architecture document and real lifecycle logs.
- Planning check:
  - `docs/PUBLIC_BOUNDARY.md` exists.
  - `docs/ORCHESTRATION_PROTOCOL.md` exists.
  - `docs/plans/hackathon-adapter/README.md` lists the implementation task order.

## Senior Review Gate
- Review standard: findings-first, scope discipline, proof required.
- Block if public docs expose private intent/reconciliation semantics.

## Risks
- Complexity: overbuilding a platform instead of a bounty demo.
- Drift: allowing private product language to leak into the public repo.
- False confidence: accepting scaffold decisions as working infrastructure before real submissions exist.

## Approval
- Requested by: project owner
- Approved by: project owner
- Approval date: 2026-05-30

## Verification Status
- Reviewer: OpenCode
- Review date: 2026-05-31
- Evidence:
  - `verification/phase-0-proof/2026-05-31-phase-0-boundary-orchestration-proof.md`
  - `docs/reviews/2026-05-31-phase-0-boundary-orchestration-review.md`
- Recommendation: `Accept With Follow-Ups`
