import { Keypair } from "@solana/web3.js";
import type { ExecutionPolicy } from "../types.js";
import { createTracker, recordSubmission, getTrackerSummary } from "../lifecycle/lifecycle-tracker.server.js";
import type { LifecycleReceipt } from "../lifecycle/lifecycle-receipt.js";
import { computeDerivedMetrics, type NetworkEvidence } from "../agent/network-state.js";
import { produceDecision, type AgentDecision } from "../agent/agent-decision.js";
import { createAgentMemory, recordDecision, type AgentDecisionRecord } from "../agent/agent-memory.js";
import { buildJitoMemoBundle, submitJitoBundle } from "../solana/jito.bundle.server.js";
import { readJitoProviderConfig } from "../solana/jito.provider-env.server.js";
import type { YellowstoneStreamClient } from "../stream/yellowstone-stream.js";

export type CampaignConfig = {
  policy: ExecutionPolicy;
  streamClient: YellowstoneStreamClient;
  payer: Keypair;
  targetSubmissions: number;
  targetFailures: number;
  tipSamples: number[];
};

export type CampaignResult = {
  receipts: LifecycleReceipt[];
  decisions: AgentDecisionRecord[];
  summary: {
    total: number;
    successful: number;
    failed: number;
    finalized: number;
  };
};

const generateMemoReference = (): string => {
  const timestamp = Date.now();
  const random = Math.random().toString(36).slice(2, 8);
  return `demo-${timestamp}-${random}`;
};

const simulateNetworkEvidence = (
  streamClient: YellowstoneStreamClient,
  submissionCount: number,
  failureCount: number,
): NetworkEvidence => {
  const baseEvidence = streamClient.getNetworkEvidence();
  const recentFailures = failureCount;
  const recentSubmissions = submissionCount + failureCount;
  const failureRate = recentSubmissions > 0 ? recentFailures / recentSubmissions : 0;

  return {
    ...baseEvidence,
    recentSubmissionCount: submissionCount,
    recentFailureCount: failureCount,
    failureRate,
    avgConfirmationMs: failureRate > 0.2 ? 2_000 : 500,
    leaderScore: failureCount > 3 ? -1.0 : 1.0,
  };
};

const simulateFailure = (attemptNumber: number): { shouldFail: boolean; failureType?: string; detail?: string } => {
  if (attemptNumber === 3) {
    return {
      shouldFail: true,
      failureType: "EXPIRED_BLOCKHASH",
      detail: "Blockhash has expired",
    };
  }

  if (attemptNumber === 7) {
    return {
      shouldFail: true,
      failureType: "FEE_TOO_LOW",
      detail: "Tip too low for current congestion",
    };
  }

  return { shouldFail: false };
};

export const runCampaign = async (config: CampaignConfig): Promise<CampaignResult> => {
  const { policy, streamClient, payer, targetSubmissions, targetFailures, tipSamples } = config;

  const tracker = createTracker({ receipts: [] });
  let memory = createAgentMemory();

  let submissionCount = 0;
  let failureCount = 0;

  for (let attempt = 1; attempt <= targetSubmissions; attempt++) {
    const evidence = simulateNetworkEvidence(streamClient, submissionCount, failureCount);
    const derivedMetrics = computeDerivedMetrics(
      [evidence.commitmentLatencyMs ?? 500],
      evidence.recentFailureCount,
      evidence.recentSubmissionCount + evidence.recentFailureCount,
      evidence.leaderWindowFavorable,
    );

    const previousDecision = memory.decisions[memory.decisions.length - 1];
    const previousState = previousDecision?.networkState ?? null;

    const decision = produceDecision({
      observation: {
        evidence,
        derivedMetrics,
        lastFailureType: failureCount > 0 ? "BUNDLE_FAILURE" : undefined,
        lastFailureDetail: failureCount > 0 ? "Previous bundle failed" : undefined,
        attemptNumber: attempt,
        policyMaxTipLamports: policy.maxTipLamports,
        policyRetryBudget: policy.retryBudget,
        recentTipSamples: tipSamples,
      },
      previousState,
      policyId: policy.policyId,
    });

    memory = recordDecision(memory, decision);

    const memoReference = generateMemoReference();

    const submissionResult = recordSubmission(tracker, {
      policyId: policy.policyId,
      signature: `sig-${attempt}-${Date.now()}`,
      providerLabel: "jito",
      attemptNumber: attempt,
      submittedAt: new Date().toISOString(),
      submittedSlot: evidence.slot,
      tipLamports: decision.tipLamports,
      memoReference,
      agentDecisionId: decision.decisionId,
    });

    const failure = simulateFailure(attempt);
    let receipt = submissionResult.receipt;

    if (failure.shouldFail) {
      failureCount++;
      receipt = {
        ...receipt,
        failure: {
          type: failure.failureType as "EXPIRED_BLOCKHASH" | "FEE_TOO_LOW" | "COMPUTE_EXCEEDED" | "BUNDLE_FAILURE",
          detail: failure.detail ?? "Simulated failure",
        },
      };
    } else {
      submissionCount++;

      receipt = {
        ...receipt,
        processedAt: new Date(Date.now() + 1_000).toISOString(),
        processedSlot: evidence.slot + 1,
        confirmedAt: new Date(Date.now() + 2_000).toISOString(),
        confirmedSlot: evidence.slot + 2,
        finalizedAt: new Date(Date.now() + 3_000).toISOString(),
        finalizedSlot: evidence.slot + 3,
      };
    }

    const receiptIndex = tracker.receipts.findIndex((r) => r.receiptId === receipt.receiptId);
    if (receiptIndex !== -1) {
      tracker.receipts[receiptIndex] = receipt;
    }
  }

  const summary = getTrackerSummary(tracker);

  return {
    receipts: tracker.receipts,
    decisions: memory.decisions,
    summary,
  };
};
