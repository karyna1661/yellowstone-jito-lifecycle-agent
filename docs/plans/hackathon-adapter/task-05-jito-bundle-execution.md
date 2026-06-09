# Task 05: Jito Bundle Execution

## Objective

Implement a thin Jito bundle actuator for the generic memo/reference demo transaction. Execution must be mechanical: it receives already-validated, pre-resolved inputs, attempts submission once, and reports raw provider outcome metadata without interpreting observations, making retry decisions, or adjusting strategy.

## Files to Modify

- `src/solana/jito.provider-env.server.ts`
- `src/solana/jito.bundle.server.ts`
- `src/solana/tip-strategy.server.ts`
- `test/harness/jito.provider-env.contract.ts`
- `test/harness/tip-strategy.contract.ts`

## Test & Success Criteria

- Env contract fails closed when Jito/RPC settings are missing.
- Bundle builder uses `ExecutionPolicy.memoReference` and respects `maxTipLamports`.
- Tip strategy consumes explicit recent/live samples or injected test samples before execution begins; no final hardcoded tip constants.
- Unit tests cover stable, congested, volatile, and cap-hit tip decisions.
- No private policy or authorization concepts appear in the bundle layer.
- Execution layer imports no observation or agent modules.
- Execution layer does not retry, classify failures, infer leader behavior, infer congestion, or mutate tips after submission starts.
- Bundle execution rejects invalid preconditions instead of silently adapting them.

## Thin Actuator Rules

- Allowed: submit Jito bundle, attach precomputed tip value, return raw provider metadata.
- Not allowed: decide retry strategy, modify tip from runtime signals, interpret failure causes, infer leader behavior, import observation modules, or import agent modules.
- All decision-making must happen before execution begins.

## Scaffolding/Template Code

```ts
export type TipStrategyInput = {
  recentTipsLamports: number[];
  networkState: "STABLE" | "CONGESTED" | "VOLATILE" | "LEADER_UNFAVORABLE";
  maxTipLamports: number;
};
```
