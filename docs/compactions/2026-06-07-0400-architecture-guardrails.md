# Compaction: Architecture Guardrails

## Date
2026-06-07

## What Changed
- Enforced three hard architectural boundaries:
  1. Observation → NO interpretation (raw metrics only)
  2. Agent → ALL decisions (action, tip, reason)
  3. Execution → NO intelligence (mechanical submission only)
- Added fourth boundary:
  4. Memory → append-only observation (no feedback into Agent)

## Key Files Modified
- `src/agent/network-state.ts` — raw metrics, not interpreted states
- `src/agent/agent-decision.ts` — Agent computes full tip, makes ALL decisions
- `src/agent/agent-memory.ts` — append-only, no write-back to Agent
- `src/solana/tip-strategy.server.ts` — pure utility function
- `src/lifecycle/failure-classifier.ts` — receipt only, not for decisions
- `src/runtime/bundle-campaign.ts` — uses Agent-computed tips

## Invariant Enforced
> All decisions are made by the Agent, and all inputs to those decisions are explicitly observable.

## Flow Diagram
```
Observation (raw) ──▶ Agent (all decisions) ──▶ Execution (mechanical)
                              │
                              ▼
                         Memory (append-only)
                              │
                              ▼
                         Receipts (audit trail)
```

## Verification
- Import-boundary scan: Agent does NOT import Memory
- Memory module: append-only operations only
- All 6 harnesses pass

## Reviews
- Architecture Guardrail Review: Pass
- Memory Isolation Review: Pass
