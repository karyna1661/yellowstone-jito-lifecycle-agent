# BUILD_CONTEXT

## Metadata
- Status: Active
- Last Updated: 2026-05-31
- Owner: repo maintainer
- Reviewed By: pending
- Source Of Truth: `PROJECT_BRIEF.md`, `PROJECT_UPGRADE_PIPELINE.md`, `docs/specs/phase-1.md`

## Current Phase
Phase 2 - Agent Decision Loop

## Goal
Implement a Jito execution actuator that remains mechanical and downstream-only.

## Key Decisions
- This repo is a public execution adapter demo, not the full private product system.
- The public artifact is a policy-gated Yellowstone/Jito execution adapter and proof surface, not the full private upstream product or protocol.
- The agent owns execution strategy only: timing, tip tier, blockhash refresh, retry posture.
- The agent does not own business intent, authorization, private eligibility, or product-specific reconciliation semantics.
- Use generic demo concepts: `DemoIntent`, `ExpectedReference`, `LifecycleReceipt`, `AgentObservation`, `AgentDecision`.
- The final demo should show closed-loop execution: observe, decide, execute, verify, adapt.
- `docs/PUBLIC_BOUNDARY.md` is the required boundary check before implementation or review.
- `docs/ORCHESTRATION_PROTOCOL.md` is mandatory for all non-trivial implementation work.
- `docs/plans/hackathon-adapter/` contains isolated plan tasks; they are handoff artifacts, not phase approval by themselves.
- Public framing should describe the adapter as a reference execution surface for policy-driven agents on Solana.
- The generic policy must visibly govern execution behavior through limits, gates, and reference matching.
- Agent decisions must produce observable state transitions and choose between competing actions when evidence changes.
- Lifecycle receipts and evidence packets must use stable comparable schemas for both success and failure cases.
- Execution is allowed to act, but never allowed to understand: no observation imports, agent imports, retry decisions, failure classification, leader inference, congestion inference, or runtime tip mutation inside execution.

## Current State
- Separate repo exists under `opensource/yellowstone-jito-lifecycle-agent`.
- Project OS starter files have been imported.
- Public README and `docs/architecture.md` exist with generic bounty framing.
- Base TypeScript types and a small agent strategy skeleton exist in `src/`.
- Active phase has been reset from imported template defaults to Phase 0.
- Official bounty details are captured from the Superteam Nigeria listing: Nigeria-only, 5,000 USDG total prizes, 10 real bundle submissions required, at least 2 failure cases, and a separate public architecture document required.
- A public boundary document now defines allowed adapter concepts, banned private concepts, safe demo claims, and review gates.
- A strict orchestration protocol now defines implementer/reviewer isolation and acceptance gates.
- A decomposed hackathon adapter task queue exists under `docs/plans/hackathon-adapter/`.
- Task 02 public architecture contract is accepted.
- Task 03 generic execution policy is accepted.
- Task 04 server-only Yellowstone observation scaffolding is accepted.
- Task 05 Jito bundle execution thin actuator is accepted.
- Task 06 lifecycle tracker and failure classifier is accepted.
- Phase 2 is active and approved for Task 07 agent decision loop implementation.

## In Progress
- Task 07 agent decision loop.

## Guardrails
- Read `docs/PUBLIC_BOUNDARY.md` before changing runtime code or public docs.
- Follow `docs/ORCHESTRATION_PROTOCOL.md` before starting non-trivial implementation work.
- Do not expose private product primitives, private decision protocols, proof scoring, market/replay semantics, or proprietary reconciliation schemas.
- Do not hardcode final tip logic. Temporary defaults must be clearly marked as scaffolding.
- Do not claim bounty readiness until real lifecycle logs exist.
- Do not use RPC polling alone as lifecycle confirmation; stream observation is required.
- Do not treat Task 04 mocked observation normalization as live Yellowstone/Geyser proof.
- Do not answer the README blockhash question with `finalized` as the best time-sensitive commitment; the bounty explicitly asks why finalized should not be used for that case.
- Do not let `ExecutionPolicy` become decorative metadata; it must constrain runtime behavior.
- Do not let agent reasoning collapse into fixed retry scripts.
- Do not treat failures as console-only logs; failures must be first-class lifecycle/evidence records.
- Do not let Jito execution become a shadow agent; invalid preconditions must be rejected, not adapted.
- In Phase 2, agent decisions must be deterministic from evidence, auditable, and bounded by policy.
