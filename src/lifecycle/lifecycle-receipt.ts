import type { FailureType, LifecycleStage } from "../types.js";

export type EvidencePacket = {
  evidenceId: string;
  policyId: string;
  signature?: string;
  slot: number;
  commitment: LifecycleStage;
  observedAt: string;
  providerLabel: string;
  agentDecisionId?: string;
  failureClassification?: FailureType;
  attemptNumber?: number;
  tipLamports?: number;
};

export type LifecycleReceipt = {
  receiptId: string;
  policyId: string;
  signature: string;
  providerLabel: string;
  attemptNumber: number;
  submittedAt: string;
  processedAt?: string;
  confirmedAt?: string;
  finalizedAt?: string;
  submittedSlot?: number;
  processedSlot?: number;
  confirmedSlot?: number;
  finalizedSlot?: number;
  tipLamports: number;
  memoReference: string;
  failure?: {
    type: FailureType;
    detail: string;
  };
  agentDecisionId?: string;
  evidencePackets: EvidencePacket[];
};

export type ReceiptLatency = {
  submittedToProcessedMs: number | null;
  submittedToConfirmedMs: number | null;
  submittedToFinalizedMs: number | null;
};

const isNonEmptyString = (value: unknown): value is string => typeof value === "string" && value.trim().length > 0;

const isValidIsoDate = (value: string): boolean => {
  const timestamp = Date.parse(value);
  if (Number.isNaN(timestamp)) {
    return false;
  }
  return new Date(timestamp).toISOString() === value;
};

export const validateReceipt = (receipt: LifecycleReceipt): string[] => {
  const errors: string[] = [];

  if (!isNonEmptyString(receipt.receiptId)) {
    errors.push("receiptId is required");
  }

  if (!isNonEmptyString(receipt.policyId)) {
    errors.push("policyId is required");
  }

  if (!isNonEmptyString(receipt.signature)) {
    errors.push("signature is required");
  }

  if (!isNonEmptyString(receipt.providerLabel)) {
    errors.push("providerLabel is required");
  }

  if (!Number.isInteger(receipt.attemptNumber) || receipt.attemptNumber < 1) {
    errors.push("attemptNumber must be a positive integer");
  }

  if (!isValidIsoDate(receipt.submittedAt)) {
    errors.push("submittedAt must be a valid ISO date");
  }

  if (receipt.processedAt != null && !isValidIsoDate(receipt.processedAt)) {
    errors.push("processedAt must be a valid ISO date when present");
  }

  if (receipt.confirmedAt != null && !isValidIsoDate(receipt.confirmedAt)) {
    errors.push("confirmedAt must be a valid ISO date when present");
  }

  if (receipt.finalizedAt != null && !isValidIsoDate(receipt.finalizedAt)) {
    errors.push("finalizedAt must be a valid ISO date when present");
  }

  if (!Number.isInteger(receipt.tipLamports) || receipt.tipLamports < 0) {
    errors.push("tipLamports must be a non-negative integer");
  }

  if (!isNonEmptyString(receipt.memoReference)) {
    errors.push("memoReference is required");
  }

  return errors;
};

export const computeLatency = (receipt: LifecycleReceipt): ReceiptLatency => {
  const submittedMs = Date.parse(receipt.submittedAt);

  if (Number.isNaN(submittedMs)) {
    return {
      submittedToProcessedMs: null,
      submittedToConfirmedMs: null,
      submittedToFinalizedMs: null,
    };
  }

  const processedMs = receipt.processedAt != null ? Date.parse(receipt.processedAt) : NaN;
  const confirmedMs = receipt.confirmedAt != null ? Date.parse(receipt.confirmedAt) : NaN;
  const finalizedMs = receipt.finalizedAt != null ? Date.parse(receipt.finalizedAt) : NaN;

  return {
    submittedToProcessedMs: Number.isNaN(processedMs) ? null : processedMs - submittedMs,
    submittedToConfirmedMs: Number.isNaN(confirmedMs) ? null : confirmedMs - submittedMs,
    submittedToFinalizedMs: Number.isNaN(finalizedMs) ? null : finalizedMs - submittedMs,
  };
};

export const createEvidencePacketId = (prefix: string, slot: number, commitment: LifecycleStage): string =>
  `${prefix}-slot${slot}-${commitment}`;

export const createReceiptId = (policyId: string, attemptNumber: number, signature: string): string =>
  `${policyId}-attempt${attemptNumber}-${signature.slice(0, 8)}`;

export const createLifecycleReceipt = (input: {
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
}): LifecycleReceipt => ({
  receiptId: createReceiptId(input.policyId, input.attemptNumber, input.signature),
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
  evidencePackets: [],
});

export const appendEvidencePacket = (
  receipt: LifecycleReceipt,
  packet: EvidencePacket,
): LifecycleReceipt => ({
  ...receipt,
  evidencePackets: [...receipt.evidencePackets, packet],
});

export const advanceReceiptStage = (
  receipt: LifecycleReceipt,
  stage: LifecycleStage,
  timestamp: string,
  slot?: number,
): LifecycleReceipt => {
  if (!isValidIsoDate(timestamp)) {
    return receipt;
  }

  switch (stage) {
    case "processed":
      return { ...receipt, processedAt: timestamp, processedSlot: slot ?? receipt.processedSlot };
    case "confirmed":
      return { ...receipt, confirmedAt: timestamp, confirmedSlot: slot ?? receipt.confirmedSlot };
    case "finalized":
      return { ...receipt, finalizedAt: timestamp, finalizedSlot: slot ?? receipt.finalizedSlot };
    default:
      return receipt;
  }
};

export const isReceiptFinalized = (receipt: LifecycleReceipt): boolean => receipt.finalizedAt != null;

export const isReceiptFailed = (receipt: LifecycleReceipt): boolean => receipt.failure != null;

export const receiptsByPolicyId = (receipts: readonly LifecycleReceipt[], policyId: string): LifecycleReceipt[] =>
  receipts.filter((receipt) => receipt.policyId === policyId);

export const receiptsBySignature = (receipts: readonly LifecycleReceipt[], signature: string): LifecycleReceipt[] =>
  receipts.filter((receipt) => receipt.signature === signature);

export const receiptsByCommitment = (receipts: readonly LifecycleReceipt[], commitment: LifecycleStage): LifecycleReceipt[] =>
  receipts.filter((receipt) => {
    switch (commitment) {
      case "submitted":
        return true;
      case "processed":
        return receipt.processedAt != null;
      case "confirmed":
        return receipt.confirmedAt != null;
      case "finalized":
        return receipt.finalizedAt != null;
      default:
        return false;
    }
  });

export const receiptsByFailureClassification = (
  receipts: readonly LifecycleReceipt[],
  failureType: FailureType,
): LifecycleReceipt[] => receipts.filter((receipt) => receipt.failure?.type === failureType);

export const receiptsByAgentDecisionId = (
  receipts: readonly LifecycleReceipt[],
  agentDecisionId: string,
): LifecycleReceipt[] => receipts.filter((receipt) => receipt.agentDecisionId === agentDecisionId);

export const receiptSummary = (receipts: readonly LifecycleReceipt[]) => ({
  total: receipts.length,
  finalized: receipts.filter(isReceiptFinalized).length,
  failed: receipts.filter(isReceiptFailed).length,
  successful: receipts.filter((r) => !isReceiptFailed(r) && isReceiptFinalized(r)).length,
});
