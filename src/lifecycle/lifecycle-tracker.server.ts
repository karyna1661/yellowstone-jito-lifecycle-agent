import type { FailureType, LifecycleStage } from "../types.js";
import { classifyFailure, type FailureClassifierInput } from "./failure-classifier.js";
import {
  advanceReceiptStage,
  appendEvidencePacket,
  createEvidencePacketId,
  createLifecycleReceipt,
  type LifecycleReceipt,
  type EvidencePacket,
} from "./lifecycle-receipt.js";

export type TrackerConfig = {
  receipts: LifecycleReceipt[];
};

export type StreamEvidence = {
  signature: string;
  stage: LifecycleStage;
  slot: number;
  timestamp: string;
  providerLabel: string;
  policyId?: string;
  attemptNumber?: number;
  tipLamports?: number;
  memoReference?: string;
  agentDecisionId?: string;
};

export type BundleSubmissionInput = {
  policyId: string;
  signature: string;
  providerLabel: string;
  attemptNumber: number;
  submittedAt: string;
  submittedSlot?: number;
  tipLamports: number;
  memoReference: string;
  failure?: {
    type: FailureType;
    detail: string;
  };
  agentDecisionId?: string;
};

export type TrackerOutcome = {
  receipt: LifecycleReceipt;
  events: TrackerEvent[];
};

export type TrackerEvent =
  | { type: "receipt_created"; receiptId: string; signature: string }
  | { type: "evidence_appended"; receiptId: string; evidenceId: string; stage: LifecycleStage }
  | { type: "stage_advanced"; receiptId: string; stage: LifecycleStage; timestamp: string; slot?: number }
  | { type: "failure_classified"; receiptId: string; failureType: FailureType; detail: string };

const isNonEmptyString = (value: unknown): value is string => typeof value === "string" && value.trim().length > 0;

const isValidIsoDate = (value: string): boolean => {
  const timestamp = Date.parse(value);
  if (Number.isNaN(timestamp)) {
    return false;
  }
  return new Date(timestamp).toISOString() === value;
};

export const createTracker = (config: TrackerConfig): TrackerConfig => ({
  receipts: [...config.receipts],
});

export const recordSubmission = (
  tracker: TrackerConfig,
  input: BundleSubmissionInput,
): TrackerOutcome => {
  const receipt = createLifecycleReceipt({
    policyId: input.policyId,
    signature: input.signature,
    providerLabel: input.providerLabel,
    attemptNumber: input.attemptNumber,
    submittedAt: input.submittedAt,
    submittedSlot: input.submittedSlot,
    tipLamports: input.tipLamports,
    memoReference: input.memoReference,
    failure: input.failure,
    agentDecisionId: input.agentDecisionId,
  });

  const events: TrackerEvent[] = [
    { type: "receipt_created", receiptId: receipt.receiptId, signature: input.signature },
  ];

  tracker.receipts.push(receipt);

  return { receipt, events };
};

const processStageEvidence = (
  receipt: LifecycleReceipt,
  evidence: StreamEvidence,
  providerLabel: string,
): { updatedReceipt: LifecycleReceipt; events: TrackerEvent[] } => {
  const events: TrackerEvent[] = [];
  let updatedReceipt = receipt;

  const evidencePacket: EvidencePacket = {
    evidenceId: createEvidencePacketId(receipt.receiptId, evidence.slot, evidence.stage),
    policyId: receipt.policyId,
    signature: receipt.signature,
    slot: evidence.slot,
    commitment: evidence.stage,
    observedAt: evidence.timestamp,
    providerLabel,
    agentDecisionId: receipt.agentDecisionId,
    failureClassification: receipt.failure?.type,
    attemptNumber: receipt.attemptNumber,
    tipLamports: receipt.tipLamports,
  };

  updatedReceipt = appendEvidencePacket(updatedReceipt, evidencePacket);
  events.push({
    type: "evidence_appended",
    receiptId: updatedReceipt.receiptId,
    evidenceId: evidencePacket.evidenceId,
    stage: evidence.stage,
  });

  const advancedReceipt = advanceReceiptStage(updatedReceipt, evidence.stage, evidence.timestamp, evidence.slot);
  if (advancedReceipt !== updatedReceipt) {
    updatedReceipt = advancedReceipt;
    events.push({
      type: "stage_advanced",
      receiptId: updatedReceipt.receiptId,
      stage: evidence.stage,
      timestamp: evidence.timestamp,
      slot: evidence.slot,
    });
  }

  return { updatedReceipt, events };
};

export const processStreamEvidence = (
  tracker: TrackerConfig,
  evidence: StreamEvidence,
): TrackerOutcome | undefined => {
  const receipt = tracker.receipts.find((r) => r.signature === evidence.signature);
  if (receipt == null) {
    return undefined;
  }

  const { updatedReceipt, events } = processStageEvidence(receipt, evidence, evidence.providerLabel);

  const index = tracker.receipts.findIndex((r) => r.signature === evidence.signature);
  if (index !== -1) {
    tracker.receipts[index] = updatedReceipt;
  }

  return { receipt: updatedReceipt, events };
};

export const classifyAndRecordFailure = (
  tracker: TrackerConfig,
  receiptId: string,
  classifierInput: FailureClassifierInput,
): TrackerOutcome | undefined => {
  const receipt = tracker.receipts.find((r) => r.receiptId === receiptId);
  if (receipt == null) {
    return undefined;
  }

  const classification = classifyFailure(classifierInput);
  if (!classification.classified) {
    return undefined;
  }

  const updatedReceipt: LifecycleReceipt = {
    ...receipt,
    failure: {
      type: classification.failureType,
      detail: classification.detail,
    },
  };

  const index = tracker.receipts.findIndex((r) => r.receiptId === receiptId);
  if (index !== -1) {
    tracker.receipts[index] = updatedReceipt;
  }

  const events: TrackerEvent[] = [
    {
      type: "failure_classified",
      receiptId: updatedReceipt.receiptId,
      failureType: classification.failureType,
      detail: classification.detail,
    },
  ];

  return { receipt: updatedReceipt, events };
};

export const getReceipts = (tracker: TrackerConfig): readonly LifecycleReceipt[] => tracker.receipts;

export const getReceiptBySignature = (tracker: TrackerConfig, signature: string): LifecycleReceipt | undefined =>
  tracker.receipts.find((r) => r.signature === signature);

export const getReceiptById = (tracker: TrackerConfig, receiptId: string): LifecycleReceipt | undefined =>
  tracker.receipts.find((r) => r.receiptId === receiptId);

export const getFailedReceipts = (tracker: TrackerConfig): LifecycleReceipt[] =>
  tracker.receipts.filter((r) => r.failure != null);

export const getFinalizedReceipts = (tracker: TrackerConfig): LifecycleReceipt[] =>
  tracker.receipts.filter((r) => r.finalizedAt != null);

export const getReceiptsByPolicyId = (tracker: TrackerConfig, policyId: string): LifecycleReceipt[] =>
  tracker.receipts.filter((r) => r.policyId === policyId);

export const getTrackerSummary = (tracker: TrackerConfig) => ({
  total: tracker.receipts.length,
  finalized: getFinalizedReceipts(tracker).length,
  failed: getFailedReceipts(tracker).length,
  successful: getFinalizedReceipts(tracker).filter((r) => r.failure == null).length,
});
