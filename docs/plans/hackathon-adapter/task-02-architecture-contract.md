# Task 02: Architecture Contract

## Objective

Update the public architecture around generic infrastructure layers without exposing private policy compilation, authorization, or strategy-kernel internals.

## Files to Modify

- `docs/architecture.md`
- `README.md`

## Test & Success Criteria

- Architecture shows these layers: Yellowstone Observation, Jito Execution, Lifecycle Tracker, Failure Classifier, Policy-Driven Agent, Evidence Log Store.
- Data flow uses only public terms from `docs/PUBLIC_BOUNDARY.md`.
- Architecture document explains failure handling and agent responsibilities.
- README positioning says execution adapter, not full product/protocol.
- No implementation code is added in this task.

## Scaffolding/Template Code

```txt
ExecutionPolicy
-> NetworkObservation
-> AgentDecision
-> JitoBundleSubmission
-> LifecycleReceipt
-> EvidencePacket
```
