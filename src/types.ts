export type NetworkState = "STABLE" | "CONGESTED" | "VOLATILE" | "LEADER_UNFAVORABLE";

export type LifecycleStage = "submitted" | "processed" | "confirmed" | "finalized";

export type FailureType = "EXPIRED_BLOCKHASH" | "FEE_TOO_LOW" | "COMPUTE_EXCEEDED" | "BUNDLE_FAILURE";

export type ExecutionAction = "MEMO_BUNDLE_SUBMISSION";

export type ExecutionGate = "ALLOW" | "HOLD" | "ABORT";

export type PolicyRejectReason =
  | "POLICY_ID_REQUIRED"
  | "MEMO_REFERENCE_REQUIRED"
  | "MAX_TIP_MUST_BE_POSITIVE_INTEGER"
  | "RETRY_BUDGET_MUST_BE_POSITIVE_INTEGER"
  | "ALLOWED_ACTION_UNSUPPORTED"
  | "CREATED_AT_INVALID";

export type PolicyGateReason =
  | "POLICY_VALID"
  | "POLICY_INVALID"
  | "ACTION_NOT_ALLOWED"
  | "TIP_EXCEEDS_POLICY_CAP"
  | "RETRY_BUDGET_EXHAUSTED"
  | "REFERENCE_MISMATCH";

export type ExecutionPolicy = {
  policyId: string;
  memoReference: string;
  maxTipLamports: number;
  retryBudget: number;
  allowedAction: ExecutionAction;
  createdAt: string;
};

export type PolicyValidationResult =
  | {
      valid: true;
      policy: ExecutionPolicy;
    }
  | {
      valid: false;
      reasons: PolicyRejectReason[];
    };

export type ExecutionAttemptState = {
  action: ExecutionAction;
  attemptNumber: number;
  proposedTipLamports: number;
  observedMemoReference: string;
};

export type ExecutionGateDecision = {
  gate: ExecutionGate;
  reason: PolicyGateReason;
};

export type DemoIntent = {
  intentId: string;
  signer: string;
  memoReference: string;
  createdAt: string;
};

export type ExpectedReference = {
  intentId: string;
  referenceHash: string;
  memoText: string;
  signer: string;
};

export type LifecycleReceipt = {
  intentId: string;
  signature: string;
  submittedAt: string;
  processedAt?: string;
  confirmedAt?: string;
  finalizedAt?: string;
  submittedSlot?: number;
  processedSlot?: number;
  confirmedSlot?: number;
  finalizedSlot?: number;
  tipLamports: number;
  referenceMatched: boolean;
  failure?: {
    type: FailureType;
    detail: string;
  };
};

export type AgentObservation = {
  recentSubmissionCount: number;
  recentFailureCount: number;
  averageConfirmationLatencyMs: number | null;
  medianTipLamports: number | null;
  leaderFavorable: boolean;
};

export type AgentDecision = {
  networkState: NetworkState;
  action: "SUBMIT" | "HOLD" | "RETRY_WITH_REFRESHED_BLOCKHASH" | "INCREASE_TIP" | "STOP";
  tipLamports: number;
  reason: string;
};
