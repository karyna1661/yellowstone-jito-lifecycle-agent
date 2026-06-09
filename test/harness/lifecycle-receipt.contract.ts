import assert from "node:assert/strict";
import {
  advanceReceiptStage,
  appendEvidencePacket,
  computeLatency,
  createEvidencePacketId,
  createLifecycleReceipt,
  createReceiptId,
  isReceiptFailed,
  isReceiptFinalized,
  receiptSummary,
  receiptsByCommitment,
  receiptsByFailureClassification,
  receiptsByPolicyId,
  receiptsBySignature,
  validateReceipt,
  type LifecycleReceipt,
} from "../../src/lifecycle/lifecycle-receipt.js";
import {
  classifyAndRecordFailure,
  createTracker,
  getFailedReceipts,
  getFinalizedReceipts,
  getReceiptById,
  getReceiptBySignature,
  getReceipts,
  getReceiptsByPolicyId,
  getTrackerSummary,
  processStreamEvidence,
  recordSubmission,
} from "../../src/lifecycle/lifecycle-tracker.server.js";

const receipt = createLifecycleReceipt({
  policyId: "policy-1",
  signature: "5VERv8NMhJQV9LkA4Rb4kCjMGMusWKqCjUzRnCt12345",
  providerLabel: "jito",
  attemptNumber: 1,
  submittedAt: "2026-06-01T00:00:00.000Z",
  submittedSlot: 100,
  tipLamports: 5_000,
  memoReference: "test-memo",
});

assert.equal(receipt.receiptId, createReceiptId("policy-1", 1, "5VERv8NMhJQV9LkA4Rb4kCjMGMusWKqCjUzRnCt12345"));
assert.equal(receipt.policyId, "policy-1");
assert.equal(receipt.signature, "5VERv8NMhJQV9LkA4Rb4kCjMGMusWKqCjUzRnCt12345");
assert.equal(receipt.providerLabel, "jito");
assert.equal(receipt.attemptNumber, 1);
assert.equal(receipt.submittedAt, "2026-06-01T00:00:00.000Z");
assert.equal(receipt.submittedSlot, 100);
assert.equal(receipt.tipLamports, 5_000);
assert.equal(receipt.memoReference, "test-memo");
assert.equal(receipt.evidencePackets.length, 0);
assert.equal(isReceiptFailed(receipt), false);
assert.equal(isReceiptFinalized(receipt), false);

const validationErrors = validateReceipt(receipt);
assert.equal(validationErrors.length, 0);

const invalidReceipt = createLifecycleReceipt({
  policyId: "",
  signature: "",
  providerLabel: "",
  attemptNumber: 0,
  submittedAt: "invalid-date",
  tipLamports: -1,
  memoReference: "",
});
const invalidErrors = validateReceipt(invalidReceipt);
assert.ok(invalidErrors.length > 0);
assert.ok(invalidErrors.some((e) => e.includes("policyId")));
assert.ok(invalidErrors.some((e) => e.includes("signature")));
assert.ok(invalidErrors.some((e) => e.includes("providerLabel")));
assert.ok(invalidErrors.some((e) => e.includes("attemptNumber")));
assert.ok(invalidErrors.some((e) => e.includes("submittedAt")));
assert.ok(invalidErrors.some((e) => e.includes("tipLamports")));
assert.ok(invalidErrors.some((e) => e.includes("memoReference")));

const processedReceipt = advanceReceiptStage(receipt, "processed", "2026-06-01T00:00:01.000Z", 101);
assert.equal(processedReceipt.processedAt, "2026-06-01T00:00:01.000Z");
assert.equal(processedReceipt.processedSlot, 101);
assert.equal(processedReceipt.confirmedAt, undefined);

const confirmedReceipt = advanceReceiptStage(processedReceipt, "confirmed", "2026-06-01T00:00:02.000Z", 102);
assert.equal(confirmedReceipt.processedAt, "2026-06-01T00:00:01.000Z");
assert.equal(confirmedReceipt.confirmedAt, "2026-06-01T00:00:02.000Z");
assert.equal(confirmedReceipt.confirmedSlot, 102);

const finalizedReceipt = advanceReceiptStage(confirmedReceipt, "finalized", "2026-06-01T00:00:03.000Z", 103);
assert.equal(finalizedReceipt.finalizedAt, "2026-06-01T00:00:03.000Z");
assert.equal(finalizedReceipt.finalizedSlot, 103);
assert.equal(isReceiptFinalized(finalizedReceipt), true);

const invalidTimestampReceipt = advanceReceiptStage(receipt, "processed", "invalid-date");
assert.equal(invalidTimestampReceipt, receipt);

const latency = computeLatency(finalizedReceipt);
assert.equal(latency.submittedToProcessedMs, 1000);
assert.equal(latency.submittedToConfirmedMs, 2000);
assert.equal(latency.submittedToFinalizedMs, 3000);

const receiptWithFailure = createLifecycleReceipt({
  policyId: "policy-1",
  signature: "5VERv8NMhJQV9LkA4Rb4kCjMGMusWKqCjUzRnCt12345",
  providerLabel: "jito",
  attemptNumber: 2,
  submittedAt: "2026-06-01T00:00:04.000Z",
  tipLamports: 5_000,
  memoReference: "test-memo",
  failure: {
    type: "EXPIRED_BLOCKHASH",
    detail: "Blockhash has expired",
  },
});
assert.equal(isReceiptFailed(receiptWithFailure), true);
assert.equal(receiptWithFailure.failure?.type, "EXPIRED_BLOCKHASH");

const tracker = createTracker({ receipts: [] });
const submission1 = recordSubmission(tracker, {
  policyId: "policy-1",
  signature: "5VERv8NMhJQV9LkA4Rb4kCjMGMusWKqCjUzRnCt12345",
  providerLabel: "jito",
  attemptNumber: 1,
  submittedAt: "2026-06-01T00:00:00.000Z",
  submittedSlot: 100,
  tipLamports: 5_000,
  memoReference: "test-memo",
});
assert.equal(submission1.events.length, 1);
assert.equal(submission1.events[0].type, "receipt_created");
assert.equal(getReceipts(tracker).length, 1);

const submission2 = recordSubmission(tracker, {
  policyId: "policy-1",
  signature: "5VERv8NMhJQV9LkA4Rb4kCjMGMusWKqCjUzRnCt12346",
  providerLabel: "jito",
  attemptNumber: 2,
  submittedAt: "2026-06-01T00:00:04.000Z",
  tipLamports: 6_000,
  memoReference: "test-memo",
  failure: {
    type: "BUNDLE_FAILURE",
    detail: "Provider rejected bundle",
  },
});
assert.equal(getReceipts(tracker).length, 2);
assert.equal(getFailedReceipts(tracker).length, 1);

const evidence1 = processStreamEvidence(tracker, {
  signature: "5VERv8NMhJQV9LkA4Rb4kCjMGMusWKqCjUzRnCt12345",
  stage: "processed",
  slot: 101,
  timestamp: "2026-06-01T00:00:01.000Z",
  providerLabel: "jito",
});
assert.ok(evidence1);
assert.equal(evidence1.events.length, 2);
assert.equal(evidence1.events[0].type, "evidence_appended");
assert.equal(evidence1.events[1].type, "stage_advanced");

const evidence2 = processStreamEvidence(tracker, {
  signature: "5VERv8NMhJQV9LkA4Rb4kCjMGMusWKqCjUzRnCt12345",
  stage: "confirmed",
  slot: 102,
  timestamp: "2026-06-01T00:00:02.000Z",
  providerLabel: "jito",
});
assert.ok(evidence2);

const evidence3 = processStreamEvidence(tracker, {
  signature: "5VERv8NMhJQV9LkA4Rb4kCjMGMusWKqCjUzRnCt12345",
  stage: "finalized",
  slot: 103,
  timestamp: "2026-06-01T00:00:03.000Z",
  providerLabel: "jito",
});
assert.ok(evidence3);

