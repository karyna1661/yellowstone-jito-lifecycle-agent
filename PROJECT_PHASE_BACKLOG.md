# Project Phase Backlog

This file stores accepted ideas that passed the upgrade pipeline but do not belong in the active phase yet.

## Usage Rules

- add only ideas that survived `PROJECT_UPGRADE_PIPELINE.md`
- put each idea in exactly one phase bucket
- include why it is deferred
- do not treat backlog entries as implementation approval

## Entry Template

```md
### <Idea Title>
- Source:
- Problem solved:
- Why deferred:
- Risk if added too early:
- Notes:
- Resolution status:
```

## Phase 0

### Public Repo Operating Contract
- Source: hackathon planning intake
- Problem solved: prevents private product semantics from leaking into open-source bounty code
- Why deferred: active now, tracked in `docs/specs/phase-0.md`
- Risk if added too early: not applicable
- Notes: includes Project OS docs, public/private boundary, architecture, and base type scaffold
- Resolution status: BUILD NOW

## Phase 1

### Yellowstone Slot And Leader Stream
- Source: bounty requirement
- Problem solved: stack needs live slot and leader data before submission timing can be intelligent
- Why deferred: requires Phase 0 repo contract first
- Risk if added too early: stream code could be built without reconnection/backpressure expectations
- Notes: include Geyser-compatible provider abstraction and reconnect state
- Resolution status: deferred

## Phase 2

### Jito Bundle Submitter And Dynamic Tip Sampling
- Source: bounty requirement
- Problem solved: real bundle construction and non-hardcoded tip decisions
- Why deferred: depends on stream and environment foundation
- Risk if added too early: hardcoded tips or mock bundle paths could create false confidence
- Notes: tip logic must use recent live data and network conditions
- Resolution status: deferred

## Phase 3

### Lifecycle Tracker And Failure Classifier
- Source: bounty requirement
- Problem solved: judges need submitted, processed, confirmed, finalized stages with timestamps, slots, deltas, and failures
- Why deferred: depends on real submissions and stream observations
- Risk if added too early: classifier could become speculative without real failure evidence
- Notes: include expired blockhash, fee too low, compute exceeded, bundle failure
- Resolution status: deferred

## Phase 4

### Agent Failure Reasoning Plus Tip Intelligence
- Source: bounty AI requirement
- Problem solved: demonstrates real operational decisions beyond sequential automation
- Why deferred: depends on lifecycle and failure signals
- Risk if added too early: agent becomes scripted text around fixed functions
- Notes: expose observation, interpretation, decision, outcome, reflection; keep intent/business decision private; acceptable decision modes include failure reasoning, tip intelligence, submission timing, or autonomous retry with fault injection
- Resolution status: deferred

## Phase 5

### Real Submission Capture And Bounty Packaging
- Source: bounty deliverables
- Problem solved: final submission needs 10 real bundle submissions, at least 2 failures, a separately hosted public architecture document, README answers, and logs
- Why deferred: depends on implementation phases
- Risk if added too early: docs could overclaim before real infrastructure runs
- Notes: logs must be cross-checkable on explorers by slot/signature; architecture doc may be Notion, Figma, Google Docs, or another public URL
- Resolution status: deferred

## Phase 6

### Public Demo CLI Or Report Renderer
- Source: presentation polish
- Problem solved: makes lifecycle receipts and agent reasoning easier for judges to inspect
- Why deferred: not required before running stack works
- Risk if added too early: UI/reporting distracts from infra correctness
- Notes: CLI-first is enough unless time remains
- Resolution status: deferred

## Phase 7

### Post-Bounty Hardening
- Source: future maintainability
- Problem solved: turns hackathon stack into reusable public infrastructure after judging
- Why deferred: outside bounty-critical path
- Risk if added too early: platformization before proof
- Notes: may include provider plugins, richer persistence, CI, and expanded examples
- Resolution status: deferred
