# Phase 2: Agent Decision Loop

## Status
`Verified`

Allowed values:
- `Roadmapped`
- `Spec Written`
- `Approved`
- `Implementing`
- `Verified`

## Summary
Build the visible operational agent loop for failure reasoning and tip intelligence. The agent must make a real decision from network/lifecycle evidence, produce observable state transitions, and must not be a simple sequential retry wrapper.

## Phase Goal
Implement Task 07 as a bounded agent decision loop that reasons over lifecycle receipts and network evidence to produce observable state transitions.

## Why Now
Task 05 accepted the thin actuator and Task 06 accepted lifecycle receipts. The next hackathon-winning capability is the visible agent reasoning layer that demonstrates operational intelligence.

## Non-Goals
- live production deployment
- private decision protocol terms
- autonomous retry without policy bounds
- observation interpretation beyond evidence packets
- failure classification inside the agent (done by lifecycle layer)

## Scope
- `docs/plans/hackathon-adapter/task-07-agent-decision-loop.md`
- agent network state classification from injected evidence
- agent decision production with stable decisionId
- agent memory for state transitions and reflections
- tests proving decisions change when evidence changes
- tests proving Yellowstone-derived fields appear in observations

## Interfaces / Contracts
- Agent receives:
  - injected network evidence (slot, leader window, commitment latency)
  - lifecycle receipt evidence (successes, failures, tips)
  - policy constraints
- Agent outputs:
  - stable decisionId for linking from lifecycle receipts
  - action (SUBMIT, HOLD, INCREASE_TIP, REFRESH_BLOCKHASH, RETRY)
  - reason string
  - networkState classification
  - optional tipLamports
- Agent must not:
  - import private decision protocol terms
  - bypass policy constraints
  - make decisions without evidence
  - produce opaque or unauditable decisions

## Implementation Guardrails
- Agent decisions must be deterministic from injected evidence
- Agent must emit observation, interpretation, decision, reason, outcome, and reflection fields
- Agent must produce a stable decisionId linkable from lifecycle receipts
- Agent must classify STABLE, CONGESTED, VOLATILE, and LEADER_UNFAVORABLE from evidence
- Agent must show state transitions (previous state, next state, decision, reflection)
- No private decision protocol terms in agent code

## Scope Boundaries
- In scope:
  - bounded agent decision loop
  - network state classification
  - decision production with decisionId
  - agent memory for state transitions
- Out of scope:
  - private decision protocols
  - autonomous retry without policy bounds
  - observation interpretation beyond evidence packets
  - failure classification inside the agent

## Implementation Plan
- Implement Task 07 only.
- Verify the agent imports neither observation nor private decision modules.
- Verify decisions are deterministic from evidence.
- Run fresh spec compliance and code quality reviews before acceptance.

## Acceptance Criteria
- Task 07 success criteria pass.
- Agent emits observation, interpretation, decision, reason, outcome, and reflection fields.
- Agent emits a stable decisionId linkable from lifecycle receipts.
- Agent can classify STABLE, CONGESTED, VOLATILE, and LEADER_UNFAVORABLE from injected evidence.
- A blockhash-expiry failure path results in refresh-blockhash plus reassess-tip decision.
- A low-tip congestion pattern results in higher tip tier within policy cap.
- Tests prove the agent can choose between at least two plausible actions from the same failure class when evidence changes.
- Tests prove Yellowstone-derived fields appear in the observation used for a decision.
- Tests prove the agent records state transitions.
- Tests prove decisions change when evidence changes.
- No private decision protocol terms appear in agent code.
- Public boundary review passes.

## Verification Evidence Required
- `npm run check`
- Task 07 contract harnesses
- import-boundary scan proving agent does not import private decision modules
- public-boundary scan with sensitive/private pattern redacted in proof artifacts
- fresh spec compliance review: `Accept`
- fresh code quality review: `Accept`

## Test Plan
- Agent classifies STABLE, CONGESTED, VOLATILE, LEADER_UNFAVORABLE from evidence.
- Blockhash-expiry failure results in REFRESH_BLOCKHASH action.
- Low-tip congestion results in INCREASE_TIP within policy cap.
- Agent chooses between INCREASE_TIP, HOLD, or ABORT when policy limits exhausted.
- Yellowstone-derived fields (slot, leader window, commitment latency) appear in observation.
- Agent records state transitions: previous state, next state, decision, reflection.
- Decisions change when evidence changes.

## Senior Review Gate
- Review standard: findings-first, scope discipline, proof required
- Block if agent imports private decision modules.
- Block if agent bypasses policy constraints.
- Block if decisions are not deterministic from evidence.

## Risks
- Complexity: agent logic can grow into a hidden decision platform.
- Drift: agent can become a shadow policy engine if it bypasses constraints.
- False confidence: synthetic tests do not prove live bounty readiness.

## Approval
- Requested by: project owner
- Approved by: project owner
- Approval date: 2026-06-07

## Verification Status
- Reviewer:
- Review date:
- Evidence:
- Recommendation:
