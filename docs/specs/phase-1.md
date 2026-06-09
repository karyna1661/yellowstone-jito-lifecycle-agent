# Phase 1: Thin Actuator Foundation

## Status
`Approved`

Allowed values:
- `Roadmapped`
- `Spec Written`
- `Approved`
- `Implementing`
- `Verified`

## Summary
Add the first execution actuator as a mechanical Jito bundle adapter without allowing execution code to become an agent, observer, policy engine, failure classifier, or retry system.

## Phase Goal
Implement Task 05 as a thin actuator boundary: validated upstream inputs go in, one Jito submission attempt and raw outcome metadata come out.

## Why Now
Task 03 accepted the policy gate and Task 04 accepted a neutral observation layer. The next hackathon-winning capability is actuation, but it must preserve the separation between policy, observation, agent reasoning, execution, and lifecycle truth.

## Non-Goals
- live lifecycle receipt persistence
- failure classification
- agent reasoning or interpretation
- autonomous retry behavior
- adaptive backoff
- observation-driven execution tuning
- dashboard or UI work
- real bounty proof logs from 10 submissions

## Scope
- `docs/plans/hackathon-adapter/task-05-jito-bundle-execution.md`
- Jito provider env contract that fails closed without secrets
- deterministic tip instruction helper from explicit pre-execution samples
- memo/reference transaction bundle construction from validated inputs
- single-attempt Jito submission wrapper that reports raw provider outcome metadata
- tests proving the execution layer does not import observation or agent modules

## Interfaces / Contracts
- Execution receives only pre-resolved inputs:
  - validated `ExecutionPolicy`
  - upstream `ExecutionGateDecision` with `ALLOW`
  - precomputed tip lamports
  - memo/reference transaction inputs
  - provider configuration
- Execution may output only:
  - transaction signature when available
  - submitted-at timestamp
  - provider label
  - raw Jito response metadata
  - raw submission status for unavailable or rejected provider calls
- Execution must not output failure classifications, retry decisions, congestion labels, leader interpretations, or agent reasoning.

## Implementation Guardrails
- Execution is a mechanical translation layer, not a reasoning layer.
- Execution must not import Yellowstone observation modules.
- Execution must not import agent modules.
- Execution must not derive, reinterpret, or mutate policy decisions.
- Execution must reject invalid preconditions instead of adjusting tips, retries, timing, or transaction strategy internally.
- Execution must not classify failure causes beyond raw provider status.
- Execution must not implement smart retry handlers, adaptive backoff, context-aware tuning, or leader-aware submission behavior.
- No provider tokens, private keys, real `.env` files, or production endpoints may be committed.

## Scope Boundaries
- In scope:
  - thin Jito actuator contract
  - provider env and status plumbing
  - deterministic pre-execution tip helper
  - memo/reference transaction bundle builder
  - single-attempt submission wrapper
- Out of scope:
  - observation interpretation
  - policy generation
  - agent decision-making
  - lifecycle receipt persistence
  - failure classification
  - autonomous retries
  - real submission campaign logs

## Implementation Plan
- Implement Task 05 only.
- Verify the actuator imports neither observation nor agent code.
- Verify tip decisions are pre-execution helper outputs and are not recomputed inside the Jito submission wrapper.
- Run fresh spec compliance and code quality reviews before acceptance.

## Acceptance Criteria
- Task 05 success criteria pass.
- Jito env contract fails closed when provider/RPC settings are missing.
- Bundle builder uses `ExecutionPolicy.memoReference` and rejects tips above `maxTipLamports` without silently capping or adapting.
- Tip helper consumes explicit samples and is not imported by the Jito submission wrapper.
- Execution layer does not import observation or agent modules.
- Execution layer performs no retry, failure classification, congestion inference, leader inference, or policy derivation.
- Public boundary review passes.

## Verification Evidence Required
- `npm run check`
- Task 05 contract harnesses
- import-boundary scan proving execution does not import observation or agent modules
- public-boundary scan with sensitive/private pattern redacted in proof artifacts
- fresh spec compliance review: `Accept`
- fresh code quality review: `Accept`

## Test Plan
- Env disabled/missing configuration returns unavailable status without throwing or leaking secrets.
- Tip helper covers stable, congested, volatile, leader-unfavorable, and policy-cap cases.
- Bundle builder rejects non-`ALLOW` gate inputs.
- Bundle builder rejects precomputed tips above policy cap instead of modifying them.
- Submission wrapper performs one provider call and returns raw outcome metadata without retrying.

## Senior Review Gate
- Review standard: findings-first, scope discipline, proof required
- Block if execution imports observation or agent modules.
- Block if execution adjusts tips, timing, retry, or strategy after execution begins.
- Block if execution classifies failures instead of returning raw provider status.

## Risks
- Complexity: Jito runtime code can grow into a hidden execution platform.
- Drift: executor can become a shadow agent if it retries, adapts, or interprets failures.
- False confidence: synthetic tests do not prove live bounty readiness.

## Approval
- Requested by: project owner
- Approved by: project owner
- Approval date: 2026-05-31

## Verification Status
- Reviewer:
- Review date:
- Evidence:
- Recommendation:
