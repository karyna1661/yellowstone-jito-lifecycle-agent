# Task 01: Public Boundary Contract

## Objective

Lock the public/private boundary for the hackathon repository before any runtime implementation. The repository must present a Yellowstone/Jito execution adapter, not the private upstream product or protocol.

## Files to Modify

- `docs/PUBLIC_BOUNDARY.md`
- `docs/specs/phase-0.md`
- `docs/BUILD_CONTEXT.md`
- `docs/PHASE_RULES.md`
- `docs/DEV_RULES.md`

## Test & Success Criteria

- `docs/PUBLIC_BOUNDARY.md` exists and defines allowed public concepts, banned private concepts, safe architecture shape, demo claim boundaries, and review gates.
- Phase 0 acceptance criteria require public-boundary review before runtime implementation.
- SEC docs point future agents to `docs/PUBLIC_BOUNDARY.md`.
- Search confirms banned internal names are only present in boundary-ban lists, not as implementation terms.
- No runtime code is added in this task.

## Scaffolding/Template Code

```md
## Public Positioning
This project is a policy-gated Jito execution adapter that uses Yellowstone/Geyser observations to adapt transaction timing, tip strategy, failure handling, and lifecycle receipt capture.

## Banned Public Concepts
- <internal term>
```
