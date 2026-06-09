# Compaction: Task 06 — Lifecycle Receipts

## Date
2026-06-07

## What Changed
- Implemented Task 06: Lifecycle Receipts
- Created `src/lifecycle/lifecycle-receipt.ts`:
  - `LifecycleReceipt` type with signature, slots, timestamps, tip amount, commitment progression, failure classification, policyId, attempt number, provider label, and evidence packets
  - `EvidencePacket` type with stable schema for querying by policyId, signature, slot, commitment, failureClassification, agentDecisionId
  - Receipt validation, latency computation, stage advancement, and query functions
- Created `src/lifecycle/failure-classifier.ts`:
  - `classifyFailure` function covering expired blockhash, fee too low, compute exceeded, and bundle failure
  - String-based error message classification from provider responses
- Created `src/lifecycle/lifecycle-tracker.server.ts`:
  - In-memory tracker for following bundle submissions through lifecycle stages
  - Stream evidence processing for confirmation (not RPC polling)
  - Failure classification and recording
  - Query functions for receipts by policyId, signature, commitment, failure type

## What Did Not Change
- No observation or agent imports in lifecycle code
- No public boundary violations
- No secrets, tokens, or client-side provider dependencies

## Key Facts
- Receipt shape is identical for successful and failed attempts
- Failure classifier covers all 4 required failure types
- Tracker relies on stream evidence for confirmation
- Log schema supports at least 10 real submissions and 2 failures
- All tests pass: `npm run check`, lifecycle receipt harness, failure classifier harness

## Reviews
- Spec compliance: Accept
- Code quality: Accept

## Proof
- `verification/phase-1-proof/2026-06-07-task-06-lifecycle-receipts-proof.md`
