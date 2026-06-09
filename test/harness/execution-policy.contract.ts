import assert from "node:assert/strict";
import {
  capTipToPolicy,
  createDemoExecutionPolicy,
  deriveExecutionGate,
  validateExecutionPolicy,
  type ExecutionPolicy,
} from "../../src/index.js";

const validPolicy = createDemoExecutionPolicy("2026-05-31T00:00:00.000Z");

const validAttempt = {
  action: "MEMO_BUNDLE_SUBMISSION" as const,
  attemptNumber: 1,
  proposedTipLamports: 5_000,
  observedMemoReference: validPolicy.memoReference,
};

const validation = validateExecutionPolicy(validPolicy);
assert.equal(validation.valid, true);

const invalidPolicy = {
  policyId: "",
  memoReference: "",
  maxTipLamports: 0,
  retryBudget: 0,
  allowedAction: "UNSUPPORTED_ACTION",
  createdAt: "not-a-date",
} as unknown as ExecutionPolicy;

const invalidValidation = validateExecutionPolicy(invalidPolicy);
assert.equal(invalidValidation.valid, false);

if (!invalidValidation.valid) {
  assert.deepEqual(invalidValidation.reasons, [
    "POLICY_ID_REQUIRED",
    "MEMO_REFERENCE_REQUIRED",
    "MAX_TIP_MUST_BE_POSITIVE_INTEGER",
    "RETRY_BUDGET_MUST_BE_POSITIVE_INTEGER",
    "ALLOWED_ACTION_UNSUPPORTED",
    "CREATED_AT_INVALID",
  ]);
}

assert.deepEqual(deriveExecutionGate(validPolicy, validAttempt), {
  gate: "ALLOW",
  reason: "POLICY_VALID",
});

assert.deepEqual(
  deriveExecutionGate(validPolicy, {
    ...validAttempt,
    proposedTipLamports: validPolicy.maxTipLamports + 1,
  }),
  {
    gate: "HOLD",
    reason: "TIP_EXCEEDS_POLICY_CAP",
  },
);

assert.equal(capTipToPolicy(validPolicy, validPolicy.maxTipLamports + 4_500), validPolicy.maxTipLamports);
assert.equal(capTipToPolicy(validPolicy, -1), 0);

assert.deepEqual(
  deriveExecutionGate(validPolicy, {
    ...validAttempt,
    attemptNumber: validPolicy.retryBudget + 1,
  }),
  {
    gate: "ABORT",
    reason: "RETRY_BUDGET_EXHAUSTED",
  },
);

assert.deepEqual(
  deriveExecutionGate(validPolicy, {
    ...validAttempt,
    observedMemoReference: "different-reference",
  }),
  {
    gate: "ABORT",
    reason: "REFERENCE_MISMATCH",
  },
);

assert.deepEqual(
  deriveExecutionGate(validPolicy, {
    ...validAttempt,
    action: "UNSUPPORTED_ACTION" as "MEMO_BUNDLE_SUBMISSION",
  }),
  {
    gate: "ABORT",
    reason: "ACTION_NOT_ALLOWED",
  },
);

console.log("execution-policy.contract passed");
