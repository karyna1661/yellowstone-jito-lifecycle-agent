# Phase 3: Live Runtime Integration

## Status
`Verified`

Allowed values:
- `Roadmapped`
- `Spec Written`
- `Approved`
- `Implementing`
- `Verified`

## Summary
Connect live Yellowstone/Geyser stream for real bundle submissions and lifecycle tracking.

## Phase Goal
Implement live stream transport and real Jito bundle submission to produce 10 real lifecycle logs with at least 2 failures.

## Why Now
All core components are built. The next bounty requirement is real submissions with live stream evidence.

## Non-Goals
- UI/dashboard work
- Production deployment
- Private stream protocols

## Scope
- `src/stream/yellowstone-stream.ts` - Live Yellowstone/Geyser stream client
- `src/runtime/bundle-campaign.ts` - Real bundle submission campaign
- `src/runtime/campaign-runner.ts` - Campaign orchestration
- Tests proving stream connection and bundle submission

## Interfaces / Contracts
- Stream client connects to Yellowstone/Geyser endpoint
- Stream client receives slot, leader, transaction updates
- Campaign submits real Jito bundles with dynamic tips
- Campaign tracks lifecycle through processed/confirmed/finalized
- Campaign produces 10 submissions with at least 2 failures

## Implementation Guardrails
- Use real Yellowstone/Geyser stream, not mocked data
- Use real Jito bundle submission, not mocked responses
- Track lifecycle through stream evidence, not RPC polling
- Preserve raw logs for judge verification
- Never commit secrets, keys, or tokens

## Scope Boundaries
- In scope:
  - live stream client
  - real bundle submission
  - lifecycle tracking
  - failure classification
- Out of scope:
  - UI/dashboard
  - production deployment
  - private protocols

## Implementation Plan
- Implement stream client
- Implement bundle campaign
- Run 10 submissions with 2 failures
- Save lifecycle logs

## Acceptance Criteria
- Live Yellowstone/Geyser stream connected
- 10 real bundle submissions logged
- At least 2 failures classified
- Lifecycle receipts include submitted/confirmed/finalized timestamps and slots
- Agent produces visible observation/interpretation/decision/outcome/reflection

## Verification Evidence Required
- `npm run check`
- Stream connection test
- Bundle submission logs
- Lifecycle receipt proof

## Test Plan
- Stream client connects to endpoint
- Bundle campaign produces submissions
- Failures are classified and logged

## Senior Review Gate
- Review standard: findings-first, scope discipline, proof required
- Block if stream is mocked
- Block if bundles are not real

## Risks
- Complexity: live stream integration
- Drift: scope creep into UI
- False confidence: mocked data

## Approval
- Requested by: project owner
- Approved by: project owner
- Approval date: 2026-06-07

## Verification Status
- Reviewer:
- Review date:
- Evidence:
- Recommendation:
