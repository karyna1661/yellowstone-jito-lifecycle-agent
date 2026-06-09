# Project Upgrade Pipeline

This document is the intake and phase-gating policy for the project.

Its job is simple:

1. filter every raw idea before it affects the build
2. map accepted ideas to the correct phase
3. block implementation unless the active phase has an approved spec

## Core Rule

Before anything enters planning or implementation, ask:

> Does this improve the project in a way that belongs to the current capability sequence?

If not, it does not get built now.

## Non-Negotiable Operating Rule

No planning or implementation starts directly from raw ideas.

Every idea, brainstorm, outside suggestion, research note, user request, or LLM proposal must pass through this pipeline first.

## Intake Filter

Run every idea through these questions in order:

1. What concrete project problem does this solve?
2. Does the project currently have this problem?
3. Is this a current-phase problem or a future-phase problem?
4. Which phase owns this capability?
5. What breaks if we add it too early?
6. Does the active phase already have an approved spec?

If the answer to 6 is no, stop and refine the spec before implementation.

## Decision Outcomes

Every intake ends in exactly one outcome:

- `BUILD NOW`
- `DEFER TO PHASE 0`
- `DEFER TO PHASE 1`
- `DEFER TO PHASE 2`
- `DEFER TO PHASE 3`
- `DEFER TO PHASE 4`
- `DEFER TO PHASE 5`
- `DEFER TO PHASE 6`
- `DEFER TO PHASE 7`
- `REJECT`

## Phase Gating Rule

The roadmap is a capability unlock sequence, not a feature buffet.

Before implementation:

1. confirm the active phase
2. confirm no earlier phase gap blocks it
3. confirm `docs/specs/phase-x.md` exists
4. confirm the phase status is `Approved`
5. only then implement

If any of the above is false:

- stop implementation
- refine or write the phase spec
- do not patch around the process

## Current Hackathon Upgrade Pipeline Report

This report converts the Solana transaction infrastructure bounty plan into repo-safe Project OS decisions. It is the public execution contract for the hackathon build.

### Upgrade Name
Public Yellowstone/Jito Lifecycle-Agent Stack

### Problem
The bounty requires a working open-source transaction stack that observes Solana network state, submits Jito bundles, tracks transaction lifecycle stages, classifies failures, and demonstrates one real AI operational decision. The repo must prove infrastructure depth without exposing private product primitives.

### Listing Metadata
- Listing: Advanced Infrastructure Challenge - Build a Smart Transaction Stack by Superteam Nigeria.
- Status at intake: submissions open; Nigeria-only regional listing.
- Prize pool: 5,000 USDG total, split 2,500 / 1,500 / 1,000 USDG.
- Winner announcement target: July 13, 2026.
- Infrastructure support: SolInfra credits for RPC, Yellowstone gRPC, premium tooling, and technical support.

### Current Phase Relevance
This belongs in Phase 0 first because the public/private boundary, architecture, and repo operating contract must be locked before any code can be safely implemented.

### Application to Project
The public project will implement a generic execution adapter:

```txt
Yellowstone/Geyser observation
-> policy-driven execution agent
-> Jito bundle submission
-> lifecycle tracker
-> failure classifier
-> finality-aware receipt/log
```

The internal/private layer remains outside this repo. The public stack may later be consumed by private systems, but it must not expose private intent semantics.

### Risk If Added Too Early
- Complexity: building Jito/Yellowstone code before the public boundary is defined could leak private concepts into names, logs, and schemas.
- Workflow drift: treating the bounty repo as the full product would widen scope beyond a narrow execution adapter.
- False confidence: impressive docs without real lifecycle logs would not satisfy judges.

### Decision
- BUILD NOW for Phase 0 docs, repo contract, architecture, and base public types.
- BUILD NOW in Phase 1 for a thin Jito actuator that acts once on pre-resolved inputs and does not import observation or agent logic.
- DEFER TO PHASE 2 for live Yellowstone/Geyser stream transport hardening.
- DEFER TO PHASE 3 for lifecycle tracking and failure classification.
- DEFER TO PHASE 4 for agent reasoning over failure and tip intelligence.
- DEFER TO PHASE 5 for real submission logs and final bounty packaging.

### Accepted Public Scope
- Generic demo intent and memo/reference transaction.
- Yellowstone/Geyser stream provider integration.
- Leader-window observation.
- Jito bundle submission.
- Dynamic tip calculation from live data.
- Lifecycle tracking: submitted, processed, confirmed, finalized.
- Failure classification: expired blockhash, fee too low, compute exceeded, bundle failure.
- Agent decision loop: observation, interpretation, decision, outcome, reflection.
- Public architecture and README answers.
- Real lifecycle logs from at least 10 submissions with at least 2 failures.

