# NEXT_STEPS

## Metadata
- Status: Active
- Last Updated: 2026-06-07
- Owner: repo maintainer
- Reviewed By: pending
- Source Of Truth: `docs/specs/phase-2.md`, `docs/TASK_BOARD.md`

## Priority
- [ ] Implement `docs/plans/hackathon-adapter/task-07-agent-decision-loop.md` as a bounded agent loop only.
- [ ] Prove agent imports no private decision modules.
- [ ] Prove agent decisions are deterministic from injected evidence.
- [ ] Prove agent records state transitions with previous and next state.
- [ ] Run `npm run check` and the Task 07 contract harnesses after implementation.

## Later Runtime Preview
- [ ] Add live Yellowstone/Geyser client interface in a later approved runtime phase.
- [ ] Implement slot and leader stream transport after Task 07 is accepted.
- [ ] Add reconnect/backpressure behavior after live stream transport is in scope.

## Execution Rules
- Pick one phase task at a time unless explicit parallel ownership exists.
- Use the strict orchestration protocol for all non-trivial implementation and review work.
- Treat plan files as task handoffs, not implementation approval.
- Keep all public names generic and bounty-safe.
- If a new rule affects collaborator behavior, update SEC in the same change.
- Do not start networked implementation until the active phase explicitly allows it.
- In Phase 2, agent decisions must be deterministic from evidence, auditable, and bounded by policy.
