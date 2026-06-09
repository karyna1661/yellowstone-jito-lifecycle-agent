# Orchestration Protocol

This protocol is mandatory for all non-trivial implementation work in this repository. It exists to prevent scope drift, context leakage, reviewer contamination, and accidental exposure of private upstream product logic.

## Core Rule

Run exactly one implementation task at a time from an approved plan file and phase spec.

No agent may widen the task, combine multiple future tasks, or implement from raw ideas.

## Required Flow

1. **Select One Task**
   - Choose exactly one task file from `docs/plans/hackathon-adapter/`.
   - Confirm the active phase allows that task.
   - Confirm `docs/PUBLIC_BOUNDARY.md` does not ban the planned public surface.

2. **Implementer Session**
   - Launch or assign one implementer with only the selected task, the active phase spec, SEC files, and directly relevant source files.
   - The implementer writes code or docs only for that task.
   - The implementer must run the task's verification steps or record why they are unavailable.

3. **Fresh Spec Compliance Review**
   - Use a fresh reviewer context.
   - The reviewer checks only whether the implementation matches the task and phase contract.
   - The reviewer must answer:
     - Did it implement every required item?
     - Did it implement anything outside the task?
     - Did it violate `docs/PUBLIC_BOUNDARY.md`?
     - Did it add secrets, provider tokens, or client-side provider dependencies?
   - The reviewer must not write fixes.

4. **Return Feedback To Original Implementer**
   - If spec compliance fails, send findings back to the original implementer.
   - Do not let the reviewer patch the code.
   - Re-run the same fresh spec compliance review after fixes.

5. **Fresh Code Quality Review**
   - Use a second fresh reviewer context after spec compliance passes.
   - The reviewer checks correctness, simplicity, tests, maintainability, and public-boundary safety.
   - The reviewer must not write fixes.

6. **Proof And Continuity**
   - Save proof artifacts under `verification/` when a task or milestone depends on evidence.
   - Update SEC files if the completed work changes how future agents must operate.
   - Write a compaction only after meaningful verified state changes.

## Reviewer Isolation Rules

- Review sessions must be stateless and fresh.
- Review agents must not inherit implementer chat context beyond the task file, diff, active phase spec, SEC files, and public boundary document.
- Review agents must not write code fixes.
- Failed review feedback goes back to the original implementer.

## Implementation Limits

- Do not start networked Yellowstone/Jito implementation until Phase 0 is accepted.
- Do not import provider SDKs into client React components.
- Do not commit secrets, real `.env` files, private keys, endpoint tokens, or lifecycle logs containing sensitive credentials.
- Do not expose private upstream product names, primitives, or protocol equivalents.

## Acceptance Gate

A task is accepted only when:

- the selected task file's success criteria are met
- required verification has run or is explicitly marked unavailable
- fresh spec compliance review passes
- fresh code quality review passes
- public-boundary review passes
- no unrelated files were changed without explicit approval
