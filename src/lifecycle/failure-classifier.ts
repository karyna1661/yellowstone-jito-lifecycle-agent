import type { FailureType } from "../types.js";

/**
 * FAILURE CLASSIFIER - RECEIPT ONLY
 *
 * This module classifies failures for lifecycle receipts and logging.
 * It is NOT used for agent decisions.
 *
 * Agent decisions come from:
 * - Raw observation (slot, latency, leader, failure rate)
 * - Derived metrics (failureRate, avgConfirmationMs, leaderScore)
 *
 * Classified failures appear in receipts for judge verification.
 * They do NOT feed back into tip strategy, retry logic, or action selection.
 */

export type FailureClassifierInput = {
  providerStatus: string;
  providerLabel: string;
  rawResponse?: unknown;
  httpStatus?: number;
};

export type FailureClassificationResult = {
  classified: boolean;
  failureType: FailureType;
  detail: string;
};

const isBundleRpcError = (rawResponse: unknown, httpStatus: number | undefined): boolean => {
  if (typeof rawResponse !== "object" || rawResponse == null) {
    return false;
  }

  const response = rawResponse as Record<string, unknown>;
  const error = response.error;

  if (typeof error !== "object" || error == null) {
    return false;
  }

  const errorRecord = error as Record<string, unknown>;

  if (httpStatus != null && httpStatus >= 400) {
    return true;
  }

  if (errorRecord.message != null || errorRecord.code != null) {
    return true;
  }

  return false;
};

const extractErrorMessage = (rawResponse: unknown): string | undefined => {
  if (typeof rawResponse !== "object" || rawResponse == null) {
    return undefined;
  }

  const response = rawResponse as Record<string, unknown>;
  const error = response.error;

  if (typeof error !== "object" || error == null) {
    return undefined;
  }

  const errorRecord = error as Record<string, unknown>;

  if (typeof errorRecord.message === "string") {
    return errorRecord.message;
  }

  return undefined;
};

export const classifyFailure = (input: FailureClassifierInput): FailureClassificationResult => {
  if (input.providerStatus === "PROVIDER_UNAVAILABLE") {
    return {
      classified: true,
      failureType: "BUNDLE_FAILURE",
      detail: `Provider unavailable: ${input.providerLabel}`,
    };
  }

  if (input.providerStatus === "INPUT_REJECTED") {
    return {
      classified: true,
      failureType: "FEE_TOO_LOW",
      detail: "Input rejected by provider",
    };
  }

  if (input.providerStatus === "PROVIDER_REJECTED") {
    if (!isBundleRpcError(input.rawResponse, input.httpStatus)) {
      return {
        classified: true,
        failureType: "BUNDLE_FAILURE",
        detail: "Provider rejected bundle",
      };
    }

    const errorMessage = extractErrorMessage(input.rawResponse);

    if (errorMessage != null) {
      const lowerMessage = errorMessage.toLowerCase();

      if (lowerMessage.includes("blockhash") || lowerMessage.includes("expired")) {
        return {
          classified: true,
          failureType: "EXPIRED_BLOCKHASH",
          detail: errorMessage,
        };
      }

      if (lowerMessage.includes("fee") || lowerMessage.includes("tip")) {
        return {
          classified: true,
          failureType: "FEE_TOO_LOW",
          detail: errorMessage,
        };
      }

      if (lowerMessage.includes("compute") || lowerMessage.includes("exceeded")) {
        return {
          classified: true,
          failureType: "COMPUTE_EXCEEDED",
          detail: errorMessage,
        };
      }

      if (lowerMessage.includes("bundle")) {
        return {
          classified: true,
          failureType: "BUNDLE_FAILURE",
          detail: errorMessage,
        };
      }
    }

    return {
      classified: true,
      failureType: "BUNDLE_FAILURE",
      detail: "Provider rejected bundle",
    };
  }

  return {
    classified: false,
    failureType: "BUNDLE_FAILURE",
    detail: "No failure detected",
  };
};
