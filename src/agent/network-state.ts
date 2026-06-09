export type NetworkEvidence = {
  slot: number;
  leaderWindowFavorable: boolean;
  commitmentLatencyMs: number | null;
  recentSubmissionCount: number;
  recentFailureCount: number;
  medianTipLamports: number | null;
  failureRate: number;
  avgConfirmationMs: number | null;
  leaderScore: number;
};

export type DerivedMetrics = {
  failureRate: number;
  avgConfirmationMs: number | null;
  leaderScore: number;
  sampleSize: number;
};

const CONGESTION_LATENCY_THRESHOLD_MS = 1_500;
const VOLATILE_FAILURE_THRESHOLD = 3;

export const computeDerivedMetrics = (
  recentLatenciesMs: readonly number[],
  recentFailures: number,
  recentSubmissions: number,
  leaderWindowFavorable: boolean,
): DerivedMetrics => {
  const sampleSize = recentSubmissions;
  const failureRate = sampleSize > 0 ? recentFailures / sampleSize : 0;

  const avgConfirmationMs =
    recentLatenciesMs.length > 0
      ? recentLatenciesMs.reduce((sum, lat) => sum + lat, 0) / recentLatenciesMs.length
      : null;

  const leaderScore = leaderWindowFavorable ? 1.0 : -1.0;

  return {
    failureRate,
    avgConfirmationMs,
    leaderScore,
    sampleSize,
  };
};

export const classifyNetworkState = (
  metrics: DerivedMetrics,
): "STABLE" | "CONGESTED" | "VOLATILE" | "LEADER_UNFAVORABLE" => {
  if (metrics.leaderScore < 0) {
    return "LEADER_UNFAVORABLE";
  }

  if (
    metrics.avgConfirmationMs != null &&
    metrics.avgConfirmationMs > CONGESTION_LATENCY_THRESHOLD_MS &&
    metrics.failureRate > 0
  ) {
    return "CONGESTED";
  }

  if (metrics.failureRate > 0.3 || (metrics.sampleSize >= VOLATILE_FAILURE_THRESHOLD && metrics.failureRate > 0)) {
    return "VOLATILE";
  }

  return "STABLE";
};

export const isNetworkStateTransition = (previous: string, next: string): boolean => previous !== next;

export const networkStateLabel = (state: string): string => {
  switch (state) {
    case "STABLE":
      return "Stable network conditions";
    case "CONGESTED":
      return "Congested network with elevated latency";
    case "VOLATILE":
      return "Volatile network with frequent failures";
    case "LEADER_UNFAVORABLE":
      return "Unfavorable leader window";
    default:
      return "Unknown state";
  }
};
