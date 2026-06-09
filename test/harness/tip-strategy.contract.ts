import assert from "node:assert/strict";
import { Keypair } from "@solana/web3.js";
import { buildJitoMemoBundle, submitJitoBundle, type JitoFetch } from "../../src/solana/jito.bundle.server.js";
import { readJitoProviderConfig } from "../../src/solana/jito.provider-env.server.js";
import { resolveTipInstruction } from "../../src/solana/tip-strategy.server.js";
import type { ExecutionGateDecision, ExecutionPolicy } from "../../src/types.js";

const samples = [1_000, 2_000, 3_000, 4_000];

assert.deepEqual(resolveTipInstruction({ recentTipsLamports: samples, networkState: "STABLE", maxTipLamports: 10_000 }), {
  tipLamports: 2_000,
  capped: false,
  sampleCount: 4,
  percentile: 0.5,
  networkState: "STABLE",
});

assert.deepEqual(resolveTipInstruction({ recentTipsLamports: samples, networkState: "CONGESTED", maxTipLamports: 10_000 }), {
  tipLamports: 3_000,
  capped: false,
  sampleCount: 4,
  percentile: 0.75,
  networkState: "CONGESTED",
});

assert.deepEqual(resolveTipInstruction({ recentTipsLamports: samples, networkState: "VOLATILE", maxTipLamports: 10_000 }), {
  tipLamports: 3_000,
  capped: false,
  sampleCount: 4,
  percentile: 0.65,
  networkState: "VOLATILE",
});

assert.deepEqual(resolveTipInstruction({ recentTipsLamports: samples, networkState: "LEADER_UNFAVORABLE", maxTipLamports: 1_500 }), {
  tipLamports: 1_500,
  capped: true,
  sampleCount: 4,
  percentile: 0.5,
  networkState: "LEADER_UNFAVORABLE",
});

const emptyTipResult = resolveTipInstruction({ recentTipsLamports: [], networkState: "STABLE", maxTipLamports: 10_000 });
assert.equal(emptyTipResult.sampleCount, 0);
assert.equal(emptyTipResult.tipLamports, 1_000);
assert.equal(emptyTipResult.capped, false);

const invalidOnlyTipResult = resolveTipInstruction({ recentTipsLamports: [-1, 0, 1.5, NaN], networkState: "CONGESTED", maxTipLamports: 10_000 });
assert.equal(invalidOnlyTipResult.sampleCount, 0);
assert.equal(invalidOnlyTipResult.tipLamports, 1_000);

const explicitMinimumResult = resolveTipInstruction({ recentTipsLamports: [], networkState: "STABLE", maxTipLamports: 10_000, minimumTipLamports: 5_000 });
assert.equal(explicitMinimumResult.tipLamports, 5_000);

const policy: ExecutionPolicy = {
  policyId: "policy-1",
  memoReference: "memo-reference-1",
  maxTipLamports: 5_000,
  retryBudget: 2,
  allowedAction: "MEMO_BUNDLE_SUBMISSION",
  createdAt: "2026-05-31T00:00:00.000Z",
};
const allowGate: ExecutionGateDecision = {
  gate: "ALLOW",
  reason: "POLICY_VALID",
};
const payer = Keypair.generate();
const tipAccount = Keypair.generate().publicKey.toBase58();
const recentBlockhash = Keypair.generate().publicKey.toBase58();

const bundle = buildJitoMemoBundle({
  policy,
  gate: allowGate,
  payer,
  recentBlockhash,
  tipAccount,
  tipLamports: 3_000,
  submittedAt: "2026-05-31T00:00:01.000Z",
});
assert.equal(bundle.ok, true);

if (bundle.ok) {
  assert.equal(bundle.memoReference, policy.memoReference);
  assert.equal(bundle.tipLamports, 3_000);
  assert.equal(bundle.transactionsBase64.length, 1);
  assert.notEqual(bundle.signatureBase64, "");
}

