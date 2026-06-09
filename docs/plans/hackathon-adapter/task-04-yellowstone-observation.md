# Task 04: Yellowstone Observation

## Objective

Add a server-only Yellowstone/Geyser observation module for slot, leader, transaction, and optional account evidence. Do not import Yellowstone dependencies into React/client components.

## Files to Modify

- `src/solana/yellowstone.provider-env.server.ts`
- `src/solana/yellowstone.observation.server.ts`
- `test/harness/yellowstone.provider-env.contract.ts`
- `test/harness/yellowstone.observation-normalizer.contract.ts`

## Test & Success Criteria

- Environment contract supports `YELLOWSTONE_ENABLE`, `YELLOWSTONE_GRPC_ENDPOINT`, `YELLOWSTONE_X_TOKEN`, `YELLOWSTONE_COMMITMENT`, and `YELLOWSTONE_PROVIDER`.
- Disabled or incomplete env returns unavailable status without throwing secrets or tokens.
- Normalizer converts mocked Yellowstone payloads into `NetworkObservation` or `EvidencePacket` records.
- Tests prove no provider token is included in normalized output.
- No client-side imports of Yellowstone packages exist.

## Scaffolding/Template Code

```ts
export type NetworkObservation = {
  slot: number;
  signature?: string;
  accountKeys?: string[];
  programId?: string;
  observedAt: string;
  commitment: string;
  providerLabel: string;
  raw?: unknown;
};
```
