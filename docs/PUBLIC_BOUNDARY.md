# Public Boundary

This repository is a public hackathon submission for a Yellowstone/Jito execution adapter. It is not the private upstream product, protocol, runtime, or policy engine.

## Public Positioning

Use this positioning in README, architecture docs, code comments, and demo copy:

> This project is a reference execution surface for policy-driven agents on Solana: a policy-gated Jito adapter that uses Yellowstone/Geyser observations to adapt transaction timing, tip strategy, failure handling, and lifecycle receipt capture.

The public system demonstrates Solana transaction infrastructure depth. It does not expose how any private product turns intent into executable economic behavior.

## Allowed Public Concepts

- `ExecutionPolicy`
- `NetworkObservation`
- `LifecycleReceipt`
- `AgentDecision`
- `FailureClassification`
- `TipStrategy`
- `LeaderWindow`
- `EvidencePacket`
- `DemoIntent`
- `ExpectedReference`
- generic memo/reference transactions
- Yellowstone/Geyser slot, leader, transaction, and account observation
- Jito bundle construction and submission
- dynamic tip selection from live/recent network evidence
- retry decisions based on public lifecycle evidence

## Banned Public Concepts

Do not introduce private names, structures, or protocol equivalents into public code, docs, logs, architecture diagrams, task files, or demo scripts. This includes:

- any full private product or protocol implementation
- private eligibility-token models
- private authorization structures
- private replay, reconciliation, or context-hash logic
- private agent-to-agent message protocols
- private phase or primitive names from internal planning
- full policy compiler internals
- reusable strategy-kernel runtime internals
- complete artifact lifecycle implementation
- broad policy-studio product surfaces
- production execution-equivalence engines
- full watch/monitoring product as an open-source primitive
- private identity, proof-scoring, trust graph, or reconciliation schemas

## Safe Architecture Shape

```txt
Generic ExecutionPolicy
-> Yellowstone/Geyser NetworkObservation
-> AgentDecision
-> Jito bundle submission
-> LifecycleReceipt
-> EvidencePacket log
```

The policy object is a small public guardrail, not a compiler output. It must govern execution behavior in visible ways: tip ceilings, retry budget, allowed action, reference matching, and abort/hold behavior. It should contain only enough data to constrain the demo transaction and prove the adapter respects public limits.

## Scoring-Sensitive Design Rules

- The generic policy must not be decorative metadata; it must change or constrain execution behavior.
- Agent decisions must produce observable state transitions, not just explanation strings.
- Evidence records must be first-class comparable records, not ad hoc console logs.
- Failure cases must use the same record shape as successful submissions.
- Yellowstone-derived signals must be explicitly referenced in agent observations when they affect tip, retry, hold, or abort decisions.

## Demo Claim Boundaries

The demo may claim:

- Yellowstone gives fast Solana network reality.
- The adapter can bind network observations to a generic pre-approved policy.
- The agent can make visible operational decisions about tip, retry, and timing.
- Lifecycle receipts can preserve slot, timestamp, commitment, tip, and failure evidence.
- Evidence packets and lifecycle receipts are queryable records that preserve both successful and failed attempts.

The demo must not claim:

- this is the full private upstream product
- this is a general intent-to-capital runtime
- this is a production authorization protocol
- this proves private strategy compilation
- this exposes future execution-equivalence semantics

## Required Review Gate

Before each implementation phase is accepted, run a public-boundary review with a fresh reviewer context. The reviewer must answer:

- Did this change expose any banned concept or equivalent structure?
- Did this change use generic public infrastructure language?
- Did this change implement only the current phase scope?
- Did this change avoid client-side Yellowstone/Jito imports?
- Did this change preserve secrets and provider tokens outside the repo?

If any answer fails, block the phase and return feedback to the original implementer. Review agents must not write fixes.
