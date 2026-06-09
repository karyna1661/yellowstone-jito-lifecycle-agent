# Phase 0 Boundary Orchestration Compaction

## Upgrade Name

Protected Yellowstone/Jito Hackathon Adapter

## Problem

The repo needs to pursue the Superteam Nigeria Yellowstone/Jito bounty without exposing private upstream product logic. The public submission must satisfy infrastructure judging criteria while remaining a narrow execution adapter and proof surface.

## Current State

Phase 0 is verified for boundary, orchestration, and planning handoff.

Verified artifacts:

- `docs/PUBLIC_BOUNDARY.md`
- `docs/ORCHESTRATION_PROTOCOL.md`
- `docs/plans/hackathon-adapter/`
- `verification/phase-0-proof/2026-05-31-phase-0-boundary-orchestration-proof.md`
- `docs/reviews/2026-05-31-phase-0-boundary-orchestration-review.md`

## What Happened

- Added a public boundary document that frames the repo as a reference execution surface for policy-driven agents on Solana.
- Added a mandatory orchestration protocol for one-task implementer handoffs and fresh reviews.
- Added an eight-task hackathon adapter plan queue.
- Updated SEC files so future agents must read the boundary and orchestration protocol before implementation.
- Aligned `.env.example` with the public Yellowstone env contract.
- Verified sensitive private labels are not present in public markdown, JSON, TypeScript, TSX, or example env files.

## Insight from Work

The public artifact should feel like a platform primitive without revealing the private product. The strongest safe framing is: policy-gated Yellowstone/Jito execution adapter, lifecycle receipt engine, and evidence proof surface.

## Application to Project

Future implementation should build the public adapter in small layers:

1. generic execution policy
2. public architecture contract
3. Yellowstone observation
4. Jito bundle execution
5. lifecycle receipts
6. agent decision loop
7. submission packaging

Each layer must remain generic and pass public-boundary review.

## Architecture Changes

No runtime architecture was implemented. Planning now defines the target public architecture:

```txt
Generic ExecutionPolicy
-> Yellowstone/Geyser NetworkObservation
-> AgentDecision
-> Jito bundle submission
-> LifecycleReceipt
-> EvidencePacket log
```

## Current vs Target Gap

Current:

- boundary and orchestration verified
- task queue exists
- no runtime implementation accepted yet

Target:

- working Jito/Yellowstone stack
- dynamic tips from live/recent evidence
- lifecycle logs for at least 10 real bundle submissions and 2 failures
- visible agent reasoning and state transitions
- public architecture URL and README answers

## Risk

- Overexposure: accidentally publishing private product concepts.
- Over-scoping: building a full product instead of a bounty adapter.
- False intelligence: agent layer becoming deterministic retry theater.
- Weak evidence: logs not being comparable or cross-checkable.

## Decision

Accept Phase 0 boundary/orchestration with follow-ups. Do not start networked Yellowstone/Jito implementation until a single task is selected under `docs/ORCHESTRATION_PROTOCOL.md`.

## Immediate Next Move

Select `docs/plans/hackathon-adapter/task-03-generic-execution-policy.md` as the first implementation handoff unless the owner redirects.

## Resume Context

- Current objective: implement one scoped public adapter task under strict orchestration.
- Last verified state: Phase 0 boundary/orchestration accepted with follow-ups on 2026-05-31.
- Open risks: private concept leakage, decorative policy schema, fake agent intelligence, non-queryable evidence records.
- Exact next decision: confirm Task 03 as the selected implementer task.
- Files that matter: `docs/ORCHESTRATION_PROTOCOL.md`, `docs/PUBLIC_BOUNDARY.md`, `docs/plans/hackathon-adapter/task-03-generic-execution-policy.md`, `docs/specs/phase-0.md`, `docs/BUILD_CONTEXT.md`, `docs/DEV_RULES.md`.
- What not to revisit: the abandoned full-product framing; the public repo must remain a protected execution adapter and proof surface.
