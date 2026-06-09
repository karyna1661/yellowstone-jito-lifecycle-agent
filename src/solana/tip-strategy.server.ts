export type TipNetworkState = "STABLE" | "CONGESTED" | "VOLATILE" | "LEADER_UNFAVORABLE";

export type TipStrategyInput = {
  recentTipsLamports: readonly number[];
  networkState: TipNetworkState;
  maxTipLamports: number;
  minimumTipLamports?: number;
};

export type TipInstruction = {
  tipLamports: number;
  capped: boolean;
  sampleCount: number;
  percentile: number;
  networkState: TipNetworkState;
};

export const DEFAULT_MINIMUM_TIP_LAMPORTS = 1_000;

export const percentileForState = (networkState: TipNetworkState): number => {
  if (networkState === "CONGESTED") {
    return 0.75;
  }

  if (networkState === "VOLATILE") {
    return 0.65;
  }

  return 0.5;
};

export const cleanTipSamples = (samples: readonly number[]): number[] =>
  samples
    .filter((sample) => Number.isInteger(sample) && sample > 0)
    .slice()
    .sort((left, right) => left - right);

export const nearestRank = (samples: readonly number[], percentile: number): number | null => {
  if (samples.length === 0) {
    return null;
  }

  const rank = Math.max(0, Math.ceil(percentile * samples.length) - 1);
  return samples[Math.min(rank, samples.length - 1)] ?? null;
};

export const computePercentile = (sortedSamples: readonly number[], percentile: number): number | null => {
  if (sortedSamples.length === 0) {
    return null;
  }

  const rank = Math.max(0, Math.ceil(percentile * sortedSamples.length) - 1);
  return sortedSamples[Math.min(rank, sortedSamples.length - 1)] ?? null;
};

export const resolveTipInstruction = (input: TipStrategyInput): TipInstruction => {
  const safeMaxTipLamports = Number.isInteger(input.maxTipLamports) && input.maxTipLamports > 0 ? input.maxTipLamports : 0;
  const safeMinimumTipLamports =
    Number.isInteger(input.minimumTipLamports) && input.minimumTipLamports != null && input.minimumTipLamports > 0
      ? input.minimumTipLamports
      : DEFAULT_MINIMUM_TIP_LAMPORTS;
  const samples = cleanTipSamples(input.recentTipsLamports);
  const percentile = percentileForState(input.networkState);
  const sampledTip = nearestRank(samples, percentile);
  const requestedTip = Math.max(sampledTip ?? safeMinimumTipLamports, safeMinimumTipLamports);
  const tipLamports = Math.min(requestedTip, safeMaxTipLamports);

  return {
    tipLamports,
    capped: requestedTip > safeMaxTipLamports,
    sampleCount: samples.length,
    percentile,
    networkState: input.networkState,
  };
};
