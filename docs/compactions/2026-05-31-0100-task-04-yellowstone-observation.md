# Task 04 Yellowstone Observation Compaction

## Upgrade Name

Server-Only Yellowstone Observation Scaffold

## Problem

The public bounty repo needs Yellowstone/Geyser observation contracts before runtime stream integration, but Phase 0 must not connect to providers, add SDK dependencies, expose secrets, or allow observation code to become policy or agent logic.

## Current State

Task 04 is accepted.

Verified artifacts:

- `src/solana/yellowstone.provider-env.server.ts`
- `src/solana/yellowstone.observation.server.ts`
- `test/harness/yellowstone.provider-env.contract.ts`
- `test/harness/yellowstone.observation-normalizer.contract.ts`
- `verification/phase-0-proof/2026-05-31-task-04-yellowstone-observation-proof.md`
- `docs/reviews/2026-05-31-task-04-yellowstone-observation-review.md`

## What Happened

- Added a server-only Yellowstone provider env contract.
- Added safe provider status output that reports availability and partial configuration without emitting endpoint tokens.
- Added `NetworkObservation` normalization for mocked slot, leader, transaction, and account payloads.
- Added an observation buffer and `AgentObservationFrame` projection for bounded read-only downstream consumption.
- Sanitized token-like payload fields before producing raw payload references.
- Ensured unsupported transaction statuses do not become false commitment signals.
- Verified the code with TypeScript and task-specific harnesses.
- Completed fresh spec and quality reviews with final `Accept` decisions.

## Insight from Work

Observation must remain descriptive only. It can report slots, leaders, transaction signatures, account keys, program ids, commitments, and raw payload references, but it must not decide retries, tips, policy gates, congestion, failures, or execution outcomes.

## Application to Project

Future Yellowstone/Geyser integration should plug provider stream payloads into the existing normalizer rather than mixing stream transport with policy, agent, Jito, or lifecycle classification logic.

## Architecture Changes

The public architecture now has an accepted non-networked observation scaffold:

```txt
Yellowstone/Geyser payload
-> NetworkObservation
-> AgentObservationFrame
```

This is not a live stream client yet.

## Current vs Target Gap

Current:

- Phase 0 boundary/orchestration verified
- Task 02 architecture accepted
- Task 03 execution policy accepted
- Task 04 Yellowstone observation scaffold accepted
- no live Yellowstone/Geyser stream client
- no Jito bundle submission
- no lifecycle receipts from real submissions

Target:

- live Yellowstone/Geyser stream with reconnect/backpressure behavior
- Jito bundle construction and submission
- dynamic tips from live/recent evidence
- lifecycle logs for at least 10 real bundle submissions and 2 failures
- visible agent reasoning and state transitions
- public architecture URL and README answers

## Risk

- Scope drift: starting networked Yellowstone or Jito work while the active phase still points at Phase 0.
- Layer leakage: observation code importing policy, agent, Jito, lifecycle failure, retry, or tip logic.
- False evidence: treating mocked observation normalization as live stream proof.
- Secret leakage: logging endpoint tokens or raw provider credentials.

## Decision

Accept Task 04 as non-networked Phase 0 scaffolding.

Do not start Task 05 Jito execution under the current Phase 0 scope. Select and activate the next phase before networked provider/runtime implementation.

## Immediate Next Move

Select the next active phase explicitly. If moving to Phase 1, update `docs/specs/ACTIVE_PHASE.md`, `docs/SEC.json`, and SEC continuity docs before implementing live Yellowstone/Geyser client behavior.

## Resume Context

- Current objective: transition from accepted Phase 0 scaffolding to an explicitly selected runtime phase.
- Last verified state: Task 04 accepted on 2026-05-31 with `npm run check`, both Yellowstone contract harnesses, fresh spec review, and fresh quality review passing.
- Open risks: private concept leakage, observation layer making decisions, fake live evidence claims, provider token leakage, networked work under the wrong phase.
- Exact next decision: choose whether to activate Phase 1 Yellowstone/Geyser client work or pause before runtime implementation.
- Files that matter: `docs/specs/ACTIVE_PHASE.md`, `docs/specs/phase-1.md`, `docs/SEC.json`, `docs/NEXT_STEPS.md`, `docs/TASK_BOARD.md`, `docs/ORCHESTRATION_PROTOCOL.md`, `docs/PUBLIC_BOUNDARY.md`, `src/solana/yellowstone.observation.server.ts`, `src/solana/yellowstone.provider-env.server.ts`.
- What not to revisit: the abandoned full-product framing; the public repo remains a protected execution adapter and proof surface.
