# Task 06: Lifecycle Receipts

## Objective

Track each real bundle submission from `submitted` through `processed`, `confirmed`, and `finalized`, then persist comparable receipt/evidence records that judges can cross-check by slot and signature.

## Files to Modify

- `src/lifecycle/lifecycle-receipt.ts`
- `src/lifecycle/lifecycle-tracker.server.ts`
- `src/lifecycle/failure-classifier.ts`
- `test/harness/lifecycle-receipt.contract.ts`
- `test/harness/failure-classifier.contract.ts`

## Test & Success Criteria

- Receipt stores signature, slots, timestamps, tip amount, commitment progression, and optional failure classification.
- Receipt stores `policyId`, attempt number, provider label, and normalized evidence references when available.
- Successful and failed attempts use the same receipt shape.
- Evidence packet schema is stable enough to query by `policyId`, `signature`, `slot`, `commitment`, `failureClassification`, and `agentDecisionId`.
- Failure classifier covers expired blockhash, fee too low, compute exceeded, and bundle failure.
- Tests prove latency deltas are computed deterministically from timestamps.
- Tracker relies on stream evidence for confirmation; RPC polling alone is not treated as sufficient final proof.
- Log schema supports at least 10 real submissions and 2 failures for Phase 5 packaging.
- Tests prove failed attempts are first-class lifecycle records, not separate console-only logs.

## Scaffolding/Template Code

```ts
export type FailureClassification =
  | "EXPIRED_BLOCKHASH"
  | "FEE_TOO_LOW"
  | "COMPUTE_EXCEEDED"
  | "BUNDLE_FAILURE";

export type EvidencePacket = {
  evidenceId: string;
  policyId: string;
  signature?: string;
  slot: number;
  commitment: "processed" | "confirmed" | "finalized";
  observedAt: string;
  providerLabel: string;
};
```