const holdGate: ExecutionGateDecision = {
  gate: "HOLD",
  reason: "TIP_EXCEEDS_POLICY_CAP",
};
assert.deepEqual(
  buildJitoMemoBundle({
    policy,
    gate: holdGate,
    payer,
    recentBlockhash,
    tipAccount,
    tipLamports: 3_000,
    submittedAt: "2026-05-31T00:00:01.000Z",
  }),
  {
    ok: false,
    provider: "jito",
    submittedAt: "2026-05-31T00:00:01.000Z",
    error: "EXECUTION_NOT_ALLOWED",
  },
);

assert.deepEqual(
  buildJitoMemoBundle({
    policy,
    gate: allowGate,
    payer,
    recentBlockhash,
    tipAccount,
    tipLamports: 6_000,
    submittedAt: "2026-05-31T00:00:01.000Z",
  }),
  {
    ok: false,
    provider: "jito",
    submittedAt: "2026-05-31T00:00:01.000Z",
    error: "TIP_EXCEEDS_POLICY_CAP",
  },
);

const invalidTipAccountResult = buildJitoMemoBundle({
  policy,
  gate: allowGate,
  payer,
  recentBlockhash,
  tipAccount: "not-a-valid-pubkey",
  tipLamports: 3_000,
  submittedAt: "2026-05-31T00:00:01.000Z",
});
assert.deepEqual(invalidTipAccountResult, {
  ok: false,
  provider: "jito",
  submittedAt: "2026-05-31T00:00:01.000Z",
  error: "INVALID_TIP_ACCOUNT",
});

const config = readJitoProviderConfig({
  JITO_BLOCK_ENGINE_URL: "https://block-engine.example.invalid",
  SOLANA_RPC_URL: "https://rpc.example.invalid",
});
let callCount = 0;
const fetchImpl: JitoFetch = async (_url, init) => {
  callCount += 1;
  const body = JSON.parse(init.body) as { method?: string; params?: unknown[] };
  assert.equal(body.method, "sendBundle");
  assert.equal(Array.isArray(body.params), true);

  return {
    ok: true,
    status: 200,
    json: async () => ({ result: "bundle-id-1" }),
  };
};

const submission = await submitJitoBundle(
  config,
  {
    transactionsBase64: bundle.ok ? bundle.transactionsBase64 : [],
    submittedAt: "2026-05-31T00:00:02.000Z",
  },
  fetchImpl,
);
assert.equal(callCount, 1);
assert.deepEqual(submission, {
  submitted: true,
  providerLabel: "jito",
  submittedAt: "2026-05-31T00:00:02.000Z",
  status: "PROVIDER_ACKNOWLEDGED",
  httpStatus: 200,
  rawResponse: { result: "bundle-id-1" },
});

const transportErrorFetch: JitoFetch = async () => {
  throw new Error("DNS resolution failed");
};
const transportResult = await submitJitoBundle(
  config,
  {
    transactionsBase64: ["deadbeef"],
    submittedAt: "2026-05-31T00:00:03.000Z",
  },
  transportErrorFetch,
);
assert.equal(transportResult.submitted, false);
assert.equal(transportResult.status, "PROVIDER_REJECTED");
assert.equal(transportResult.providerLabel, "jito");

const responseParseErrorFetch: JitoFetch = async () => ({
  ok: true,
  status: 200,
  json: async () => {
    throw new Error("invalid json");
  },
});
const parseErrorResult = await submitJitoBundle(
  config,
  {
    transactionsBase64: ["deadbeef"],
    submittedAt: "2026-05-31T00:00:04.000Z",
  },
  responseParseErrorFetch,
);
assert.equal(parseErrorResult.submitted, true);
assert.equal(parseErrorResult.status, "PROVIDER_ACKNOWLEDGED");
assert.equal(parseErrorResult.rawResponse, undefined);

console.log("tip-strategy.contract passed");
