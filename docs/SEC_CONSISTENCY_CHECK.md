# SEC_CONSISTENCY_CHECK

Use this checklist before milestone acceptance or when collaborative repo context may have drifted.

## Metadata
- Status: Active
- Last Updated: 2026-05-30
- Owner: repo maintainer
- Reviewed By: pending
- Source Of Truth: `docs/SEC.json`, `docs/specs/ACTIVE_PHASE.md`, `docs/specs/phase-1.md`

## Checks
- `docs/specs/ACTIVE_PHASE.md` points to the real current phase
- `docs/SEC.json` points to the same active phase and file set
- `docs/BUILD_CONTEXT.md` describes the same current phase as `ACTIVE_PHASE.md`
- `docs/PHASE_RULES.md` matches what is allowed in the active phase
- `docs/NEXT_STEPS.md` reflects what should actually happen next
- `docs/TASK_BOARD.md` has clear owners for every task in `In Progress`
- `docs/DEV_RULES.md` still matches how collaborators are expected to behave
- `docs/DEFINITION_OF_DONE.md` still matches how completion is judged
- `PROJECT_UPGRADE_PIPELINE.md` records accepted, deferred, and rejected hackathon ideas
- `PROJECT_PHASE_BACKLOG.md` holds deferred work outside the active phase

## Public Boundary Checks
- no secrets, private keys, or provider tokens are present
- no private product schemas are present
- no product-specific authorization, eligibility, proof scoring, domain, or reconciliation semantics are implemented
- bounty docs describe a generic lifecycle-agent stack

## If Any Check Fails
- update the stale SEC file in the same change
- do not rely on private planning context to bridge the gap
- commit the SEC correction before or alongside implementation changes that depend on it
