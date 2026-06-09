# Yellowstone Jito Lifecycle Agent

Reference execution surface for policy-driven agents on Solana: a policy-gated Yellowstone/Jito adapter for lifecycle-aware bundle submission, live observation, failure classification, and adaptive retry decisions.

This repo intentionally demonstrates a generic execution adapter and proof surface. It does not contain any private product protocol, policy compiler, authorization model, or proprietary intent semantics.

## What This Builds

```txt
ExecutionPolicy
-> NetworkObservation
-> AgentDecision
-> JitoBundleSubmission
-> LifecycleReceipt
-> EvidencePacket
```

## Core Principle

Solana transaction submission is not a one-shot RPC call. It is a lifecycle with feedback loops:

```txt
observe -> decide -> execute -> verify -> adapt
```

The policy gate owns pre-flight constraints. The agent owns execution strategy only: timing, tip posture, blockhash refresh posture, retry posture, or stop. It does not decide business intent.

## Setup

### Prerequisites

- Node.js 18+
- Solana wallet keypair (for Jito bundle submission)
- Solana RPC endpoint (e.g., from SolInfra, Helius, or QuickNode)
- Optional: Yellowstone gRPC endpoint for live stream data

### Install

```bash
git clone https://github.com/karyna1661/yellowstone-jito-lifecycle-agent.git
cd yellowstone-jito-lifecycle-agent
npm install
```

### Configure

```bash
cp .env.example .env
```

Edit `.env` with your values:

| Variable | Required | Description |
|----------|----------|-------------|
| `SOLANA_RPC_URL` | Yes | Solana RPC endpoint |
| `JITO_BLOCK_ENGINE_URL` | Yes | Jito block engine URL |
| `KEYPAIR_PATH` | Yes | Path to wallet keypair JSON |
| `YELLOWSTONE_GRPC_ENDPOINT` | No | Yellowstone gRPC endpoint |
| `YELLOWSTONE_X_TOKEN` | No | gRPC auth token |
| `OPENAI_API_KEY` | No | For AI-assisted decisions |

### Run

```bash
# Type check
npm run check

# Run the agent
npm run dev
```

> "All execution decisions are made locally by the Agent; no external service is required for decision logic."

> "Any Solana RPC or Yellowstone-compatible provider may be used (Helius, SolInfra, QuickNode, etc.)"

## Architecture

### Layer Model

- Policy Gate Layer: validates `ExecutionPolicy` and returns `ALLOW`, `HOLD`, or `ABORT` before any execution attempt.
- Yellowstone Observation: reads slot, leader, transaction, and commitment evidence.
- Policy-Driven Agent: produces policy-bounded `AgentDecision` records from public evidence.
- Jito Execution: submits generic memo/reference transactions as bundles.
- Lifecycle Tracker: tracks submitted, processed, confirmed, and finalized stages.
- Failure Classifier: emits machine-readable failure outcomes.
- Evidence Log Store: appends comparable receipts and evidence packets for success and failure cases.

The core boundary is simple: no downstream component can bypass the Policy Gate Layer.

### Cross-Boundary Rules

- Policy layer cannot import network, agent, execution, or lifecycle modules.
- Observation layer cannot mutate execution state.
- Agent layer cannot bypass the policy gate.
- Execution layer is a stateless actuator except for submission result.
- Lifecycle layer is append-only.
- Provider SDKs and secrets stay server-side only.

## Agent Loop

The public agent follows an operational loop:

```txt
Observation
- recent bundle outcomes
- processed-to-confirmed latency
- leader window status
- recent tip data
- failure classes

Interpretation
- STABLE
- CONGESTED
- VOLATILE
- LEADER_UNFAVORABLE

Decision
- submit now
- hold briefly
- increase tip
- refresh blockhash
- retry with adjusted tip

Reflection
- compare expected outcome with actual landing/finality result
- update rolling state
```

## Execution Policy

The demo uses a harmless generic memo/reference transaction governed by a strict public policy gate. The policy is not decorative metadata; it constrains action, tip cap, retry budget, timestamp validity, and memo/reference matching.

```ts
type ExecutionPolicy = {
  policyId: string;
  memoReference: string;
  maxTipLamports: number;
  retryBudget: number;
  allowedAction: "MEMO_BUNDLE_SUBMISSION";
  createdAt: string;
};

type ExecutionGate = "ALLOW" | "HOLD" | "ABORT";
```

The gate is pure and deterministic. It performs no network calls and imports no provider SDKs.

## Lifecycle Receipt

Lifecycle receipts describe submitted attempts. Pre-submission `HOLD` or `ABORT` outcomes are recorded as evidence packets because no transaction signature exists yet.

```ts
type LifecycleReceipt = {
  executionId: string;
  policyId: string;
  signature: string;
  submittedAt: string;
  processedAt?: string;
  confirmedAt?: string;
  finalizedAt?: string;
  submittedSlot?: number;
  processedSlot?: number;
  confirmedSlot?: number;
  finalizedSlot?: number;
  tipLamports: number;
  referenceMatched: boolean;
  failure?: {
    type: "EXPIRED_BLOCKHASH" | "FEE_TOO_LOW" | "COMPUTE_EXCEEDED" | "BUNDLE_FAILURE";
    detail: string;
  };
};
```

Successful and failed attempts use the same receipt shape so the final log is queryable and comparable.

Failure classifications on submitted attempts are limited to the machine-readable transaction outcomes shown above. Network congestion, leader skips, and retry exhaustion are recorded as contextual evidence or terminal evidence packets when no submitted transaction exists.

## README Questions

### What does the delta between `processed_at` and `confirmed_at` tell you about network health?

It shows how quickly a transaction moved from initial cluster processing to broader bank confirmation. A low delta usually indicates healthy propagation and voting. A widening delta can indicate congestion, leader instability, delayed votes, or weaker landing confidence under current network conditions.

### Why should you never use finalized commitment when fetching a blockhash for a time-sensitive transaction?

Finalized blockhashes are older by design. For time-sensitive transactions, using finalized commitment can burn a meaningful portion of the blockhash validity window before submission even starts, increasing expiry risk. Recent or confirmed commitment is better for fresh blockhash acquisition when speed matters.

### What happens to your bundle if the Jito leader skips their slot?

If the scheduled Jito leader skips the slot, the bundle does not land in that slot. The stack must detect the missed landing opportunity, classify the outcome, refresh timing assumptions, and decide whether to retry in a later favorable leader window with a fresh blockhash and updated tip.

## Public Scope

Included:

- A deterministic `ExecutionPolicy` gate for pre-flight constraints.
- Slot and leader observation through Yellowstone/Geyser-compatible streams.
- Jito bundle construction and submission.
- Dynamic tip selection from recent live tip/account data.
- Lifecycle tracking across `submitted`, `processed`, `confirmed`, and `finalized`.
- Failure classification for expired blockhash, fee too low, compute exceeded, and bundle failures.
- Agent reasoning over network state, retry decisions, and tip adjustment.
- Lifecycle logs from real submissions.

Excluded:

- Product-specific intent schemas.
- Proprietary authorization or eligibility models.
- Private decision protocols.
- Domain-specific evidence semantics.
- Any application-specific proof scoring.

## Status

Reference implementation for Superteam Nigeria Advanced Infrastructure Challenge hackathon submission.

## License

MIT
