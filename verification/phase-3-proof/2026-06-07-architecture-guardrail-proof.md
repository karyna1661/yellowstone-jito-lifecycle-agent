# Architecture Guardrail Proof: Memory Isolation

## Date
2026-06-07

## Invariant Enforced
> All decisions are made by the Agent, and all inputs to those decisions are explicitly observable.

## Verification Evidence

### Import-Boundary Scan
- `src/agent/agent-decision.ts` does NOT import from `src/agent/agent-memory.ts`
- **Result: Pass** — Memory cannot influence Agent decisions

### Memory Module Analysis
- `src/agent/agent-memory.ts` contains:
  - `recordDecision()` — append-only operation
  - `getTransitions()` — read-only query
  - `getDecisions()` — read-only query
  - `getTransitionsByState()` — read-only query
  - `getTransitionsByAction()` — read-only query
  - `getLastTransition()` — read-only query
  - `getLastDecision()` — read-only query
  - `getMemorySummary()` — read-only aggregation
- **No mutation operations exist**
- **No write-back to Agent exists**

### Flow Diagram
```
Agent Decision ──append──▶ Memory (append-only store)
                              │
                              ├──▶ getTransitions() [read-only]
                              ├──▶ getDecisions() [read-only]
                              ├──▶ getTransitionsByState() [read-only]
                              ├──▶ getTransitionsByAction() [read-only]
                              ├──▶ getLastTransition() [read-only]
                              ├──▶ getLastDecision() [read-only]
                              └──▶ getMemorySummary() [read-only]

Memory NEVER feeds back into Agent decisions.
```

### Forbidden Operations Verified
- ❌ No implicit weighting of past decisions
- ❌ No learned thresholds without visibility
- ❌ No silent adaptation
- ❌ No hidden input channel

### Allowed Operations Verified
- ✅ Storing past decisions
- ✅ Storing past outcomes
- ✅ Storing timestamps
- ✅ Storing derived metrics snapshots

## Three Hard Boundaries Enforced

### 1. Observation → NO interpretation
- Raw: slot, leader, latency, failure count, tip samples
- Derived: failureRate, avgConfirmationMs, leaderScore
- No states, no labels, no "congestion" baked in

### 2. Agent → ALL decisions
- classifyNetworkState() — Agent owns this
- computeTipForState() — Agent computes full tip
- determineAction() — Agent makes ALL decisions
- outputs: decisionId, action, tipLamports, reason, reflection

### 3. Execution → NO intelligence
- buildJitoMemoBundle() — mechanical, no intelligence
- submitJitoBundle() — single attempt, no retry
- No observation imports, no agent imports

### 4. Memory → append-only observation
- Stores past decisions and outcomes
- Does NOT influence future decisions
- All queries are read-only

## Reviews

- Architecture Guardrail Review: **Pass**
- Memory Isolation Review: **Pass**
