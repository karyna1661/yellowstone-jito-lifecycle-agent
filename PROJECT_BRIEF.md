# Project Brief

## Project Name
Yellowstone Jito Lifecycle Agent

## Mission
Build a public, infrastructure-focused Solana transaction lifecycle stack that observes live network conditions, submits Jito bundles, tracks commitment progression, classifies failures, and uses an agent to adapt execution strategy.

## Bounty Listing
- Name: Advanced Infrastructure Challenge - Build a Smart Transaction Stack
- Sponsor: Superteam Nigeria
- Region: Nigeria-only listing
- Prize pool: 5,000 USDG total; 2,500 USDG first, 1,500 USDG second, 1,000 USDG third
- Winner announcement: July 13, 2026, as scheduled by the sponsor
- Infrastructure support: SolInfra credits for high-performance RPC, Yellowstone gRPC, premium tooling, and technical support

## Primary User
- Solana infrastructure builders
- hackathon judges evaluating real transaction operations
- protocol teams that need lifecycle-aware transaction submission
- developers learning how bundles, leader windows, blockhash freshness, and commitment stages interact

## Core Problem
Production Solana systems cannot treat transaction submission as a single RPC call. They need to understand leader windows, bundle landing conditions, live stream evidence, commitment progression, and failure causes. Most demos hide this behind happy-path scripts; this project makes the lifecycle observable and adaptive.

## Product Shape
A narrow open-source execution adapter and observability stack:

```txt
network observation -> agent decision -> Jito bundle submission -> Yellowstone lifecycle tracking -> failure classification -> finality-aware receipt
```

The public repo demonstrates the generic transaction infrastructure substrate only. It does not expose any private product-specific authorization, eligibility, proof-scoring, or decision protocol semantics.

## Constraints
- Technical:
  - use Yellowstone/Geyser streams for lifecycle observation; RPC polling alone is not sufficient
  - use real Jito bundle construction and dynamic tip data, no hardcoded tip constants
  - keep the AI layer separate from the core transaction stack
  - preserve raw logs and lifecycle receipts for judge verification
- Product:
  - position as a public execution adapter demo, not a proprietary decision system
  - the agent owns execution strategy only, not business intent
  - reasoning must be visible enough for judges to see adaptation
- Time:
  - prioritize the smallest end-to-end stack that can produce 10 real lifecycle logs with at least 2 failures
  - defer nonessential UI and dashboard work until the running stack is proven
- Safety:
  - never commit secrets, private keys, RPC tokens, or product-specific private schemas
  - keep private intent/reconciliation semantics out of public code and docs

## Non-Goals
- exposing company-specific primitives, protocols, hashes, proof states, or domain semantics
- building a general transaction platform before the bounty loop works
- relying on mocked lifecycle logs for final submission
- hardcoding tips, retry outcomes, or failure classes to look intelligent
- using the AI agent as a wrapper around a fixed function sequence

## Success Signals
- live Yellowstone/Geyser stream is connected with reconnection/backpressure handling documented
- bundle submissions use real Jito flow and dynamic tip logic
- lifecycle receipts include submitted, processed, confirmed, finalized timestamps and slots
- at least 10 real submissions are logged, including at least 2 classified failures
- the agent produces visible observation, interpretation, decision, outcome, and reflection records
- README answers demonstrate operational understanding with real observations

## Phase Sequence Notes
- Phase 0:
  - public repo foundation, IP-safe architecture, environment contract, base types, and bounty execution plan
- Phase 1:
  - thin Jito actuator foundation for generic memo/reference transaction submission; execution acts once on pre-resolved inputs and does not interpret observations or failures
- Phase 2:
  - live Yellowstone slot/leader stream and lifecycle subscription foundation
- Phase 3:
  - lifecycle tracker and failure classifier
- Phase 4:
  - agent reasoning loop for failure reasoning plus tip intelligence
- Phase 5:
  - real run capture: 10 submissions, at least 2 failures, logs, README answers, separate public architecture document, architecture polish
- Phase 6:
  - optional public demo CLI/reporting layer
- Phase 7:
  - future hardening only after bounty submission proof exists

## Working Rules
- raw ideas do not go straight into implementation
- active phase spec is the implementation contract
- private product semantics stay out of this repo unless explicitly converted into generic public infrastructure concepts
- build mode is the default implementation posture
- review mode is required before milestone acceptance
- proof and compaction are mandatory for meaningful milestones
