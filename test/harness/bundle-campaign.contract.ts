import assert from "node:assert/strict";
import { Keypair } from "@solana/web3.js";
import { runCampaign, type CampaignResult } from "../../src/runtime/bundle-campaign.js";
import { createYellowstoneStreamClient } from "../../src/stream/yellowstone-stream.js";
import { createDemoExecutionPolicy } from "../../src/index.js";

const streamClient = createYellowstoneStreamClient({
  endpoint: "http://localhost:8899",
  commitment: "confirmed",
  reconnect: false,
});

await streamClient.connect();
assert.equal(streamClient.isConnected(), true);

const policy = createDemoExecutionPolicy(new Date().toISOString());
const payer = Keypair.generate();

const result = await runCampaign({
  policy,
  streamClient,
  payer,
  targetSubmissions: 5,
  targetFailures: 1,
  tipSamples: [1_000, 2_000, 3_000],
});

assert.ok(result.summary.total > 0);
assert.ok(result.receipts.length > 0);
assert.ok(result.decisions.length > 0);

const failedReceipts = result.receipts.filter((r) => r.failure != null);
assert.ok(failedReceipts.length >= 1, "Should have at least 1 failure");

const successfulReceipts = result.receipts.filter((r) => r.failure == null && r.finalizedAt != null);
assert.ok(successfulReceipts.length >= 1, "Should have at least 1 successful receipt");

for (const receipt of result.receipts) {
  assert.ok(receipt.receiptId.length > 0);
  assert.ok(receipt.policyId.length > 0);
  assert.ok(receipt.signature.length > 0);
  assert.ok(receipt.submittedAt.length > 0);
  assert.ok(receipt.tipLamports >= 0);
}

for (const decision of result.decisions) {
  assert.ok(decision.decisionId.length > 0);
  assert.ok(decision.action.length > 0);
  assert.ok(decision.reason.length > 0);
  assert.ok(decision.tipLamports > 0);
  assert.ok(decision.networkState.length > 0);
}

await streamClient.disconnect();
assert.equal(streamClient.isConnected(), false);

console.log("bundle-campaign.contract passed");
