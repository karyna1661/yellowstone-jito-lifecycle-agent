# Architecture

## System Overview

This project is a reference execution surface for policy-driven agents on Solana. It uses a strict `ExecutionPolicy` gate, Yellowstone/Geyser observation, Jito bundle submission, lifecycle tracking, failure classification, and evidence logging to model transaction delivery as a verifiable feedback loop.

The public system is an execution adapter and proof surface. It is not a full private product, policy compiler, authorization protocol, or strategy runtime.

## Layer Model

```txt
ExecutionPolicy
-> NetworkObservation
-> AgentDecision
-> JitoBundleSubmission
-> LifecycleReceipt
-> EvidencePacket
```

```txt
+------------------------------+
| Policy Gate Layer            |
| pre-flight constraints       |
+--------------+---------------+
               |
               v
+------------------------------+
| Yellowstone Observation      |
| live Solana reality signals  |
+--------------+---------------+
               |
               v
+------------------------------+
| Policy-Driven Agent          |
| bounded execution decisions  |
+--------------+---------------+
               |
               v
+------------------------------+
| Jito Execution               |
| bundle submission actuator   |
+--------------+---------------+
               |
               v
+------------------------------+
| Lifecycle Tracker            |
| commitment progression       |
+--------------+---------------+
               |
               v
+------------------------------+
| Failure Classifier           |
| machine-readable outcomes    |
+--------------+---------------+
               |
               v
+------------------------------+
| Evidence Log Store           |
| append-only proof records    |
+------------------------------+
```

### Policy Gate Layer

Responsibility: evaluate a generic `ExecutionPolicy` before any execution attempt can become a lifecycle event.

Input/output contract: receives an `ExecutionPolicy` plus attempt state and returns `ALLOW`, `HOLD`, or `ABORT` with a machine-readable reason.

### Yellowstone Observation

Responsibility: read live Solana slots, leader windows, transaction updates, account evidence, and commitment progression from Yellowstone/Geyser-compatible streams.

Input/output contract: receives provider configuration and emits read-only `NetworkObservation` records.

### Policy-Driven Agent

Responsibility: interpret policy-valid observations and choose an operational action.

Input/output contract: receives an execution policy, network observations, and recent lifecycle evidence, then emits an `AgentDecision` such as submit, hold, increase tip, refresh blockhash, retry, or stop.

### Jito Execution

Responsibility: construct and submit the generic memo/reference transaction as a Jito bundle.

Input/output contract: receives only an allowed policy-bound decision and returns a `JitoBundleSubmission` result for lifecycle tracking.

### Lifecycle Tracker

Responsibility: track submitted, processed, confirmed, and finalized commitment stages.

Input/output contract: receives stream evidence and execution results, then emits a `LifecycleReceipt` with slots, timestamps, tip amount, and reference-match status.

### Failure Classifier

Responsibility: classify unsuccessful or degraded execution outcomes.

Input/output contract: receives lifecycle and execution evidence, then emits a `FailureClassification` such as expired blockhash, fee too low, compute exceeded, bundle failure, or retry exhaustion.

### Evidence Log Store

Responsibility: preserve successful and failed attempts as comparable append-only proof records.

Input/output contract: receives lifecycle receipts, failure classifications, observations, and agent decisions, then stores queryable `EvidencePacket` records.

## Execution Flow

The canonical flow is:

```txt
Policy -> Observation -> Decision -> Execution -> Receipt
```

- Input signal: `NetworkObservation` from Yellowstone/Geyser streams.
- Execution constraint: `ExecutionPolicy` and the derived execution gate.
- Decision logic: `AgentDecision` produced from public observations and lifecycle history.
- Actuation: Jito bundle submission for the generic memo/reference transaction.
- Verifiable output: `LifecycleReceipt` and `EvidencePacket` records.

Immutable:

- `ExecutionPolicy` for a single execution attempt.
- previously appended lifecycle receipts.
- raw evidence references once recorded.

Mutable:

