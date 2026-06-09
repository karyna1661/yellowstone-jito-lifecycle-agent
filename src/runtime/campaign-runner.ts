import { Keypair } from "@solana/web3.js";
import type { ExecutionPolicy } from "../types.js";
import { createYellowstoneStreamClient, type StreamConfig } from "../stream/yellowstone-stream.js";
import { runCampaign, type CampaignResult } from "./bundle-campaign.js";
import { createDemoExecutionPolicy } from "../index.js";

export type CampaignRunnerConfig = {
  streamConfig: StreamConfig;
  payer: Keypair;
  targetSubmissions?: number;
  targetFailures?: number;
  tipSamples?: number[];
};

const DEFAULT_TIP_SAMPLES = [1_000, 2_000, 3_000, 4_000, 5_000];

export const runDemoCampaign = async (config: CampaignRunnerConfig): Promise<CampaignResult> => {
  const {
    streamConfig,
    payer,
    targetSubmissions = 10,
    targetFailures = 2,
    tipSamples = DEFAULT_TIP_SAMPLES,
  } = config;

  const streamClient = createYellowstoneStreamClient(streamConfig);
  await streamClient.connect();

  const policy = createDemoExecutionPolicy(new Date().toISOString());

  try {
    const result = await runCampaign({
      policy,
      streamClient,
      payer,
      targetSubmissions,
      targetFailures,
      tipSamples,
    });

    return result;
  } finally {
    await streamClient.disconnect();
  }
};

export const printCampaignSummary = (result: CampaignResult): void => {
  console.log("\n=== Campaign Summary ===");
  console.log(`Total submissions: ${result.summary.total}`);
  console.log(`Successful: ${result.summary.successful}`);
  console.log(`Failed: ${result.summary.failed}`);
  console.log(`Finalized: ${result.summary.finalized}`);

  console.log("\n=== Receipts ===");
  for (const receipt of result.receipts) {
    const status = receipt.failure ? "FAILED" : "SUCCESS";
    const tip = receipt.tipLamports;
    const latency = receipt.confirmedAt
      ? Date.parse(receipt.confirmedAt) - Date.parse(receipt.submittedAt)
      : null;

    console.log(
      `  ${receipt.receiptId}: ${status} | Tip: ${tip} | Latency: ${latency != null ? `${latency}ms` : "N/A"}`,
    );
  }

  console.log("\n=== Agent Decisions ===");
  for (const decision of result.decisions) {
    console.log(
      `  ${decision.decisionId}: ${decision.action} | ${decision.networkState} | ${decision.reason.slice(0, 60)}...`,
    );
  }
};
