# DEFINITION_OF_DONE

## Metadata
- Status: Active
- Last Updated: 2026-05-30
- Owner: repo maintainer
- Reviewed By: pending
- Source Of Truth: `docs/specs/phase-1.md`, `docs/PHASE_RULES.md`

This file is a companion artifact to SEC, not part of SEC core. Use it to define what counts as complete after execution context and phase boundaries are already clear.

## General

A task is complete only when:

- the intended behavior or document change exists
- the work stays within approved scope
- the result is committed or ready to commit
- the relevant check, test, or review has been run or explicitly marked unavailable
- obvious follow-up work is recorded instead of hidden

## Hackathon-Specific Checks

- public/private boundary remains intact
- no secrets, keys, endpoint tokens, or `.env` files are committed
- public terms remain generic and infrastructure-focused
- lifecycle claims are backed by logs or marked as not yet implemented
- agent claims include visible observation, interpretation, decision, and outcome evidence

## Collaboration Checks

- SEC files are updated if the work changed what others should do
- proof or sanity-check evidence exists when milestone claims depend on it
- deferred work is placed in `PROJECT_PHASE_BACKLOG.md`, not smuggled into active phase scope
