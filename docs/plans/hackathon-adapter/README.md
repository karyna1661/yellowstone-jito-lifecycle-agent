# Hackathon Adapter Plan Queue

These task files decompose the protected Yellowstone/Jito hackathon build into isolated implementation blocks. They are planning artifacts only; they do not authorize implementation outside the active phase spec.

Execution rules:

- Follow `docs/ORCHESTRATION_PROTOCOL.md` for every implementation handoff.
- Give an implementer exactly one task file at a time.
- Keep reviews stateless and fresh.
- Route failed review feedback back to the original implementer.
- Do not let review agents write fixes.
- Apply `docs/PUBLIC_BOUNDARY.md` before accepting any implementation.

Recommended order:

1. `task-01-public-boundary-contract.md`
2. `task-02-architecture-contract.md`
3. `task-03-generic-execution-policy.md`
4. `task-04-yellowstone-observation.md`
5. `task-05-jito-bundle-execution.md`
6. `task-06-lifecycle-receipts.md`
7. `task-07-agent-decision-loop.md`
8. `task-08-submission-packaging.md`
