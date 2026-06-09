# Task 07: Agent Decision Loop

## Objective

Build the visible operational agent loop for failure reasoning and tip intelligence. The agent must make a real decision from network/lifecycle evidence, produce observable state transitions, and must not be a simple sequential retry wrapper.

## Files to Modify

- `src/agent/network-state.ts`
- `src/agent/agent-decision.ts`
- `src/agent/agent-memory.ts`
- `test/harness/agent-decision.contract.ts`

## Test & Success Criteria

- Agent emits `observation`, `interpretation`, `decision`, `reason`, `outcome`, and `reflection` fields.
- Agent emits a stable `decisionId` that can be linked from lifecycle receipts and evidence packets.
- Agent can classify `STABLE`, `CONGESTED`, `VOLATILE`, and `LEADER_UNFAVORABLE` from injected evidence.
- A blockhash-expiry failure path results in refresh-blockhash plus reassess-tip decision.
- A low-tip congestion pattern results in higher tip tier within policy cap.
- Tests prove the agent can choose between at least two plausible actions from the same failure class when evidence changes, such as `INCREASE_TIP` versus `HOLD` or `ABORT` when policy limits are exhausted.
- Tests prove Yellowstone-derived fields, such as slot, leader window, or commitment latency, appear in the observation used for a decision.
- Tests prove the agent records state transitions: previous state, next state, decision, and reflection.
- Tests prove decisions change when evidence changes.
- No private decision protocol terms appear in agent code.

## Scaffolding/Template Code

```ts
export type AgentDecision = {
  decisionId: string;
  action: "SUBMIT" | "HOLD" | "INCREASE_TIP" | "REFRESH_BLOCKHASH" | "RETRY";
  reason: string;
  networkState: "STABLE" | "CONGESTED" | "VOLATILE" | "LEADER_UNFAVORABLE";
  tipLamports?: number;
};
```
