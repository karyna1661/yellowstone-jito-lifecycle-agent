import assert from "node:assert/strict";
import {
  createObservationBuffer,
  createYellowstoneObservationStatus,
  normalizeYellowstonePayload,
  projectObservationFrame,
} from "../../src/solana/yellowstone.observation.server.js";
import { readYellowstoneProviderConfig } from "../../src/solana/yellowstone.provider-env.server.js";

const observedAt = "2026-05-31T00:00:00.000Z";
const providerLabel = "solinfra";

const slotEvent = normalizeYellowstonePayload(
  {
    kind: "slot",
    slot: 123,
    blockhash: "blockhash-123",
    leaderIdentity: "leader-a",
    token: "secret-token",
  },
  { observedAt, providerLabel, commitment: "processed" },
);

assert.equal(slotEvent.source, "yellowstone");
assert.equal(slotEvent.kind, "slot");
assert.equal(slotEvent.slot, 123);
assert.equal(slotEvent.blockhash, "blockhash-123");
assert.equal(slotEvent.leaderIdentity, "leader-a");
assert.equal(JSON.stringify(slotEvent).includes("secret-token"), false);

const slotEventWithDifferentToken = normalizeYellowstonePayload(
  {
    kind: "slot",
    slot: 123,
    blockhash: "blockhash-123",
    leaderIdentity: "leader-a",
    token: "different-secret-token",
  },
  { observedAt, providerLabel, commitment: "processed" },
);
assert.equal(slotEvent.rawPayloadRef, slotEventWithDifferentToken.rawPayloadRef);

const leaderEvent = normalizeYellowstonePayload(
  {
    leader: {
      slot: 123,
      identity: "leader-a",
    },
  },
  { observedAt, providerLabel, commitment: "processed" },
);
assert.equal(leaderEvent.kind, "leader");
assert.equal(leaderEvent.leaderIdentity, "leader-a");

const transactionEvent = normalizeYellowstonePayload(
  {
    transaction: {
      slot: 124,
      signature: "sig-124",
      accountKeys: ["account-a", "account-b"],
      programId: "program-a",
      status: "confirmed",
    },
    commitment: "confirmed",
  },
  { observedAt, providerLabel, commitment: "processed" },
);

assert.equal(transactionEvent.kind, "transaction");
assert.equal(transactionEvent.signature, "sig-124");
assert.deepEqual(transactionEvent.accountKeys, ["account-a", "account-b"]);
assert.equal(transactionEvent.programId, "program-a");
assert.equal(transactionEvent.transactionSignal, "confirmed");
assert.equal(transactionEvent.commitment, "confirmed");

const unsupportedStatusEvent = normalizeYellowstonePayload(
  {
    transaction: {
      slot: 124,
      signature: "sig-unsupported-status",
      status: "failed",
    },
  },
  { observedAt, providerLabel, commitment: "processed" },
);
assert.equal(unsupportedStatusEvent.kind, "transaction");
assert.equal(unsupportedStatusEvent.transactionSignal, undefined);

const accountEvent = normalizeYellowstonePayload(
  {
    account: {
      slot: 125,
      owner: "program-b",
    },
  },
  { observedAt, providerLabel, commitment: "processed" },
);

assert.equal(accountEvent.kind, "account");
assert.equal(accountEvent.programId, "program-b");

const buffer = createObservationBuffer(2);
buffer.ingest(slotEvent);
buffer.ingest(transactionEvent);
buffer.ingest(transactionEvent);
buffer.ingest(accountEvent);
assert.equal(buffer.values().length, 2);

const frame = projectObservationFrame(buffer.values(), {
  generatedAt: "2026-05-31T00:00:01.000Z",
  maxEvents: 10,
});

assert.equal(frame.currentSlot, 125);
assert.equal(frame.transactionSignals.length, 1);
assert.deepEqual(frame.transactionSignals[0], {
  signature: "sig-124",
  slot: 124,
  signal: "confirmed",
  observedAt,
});

const frameJson = JSON.stringify(frame).toLowerCase();
assert.equal(frameJson.includes("retry"), false);
assert.equal(frameJson.includes("tip"), false);
assert.equal(frameJson.includes("policy"), false);
assert.equal(frameJson.includes("congest"), false);
assert.equal(frameJson.includes("failure"), false);
assert.equal(frameJson.includes("reason"), false);

const status = createYellowstoneObservationStatus(
  readYellowstoneProviderConfig({
    YELLOWSTONE_ENABLE: "true",
    YELLOWSTONE_GRPC_ENDPOINT: "https://example.invalid",
    YELLOWSTONE_X_TOKEN: "secret-token",
  }),
);
assert.deepEqual(status, {
  ready: true,
  providerLabel: "yellowstone",
});
assert.equal(JSON.stringify(status).includes("secret-token"), false);

console.log("yellowstone.observation-normalizer.contract passed");