const receipt1 = getReceiptBySignature(tracker, "5VERv8NMhJQV9LkA4Rb4kCjMGMusWKqCjUzRnCt12345");
assert.ok(receipt1);
assert.equal(receipt1.processedAt, "2026-06-01T00:00:01.000Z");
assert.equal(receipt1.confirmedAt, "2026-06-01T00:00:02.000Z");
assert.equal(receipt1.finalizedAt, "2026-06-01T00:00:03.000Z");
assert.equal(receipt1.processedSlot, 101);
assert.equal(receipt1.confirmedSlot, 102);
assert.equal(receipt1.finalizedSlot, 103);
assert.equal(receipt1.evidencePackets.length, 3);

const trackerReceipts = getReceipts(tracker);
assert.equal(trackerReceipts.length, 2);
assert.equal(receiptsByPolicyId(trackerReceipts, "policy-1").length, 2);
assert.equal(receiptsBySignature(trackerReceipts, "5VERv8NMhJQV9LkA4Rb4kCjMGMusWKqCjUzRnCt12345").length, 1);
assert.equal(receiptsByCommitment(trackerReceipts, "finalized").length, 1);
assert.equal(receiptsByFailureClassification(trackerReceipts, "BUNDLE_FAILURE").length, 1);

const summary = getTrackerSummary(tracker);
assert.equal(summary.total, 2);
assert.equal(summary.finalized, 1);
assert.equal(summary.failed, 1);
assert.equal(summary.successful, 1);

const receiptSummaryResult = receiptSummary(trackerReceipts);
assert.equal(receiptSummaryResult.total, 2);
assert.equal(receiptSummaryResult.finalized, 1);
assert.equal(receiptSummaryResult.failed, 1);
assert.equal(receiptSummaryResult.successful, 1);

const evidencePacketId = createEvidencePacketId("receipt-1", 100, "processed");
assert.equal(evidencePacketId, "receipt-1-slot100-processed");

const failureClassificationResult = classifyAndRecordFailure(
  tracker,
  submission2.receipt.receiptId,
  {
    providerStatus: "PROVIDER_REJECTED",
    providerLabel: "jito",
    httpStatus: 400,
    rawResponse: { error: { message: "Blockhash has expired" } },
  },
);
assert.ok(failureClassificationResult);
assert.equal(failureClassificationResult.events.length, 1);
assert.equal(failureClassificationResult.events[0].type, "failure_classified");
assert.equal(failureClassificationResult.receipt.failure?.type, "EXPIRED_BLOCKHASH");

const nonexistentEvidence = processStreamEvidence(tracker, {
  signature: "nonexistent-signature",
  stage: "processed",
  slot: 200,
  timestamp: "2026-06-01T00:00:10.000Z",
  providerLabel: "jito",
});
assert.equal(nonexistentEvidence, undefined);

const nonexistentFailure = classifyAndRecordFailure(tracker, "nonexistent-receipt-id", {
  providerStatus: "PROVIDER_REJECTED",
  providerLabel: "jito",
});
assert.equal(nonexistentFailure, undefined);

const getReceiptByIdResult = getReceiptById(tracker, submission1.receipt.receiptId);
assert.ok(getReceiptByIdResult);

const getReceiptBySignatureResult = getReceiptBySignature(tracker, "nonexistent-signature");
assert.equal(getReceiptBySignatureResult, undefined);

const getReceiptByIdNonexistent = getReceiptById(tracker, "nonexistent-receipt-id");
assert.equal(getReceiptByIdNonexistent, undefined);

const getReceiptsByPolicyIdResult = getReceiptsByPolicyId(tracker, "policy-1");
assert.equal(getReceiptsByPolicyIdResult.length, 2);

const getFinalizedReceiptsResult = getFinalizedReceipts(tracker);
assert.equal(getFinalizedReceiptsResult.length, 1);

const getFailedReceiptsResult = getFailedReceipts(tracker);
assert.equal(getFailedReceiptsResult.length, 1);

console.log("lifecycle-receipt.contract passed");
