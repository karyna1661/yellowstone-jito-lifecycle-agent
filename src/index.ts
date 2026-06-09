import "dotenv/config";
import type {
  AgentDecision,
  AgentObservation,
  ExecutionAttemptState,
  ExecutionGateDecision,
  ExecutionPolicy,
  PolicyRejectReason,
  PolicyValidationResult,
} from "./types.js";

export type {
  AgentDecision,
  AgentObservation,
  ExecutionAction,
  ExecutionAttemptState,
  ExecutionGate,
  ExecutionGateDecision,
  ExecutionPolicy,
  PolicyGateReason,
  PolicyRejectReason,
  PolicyValidationResult,
} from "./types.js";

const isNonEmptyString = (value: unknown): value is string => typeof value === "string" && value.trim().length > 0;

const isPositiveInteger = (value: unknown): value is number => typeof value === "number" && Number.isInteger(value) && value > 0;

const isValidIsoDate = (value: string): boolean => {
  const timestamp = Date.parse(value);

  if (Number.isNaN(timestamp)) {
    return false;
  }

  return new Date(timestamp).toISOString() === value;
};

export const validateExecutionPolicy = (policy: ExecutionPolicy): PolicyValidationResult => {
  const reasons: PolicyRejectReason[] = [];

  if (!isNonEmptyString(policy.policyId)) {
    reasons.push("POLICY_ID_REQUIRED");
  }

  if (!isNonEmptyString(policy.memoReference)) {
    reasons.push("MEMO_REFERENCE_REQUIRED");
  }

  if (!isPositiveInteger(policy.maxTipLamports)) {
    reasons.push("MAX_TIP_MUST_BE_POSITIVE_INTEGER");
  }

  if (!isPositiveInteger(policy.retryBudget)) {
    reasons.push("RETRY_BUDGET_MUST_BE_POSITIVE_INTEGER");
  }

  if (policy.allowedAction !== "MEMO_BUNDLE_SUBMISSION") {
    reasons.push("ALLOWED_ACTION_UNSUPPORTED");
  }

  if (!isNonEmptyString(policy.createdAt) || !isValidIsoDate(policy.createdAt)) {
    reasons.push("CREATED_AT_INVALID");
  }

  if (reasons.length > 0) {
    return {
      valid: false,
      reasons,
    };
  }

  return {
    valid: true,
    policy,
  };
};

export const capTipToPolicy = (policy: ExecutionPolicy, requestedTipLamports: number): number => {
  if (!Number.isFinite(requestedTipLamports) || requestedTipLamports <= 0) {
    return 0;
  }

  return Math.min(Math.ceil(requestedTipLamports), policy.maxTipLamports);
};

export const deriveExecutionGate = (
  policy: ExecutionPolicy,
  attempt: ExecutionAttemptState,
): ExecutionGateDecision => {
  const validation = validateExecutionPolicy(policy);

  if (!validation.valid) {
    return {
      gate: "ABORT",
      reason: "POLICY_INVALID",
    };
  }

  if (attempt.action !== policy.allowedAction) {
    return {
      gate: "ABORT",
      reason: "ACTION_NOT_ALLOWED",
    };
  }

  if (attempt.observedMemoReference !== policy.memoReference) {
    return {
      gate: "ABORT",
      reason: "REFERENCE_MISMATCH",
    };
  }

  if (attempt.attemptNumber > policy.retryBudget) {
    return {
      gate: "ABORT",
      reason: "RETRY_BUDGET_EXHAUSTED",
    };
  }

  if (attempt.proposedTipLamports > policy.maxTipLamports) {
    return {
      gate: "HOLD",
      reason: "TIP_EXCEEDS_POLICY_CAP",
    };
  }

  return {
    gate: "ALLOW",
    reason: "POLICY_VALID",
  };
};

const classifyNetworkState = (observation: AgentObservation): AgentDecision["networkState"] => {
  if (!observation.leaderFavorable) {
    return "LEADER_UNFAVORABLE";
  }

  if (
    observation.averageConfirmationLatencyMs != null &&
    observation.averageConfirmationLatencyMs > 1_500 &&
    observation.recentFailureCount > 0
  ) {
    return "CONGESTED";
  }

  if (observation.recentFailureCount >= 3) {
    return "VOLATILE";
  }

  return "STABLE";
};

export const decideExecutionStrategy = (observation: AgentObservation): AgentDecision => {
  const networkState = classifyNetworkState(observation);
  const medianTip = observation.medianTipLamports ?? 5_000;

  if (networkState === "LEADER_UNFAVORABLE") {
    return {
      networkState,
      action: "HOLD",
      tipLamports: medianTip,
      reason: "Leader window is unfavorable. Holding avoids wasting a bundle in a poor landing window.",
    };
  }

  if (networkState === "CONGESTED") {
    return {
      networkState,
      action: "INCREASE_TIP",
      tipLamports: Math.ceil(medianTip * 1.8),
      reason: "Recent failures and elevated confirmation latency indicate congestion. Moving above median tip improves landing probability.",
    };
  }

  if (networkState === "VOLATILE") {
    return {
      networkState,
      action: "RETRY_WITH_REFRESHED_BLOCKHASH",
      tipLamports: Math.ceil(medianTip * 1.4),
      reason: "Failure frequency is elevated. Refreshing blockhash and moderately increasing tip reduces stale retry risk.",
    };
  }

  return {
    networkState,
    action: "SUBMIT",
    tipLamports: medianTip,
    reason: "Network appears stable. Submitting with median observed tip balances cost and landing probability.",
  };
};

export const createDemoExecutionPolicy = (createdAt: string): ExecutionPolicy => ({
  policyId: "demo-policy",
  memoReference: "demo-reference",
  maxTipLamports: 10_000,
  retryBudget: 2,
  allowedAction: "MEMO_BUNDLE_SUBMISSION",
  createdAt,
});