### Explicitly Rejected From Public Repo
- Private product authorization models.
- Private eligibility tokens.
- Private decision protocol semantics.
- Product-specific replay, market, or proof hashes.
- Proprietary deterministic reconciliation schemas.
- Product-specific evidence scoring or trust graph logic.

### Safe Public Framing
Use:

> This project treats Solana transaction submission as a closed-loop lifecycle, not a one-shot RPC call. The agent owns execution strategy, not transaction intent.

Also use:

> This project is a reference execution surface for policy-driven agents on Solana.

And:

> This is a policy-gated Yellowstone/Jito execution adapter and proof surface, not the full private upstream product or protocol.

Avoid:

> This repo is the full private intent-to-reality verification layer.

Also avoid any public claim that this repository contains a full policy compiler, strategy-kernel runtime, production authorization protocol, or execution-equivalence engine.

### Bounty Win Condition
The final submission should show a system that interprets network conditions and adapts execution strategy in real time:

```txt
Observation -> Interpretation -> Decision -> Outcome -> Adjustment
```

The strongest demo moment should show a failed or unfavorable submission, agent reasoning, changed tip/blockhash/timing strategy, and a successful retry with measured lifecycle improvement.

### Scoring-Sensitive Constraints
- The generic policy must govern execution behavior through limits, gates, and reference matching; it must not be decorative metadata.
- The agent must show observable state transitions and at least one non-trivial decision between competing actions.
- Lifecycle receipts and evidence packets must use stable comparable schemas for both success and failure cases.
- Yellowstone-derived evidence must be explicitly tied to agent decisions when used.

### Required README Questions
- What does the delta between `processed_at` and `confirmed_at` tell you about network health at the time of submission?
- Why should you never use `finalized` commitment when fetching a blockhash for a time-sensitive transaction?
- What happens to your bundle if the Jito leader skips their slot?

### Accepted AI Decision Modes
- Failure reasoning: observe failed transactions, reason about cause, decide what changes before retry.
- Tip intelligence: analyze recent tip data and slot conditions, then choose a cost-aware landing tip.
- Submission timing: watch slot streams and leader schedules, then submit or hold based on conditions.
- Autonomous retry with fault injection: simulate blockhash expiry, detect it, refresh blockhash, recalculate tip, and resubmit without a hardcoded retry script.

## Source of Truth Files

- intake policy: `PROJECT_UPGRADE_PIPELINE.md`
- deferred accepted ideas: `PROJECT_PHASE_BACKLOG.md`
- active phase pointer: `docs/specs/ACTIVE_PHASE.md`
- executable phase specs: `docs/specs/phase-x.md`
- shared collaboration surface: `docs/SEC.json`, `docs/BUILD_CONTEXT.md`, `docs/PHASE_RULES.md`, `docs/NEXT_STEPS.md`, `docs/TASK_BOARD.md`, `docs/DEV_RULES.md`
- milestone continuity: `docs/compactions/`
- review outcomes: `docs/reviews/`
- proof artifacts: `verification/`

## Required Output Format For Triaged Ideas

Use this template:

```md
## Upgrade Name
<short name>

### Problem
<real problem only>

### Current Phase Relevance
<why it belongs now or not>

### Application to Project
<where it fits>

### Risk If Added Too Early
- Complexity:
- Workflow drift:
- False confidence:

### Decision
- BUILD NOW / DEFER TO PHASE X / REJECT
```

## Backlog Rule

If an idea passes the filter but does not belong in the active phase:

- add it to `PROJECT_PHASE_BACKLOG.md`
- place it under the correct future phase
- record why it is deferred
- do not let it leak into current implementation

## Compaction Rule

When writing milestone compactions:

- record verified state, not full speculation
- preserve the exact next move
- keep specs authoritative for status
- if a compaction claims a phase is accepted, verified, or complete, update the phase spec in the same change
- if a decision changes how collaborators or agents should build, export it into the Shared Execution Context (SEC) files

## Shared Execution Context Rule

If a decision affects how another collaborator or agent should build, it must exist in the repo in a shared contract form.

Use the Shared Execution Context (SEC) files for this:

- `docs/BUILD_CONTEXT.md`
- `docs/PHASE_RULES.md`
- `docs/NEXT_STEPS.md`
- `docs/TASK_BOARD.md`
- `docs/DEV_RULES.md`

SEC is not the full private planning system.
It is the minimum exported execution surface needed for collaboration.

If the full private Project OS is not committed, SEC must be committed instead.
Without that export, collaborators and agents are missing the shared contract they need to work safely.

## Default Behavior For Any Future Agent

If you are about to work on this project:

1. check the active phase
2. check the approved phase spec
3. run new ideas through this pipeline
4. add deferred items to the backlog
5. implement only what belongs to the approved active phase