- rolling agent memory derived from prior public receipts.
- retry attempt state within the policy retry budget.
- proposed tip before submission, bounded by policy cap.

Observable:

- slots, leader windows, transaction commitments, timestamps, tip amounts, failure classifications, and agent decisions.

## Cross-Boundary Rules

- Policy Gate Layer is pure, deterministic, and has no network imports.
- Policy Gate Layer cannot import Yellowstone Observation, Policy-Driven Agent, Jito Execution, Lifecycle Tracker, Failure Classifier, or Evidence Log Store modules.
- Yellowstone Observation is read-only and must not mutate execution state.
- Policy-Driven Agent cannot bypass the Policy Gate Layer.
- Jito Execution is a stateless actuator except for returning submission results.
- Lifecycle Tracker and Evidence Log Store are append-only and must not rewrite prior receipts.
- No layer may modify upstream data structures.
- Provider SDKs and secrets stay server-side only.

## Public Artifact Contracts

- `ExecutionPolicy`: pre-flight constraint record that controls action, memo/reference match, tip ceiling, retry budget, and timestamp validity.
- `NetworkObservation`: read-only Solana reality signal from Yellowstone/Geyser-compatible streams.
- `AgentDecision`: policy-bounded operational decision with a machine-readable action and visible reason.
- `JitoBundleSubmission`: execution-layer submission result for a generic memo/reference transaction.
- `LifecycleReceipt`: comparable commitment-stage record for successful and failed submitted attempts.
- `FailureClassification`: machine-readable failure outcome attached to submitted-attempt evidence.
- `EvidencePacket`: append-only proof envelope that links policy, observation, decision, submission, and receipt evidence. Pre-submission `HOLD` and `ABORT` outcomes use evidence packets because no transaction signature exists yet.

## Failure Model

| Failure | Detection Layer | Response Behavior | Lifecycle Recording Outcome |
| --- | --- | --- | --- |
| Network congestion | Yellowstone Observation and Lifecycle Tracker | Policy-Driven Agent may increase tip within policy cap or hold | Submitted attempts record latency, tip, decision id, and outcome in LifecycleReceipt; pre-submission holds record EvidencePacket context |
| Leader skip | Yellowstone Observation | Policy-Driven Agent may hold or retry in a later favorable window | EvidencePacket records missed window with slot context; submitted misses can link to a LifecycleReceipt |
| Expired blockhash | Jito Execution or Lifecycle Tracker | Policy-Driven Agent may refresh blockhash and reassess tip if retry budget remains | FailureClassifier emits expired-blockhash classification |
| Jito bundle rejection | Jito Execution | Policy-Driven Agent may reassess tip, leader window, or abort | FailureClassifier emits bundle-failure classification |
| Retry exhaustion | Policy Gate Layer | Gate returns `ABORT` once retry budget is exhausted | EvidencePacket records terminal policy-bounded stop without requiring a signature |

## Agent Responsibilities

The agent is decision-only. It does not own policy creation and does not bypass the gate.

The agent may:

- infer network state from public evidence.
- choose between submit, hold, retry, refresh blockhash, increase tip, or stop.
- explain why evidence changed the action.
- record state transitions for review.

The agent may not:

- mutate the execution policy.
- submit directly without an allowed gate decision.
- invent evidence absent from the observation or lifecycle layers.

## Proof Of Reality

The final submission must prove real infrastructure behavior:

- transactions are submitted through the Jito Execution layer, not simulated logs.
- outcomes are derived from Solana state observed through stream subscriptions.
- lifecycle receipts are append-only records for submitted attempts.
- failures are first-class receipt outcomes when submitted and first-class evidence packets when blocked before submission.
- slot numbers, signatures, commitments, timestamps, and tip amounts can be cross-checked by judges.

## Public Safety Boundary

This architecture intentionally uses generic execution policies, demo memo/reference transactions, and public lifecycle evidence. It demonstrates the transaction lifecycle substrate only. Private product logic can remain outside this public adapter boundary.
