import assert from "node:assert/strict";
import { classifyFailure } from "../../src/lifecycle/failure-classifier.js";

const providerUnavailableResult = classifyFailure({
  providerStatus: "PROVIDER_UNAVAILABLE",
  providerLabel: "jito",
});
assert.equal(providerUnavailableResult.classified, true);
assert.equal(providerUnavailableResult.failureType, "BUNDLE_FAILURE");
assert.ok(providerUnavailableResult.detail.includes("unavailable"));

const inputRejectedResult = classifyFailure({
  providerStatus: "INPUT_REJECTED",
  providerLabel: "jito",
});
assert.equal(inputRejectedResult.classified, true);
assert.equal(inputRejectedResult.failureType, "FEE_TOO_LOW");

const providerRejectedNoErrorResult = classifyFailure({
  providerStatus: "PROVIDER_REJECTED",
  providerLabel: "jito",
  httpStatus: 500,
});
assert.equal(providerRejectedNoErrorResult.classified, true);
assert.equal(providerRejectedNoErrorResult.failureType, "BUNDLE_FAILURE");

const providerRejectedBlockhashErrorResult = classifyFailure({
  providerStatus: "PROVIDER_REJECTED",
  providerLabel: "jito",
  httpStatus: 400,
  rawResponse: { error: { message: "Blockhash has expired", code: -32000 } },
});
assert.equal(providerRejectedBlockhashErrorResult.classified, true);
assert.equal(providerRejectedBlockhashErrorResult.failureType, "EXPIRED_BLOCKHASH");
assert.ok(providerRejectedBlockhashErrorResult.detail.includes("Blockhash has expired"));

const providerRejectedFeeErrorResult = classifyFailure({
  providerStatus: "PROVIDER_REJECTED",
  providerLabel: "jito",
  httpStatus: 400,
  rawResponse: { error: { message: "Fee too low for bundle", code: -32001 } },
});
assert.equal(providerRejectedFeeErrorResult.classified, true);
assert.equal(providerRejectedFeeErrorResult.failureType, "FEE_TOO_LOW");
assert.ok(providerRejectedFeeErrorResult.detail.includes("Fee too low"));

const providerRejectedComputeErrorResult = classifyFailure({
  providerStatus: "PROVIDER_REJECTED",
  providerLabel: "jito",
  httpStatus: 400,
  rawResponse: { error: { message: "Compute budget exceeded", code: -32002 } },
});
assert.equal(providerRejectedComputeErrorResult.classified, true);
assert.equal(providerRejectedComputeErrorResult.failureType, "COMPUTE_EXCEEDED");
assert.ok(providerRejectedComputeErrorResult.detail.includes("Compute budget exceeded"));

const providerRejectedBundleErrorResult = classifyFailure({
  providerStatus: "PROVIDER_REJECTED",
  providerLabel: "jito",
  httpStatus: 400,
  rawResponse: { error: { message: "Bundle failed to land", code: -32003 } },
});
assert.equal(providerRejectedBundleErrorResult.classified, true);
assert.equal(providerRejectedBundleErrorResult.failureType, "BUNDLE_FAILURE");
assert.ok(providerRejectedBundleErrorResult.detail.includes("Bundle failed to land"));

const providerRejectedGenericResult = classifyFailure({
  providerStatus: "PROVIDER_REJECTED",
  providerLabel: "jito",
  httpStatus: 400,
  rawResponse: { error: { message: "Unknown error", code: -32004 } },
});
assert.equal(providerRejectedGenericResult.classified, true);
assert.equal(providerRejectedGenericResult.failureType, "BUNDLE_FAILURE");

const providerAcceptedResult = classifyFailure({
  providerStatus: "PROVIDER_ACKNOWLEDGED",
  providerLabel: "jito",
});
assert.equal(providerAcceptedResult.classified, false);

console.log("failure-classifier.contract passed");
