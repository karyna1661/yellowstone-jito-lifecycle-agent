import assert from "node:assert/strict";
import { readYellowstoneProviderConfig, toYellowstoneProviderStatus } from "../../src/solana/yellowstone.provider-env.server.js";

const disabled = readYellowstoneProviderConfig({});
assert.equal(disabled.available, false);
assert.equal(disabled.reason, "DISABLED");
assert.deepEqual(toYellowstoneProviderStatus(disabled), {
  available: false,
  enabled: false,
  endpointConfigured: false,
  tokenConfigured: false,
  commitment: "processed",
  providerLabel: "yellowstone",
  reason: "DISABLED",
});

const missingEndpoint = readYellowstoneProviderConfig({
  YELLOWSTONE_ENABLE: "true",
  YELLOWSTONE_X_TOKEN: "secret-token",
});
assert.equal(missingEndpoint.available, false);
assert.equal(missingEndpoint.reason, "ENDPOINT_REQUIRED");
const missingEndpointStatus = toYellowstoneProviderStatus(missingEndpoint);
assert.equal(missingEndpointStatus.endpointConfigured, false);
assert.equal(missingEndpointStatus.tokenConfigured, true);
assert.equal(JSON.stringify(missingEndpointStatus).includes("secret-token"), false);

const missingToken = readYellowstoneProviderConfig({
  YELLOWSTONE_ENABLE: "true",
  YELLOWSTONE_GRPC_ENDPOINT: "https://example.invalid",
});
assert.equal(missingToken.available, false);
assert.equal(missingToken.reason, "TOKEN_REQUIRED");
const missingTokenStatus = toYellowstoneProviderStatus(missingToken);
assert.equal(missingTokenStatus.endpointConfigured, true);
assert.equal(missingTokenStatus.tokenConfigured, false);

const invalidCommitment = readYellowstoneProviderConfig({
  YELLOWSTONE_ENABLE: "true",
  YELLOWSTONE_GRPC_ENDPOINT: "https://example.invalid",
  YELLOWSTONE_X_TOKEN: "secret-token",
  YELLOWSTONE_COMMITMENT: "unsafe",
});
assert.equal(invalidCommitment.available, false);
assert.equal(invalidCommitment.reason, "INVALID_COMMITMENT");

const available = readYellowstoneProviderConfig({
  YELLOWSTONE_ENABLE: "true",
  YELLOWSTONE_GRPC_ENDPOINT: "https://example.invalid",
  YELLOWSTONE_X_TOKEN: "secret-token",
  YELLOWSTONE_COMMITMENT: " confirmed ",
  YELLOWSTONE_PROVIDER: "solinfra",
});
assert.equal(available.available, true);

if (available.available) {
  assert.equal(available.endpoint, "https://example.invalid");
  assert.equal(available.xToken, "secret-token");
}

const availableStatus = toYellowstoneProviderStatus(available);
assert.equal(availableStatus.available, true);
assert.equal(availableStatus.endpointConfigured, true);
assert.equal(availableStatus.tokenConfigured, true);
assert.equal(availableStatus.providerLabel, "solinfra");
assert.equal(JSON.stringify(availableStatus).includes("secret-token"), false);

console.log("yellowstone.provider-env.contract passed");
