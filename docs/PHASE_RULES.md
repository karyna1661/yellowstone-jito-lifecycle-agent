# PHASE_RULES

## Metadata
- Status: Active
- Last Updated: 2026-06-07
- Owner: repo maintainer
- Reviewed By: pending
- Source Of Truth: `docs/specs/phase-2.md`

## Objective
Implement the bounded agent decision loop that reasons over lifecycle receipts and network evidence to produce observable state transitions without becoming a private decision protocol.

## Allowed In This Phase
- implementing `docs/plans/hackathon-adapter/task-07-agent-decision-loop.md`
- defining agent network state classification from injected evidence
- adding agent decision production with stable decisionId
- adding agent memory for state transitions and reflections
- adding contract tests and import-boundary checks for the agent loop invariant

## Not Allowed In This Phase
- importing private decision protocol modules
- bypassing policy constraints
- making decisions without evidence
- producing opaque or unauditable decisions
- autonomous retry without policy bounds
- observation interpretation beyond evidence packets
- failure classification inside the agent
- adding real keys, tokens, endpoints, or lifecycle logs
- exposing private authorization, eligibility, proof, market, replay, or decision protocol terms

## Deferred
- Live Yellowstone/Geyser stream transport hardening: later runtime phase
- real run capture and final bounty packaging: Phase 3

## Guiding Principle
Agent decisions must be deterministic from evidence, auditable, and bounded by policy.

`docs/PUBLIC_BOUNDARY.md` is binding for this phase and all later phases.
`docs/ORCHESTRATION_PROTOCOL.md` is binding for all non-trivial implementation and review work.
