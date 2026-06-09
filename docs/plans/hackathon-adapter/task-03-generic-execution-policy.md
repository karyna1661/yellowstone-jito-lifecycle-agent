# Task 03: Generic Execution Policy

## Objective

Create a minimal public `ExecutionPolicy` type and validation helper that gates demo bundle submission without implementing any private compiler, artifact lifecycle, or authorization protocol. The policy must visibly govern execution behavior, not sit as decorative metadata.

## Files to Modify

- `src/types.ts`
- `src/index.ts`
- `test/harness/execution-policy.contract.ts`

## Test & Success Criteria

- `ExecutionPolicy` contains only public fields: `policyId`, `memoReference`, `maxTipLamports`, `retryBudget`, `allowedAction`, and `createdAt`.
- Validation rejects missing IDs, empty memo references, negative tips, and negative retry budgets.
- Validation rejects unsupported actions and invalid timestamps.
- A helper derives an execution gate result: `ALLOW`, `HOLD`, or `ABORT` from policy limits and current attempt state.
- Tests prove `maxTipLamports` caps tip decisions and `retryBudget` blocks retries after the budget is exhausted.
- Tests prove mismatched memo/reference data prevents a successful policy match.
- Validation does not reference private protocol terms.
- `npm run check` or the repo's equivalent TypeScript check passes after dependencies are installed.

## Scaffolding/Template Code

```ts
export type ExecutionPolicy = {
  policyId: string;
  memoReference: string;
  maxTipLamports: number;
  retryBudget: number;
  allowedAction: "MEMO_BUNDLE_SUBMISSION";
  createdAt: string;
};

export type ExecutionGate = "ALLOW" | "HOLD" | "ABORT";
```
