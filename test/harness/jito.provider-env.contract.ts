import assert from "node:assert/strict";
import { readJitoProviderConfig, toJitoProviderStatus } from "../../src/solana/jito.provider-env.server.js";

const missingAll = readJitoProviderConfig({});
assert.equal(missingAll.available, false);
assert.equal(missingAll.reason, "BLOCK_ENGINE_URL_REQUIRED");
assert.deepEqual(toJitoProviderStatus(missingAll), {
  available: false,
  blockEngineConfigured: false,
  rpcConfigured: false,
  providerLabel: "jito",
  reason: "BLOCK_ENGINE_URL_REQUIRED",
});

const missingRpc = readJitoProviderConfig({
  JITO_BLOCK_ENGINE_URL: "https://block-engine.example.invalid",
});
assert.equal(missingRpc.available, false);
assert.equal(missingRpc.reason, "RPC_URL_REQUIRED");
assert.equal(toJitoProviderStatus(missingRpc).blockEngineConfigured, true);
assert.equal(toJitoProviderStatus(missingRpc).rpcConfigured, false);

const available = readJitoProviderConfig({
  JITO_BLOCK_ENGINE_URL: " https://block-engine.example.invalid ",
  SOLANA_RPC_URL: " https://rpc.example.invalid ",
  JITO_PROVIDER: "solinfra-jito",
});
assert.equal(available.available, true);

if (available.available) {
  assert.equal(available.blockEngineUrl, "https://block-engine.example.invalid");
  assert.equal(available.rpcUrl, "https://rpc.example.invalid");
}

const status = toJitoProviderStatus(available);
assert.deepEqual(status, {
  available: true,
  blockEngineConfigured: true,
  rpcConfigured: true,
  providerLabel: "solinfra-jito",
  reason: undefined,
});
assert.equal(JSON.stringify(status).includes("https://block-engine.example.invalid"), false);
assert.equal(JSON.stringify(status).includes("https://rpc.example.invalid"), false);

console.log("jito.provider-env.contract passed");
