import type { FailureType, NetworkState } from "../types.js";
import { classifyNetworkState, type DerivedMetrics, type NetworkEvidence } from "./network-state.js";

export type AgentAction = "SUBMIT" | "HOLD" | "INCREASE_TIP" | "REFRESH_BLOCKHASH" | "RETRY";

export type AgentObservation = {
  evidence: NetworkEvidence;
  derivedMetrics: DerivedMetrics;
  lastFailureType?: FailureType;
  lastFailureDetail?: string;
  attemptNumber: number;
  policyMaxTipLamports: number;
  policyRetryBudget: number;
  recentTipSamples: readonly number[];
};

export type AgentInterpretation = {
  summary: string;
  networkStateLabel: string;
  failureImpact: string | null;
  tipReasoning: string | null;
};

export type AgentDecision = {
  decisionId: string;
  action: AgentAction;
  tipLamports: number;
  reason: string;
  networkState: NetworkState;
  observation: AgentObservation;
  interpretation: AgentInterpretation;
  outcome: "EXECUTED" | "DEFERRED" | "REJECTED";
  reflection: string;
  previousState: NetworkState | null;
  nextState: NetworkState;
  timestamp: string;
};

export type AgentDecisionInput = {
  observation: AgentObservation;
  previousState: NetworkState | null;
  policyId: string;
};

const createDecisionId = (policyId: string, slot: number, timestamp: string): string =>
  `${policyId}-slot${slot}-${Date.parse(timestamp)}`;

const computePercentile = (sortedSamples: readonly number[], percentile: number): number => {
  if (sortedSamples.length === 0) {
    return 0;
  }
  const rank = Math.max(0, Math.ceil(percentile * sortedSamples.length) - 1);
  return sortedSamples[Math.min(rank, sortedSamples.length - 1)] ?? 0;
};

const sorted = (samples: readonly number[]): number[] =>
  [...samples].filter((s) => Number.isInteger(s) && s > 0).sort((a, b) => a - b);

const computeTipForState = (
  networkState: string,
  recentTipSamples: readonly number[],
  policyMaxTipLamports: number,
): { tipLamports: number; reasoning: string } => {
  const cleanSamples = sorted(recentTipSamples);
  const median = computePercentile(cleanSamples, 0.5);
  const p75 = computePercentile(cleanSamples, 0.75);
  const p65 = computePercentile(cleanSamples, 0.65);

  switch (networkState) {
    case "CONGESTED": {
      const tip = Math.min(Math.ceil(p75 * 1.2), policyMaxTipLamports);
      return {
        tipLamports: tip,
        reasoning: `Congestion detected. Using p75 (${p75}) with 1.2x multiplier = ${tip} lamports, capped at policy max ${policyMaxTipLamports}.`,
      };
    }
    case "VOLATILE": {
      const tip = Math.min(Math.ceil(p65 * 1.1), policyMaxTipLamports);
      return {
        tipLamports: tip,
        reasoning: `Volatility detected. Using p65 (${p65}) with 1.1x multiplier = ${tip} lamports, capped at policy max ${policyMaxTipLamports}.`,
      };
    }
    case "LEADER_UNFAVORABLE": {
      const tip = Math.min(median, policyMaxTipLamports);
      return {
        tipLamports: tip,
        reasoning: `Leader window unfavorable. Using median (${median}) = ${tip} lamports. Holding submission until window improves.`,
      };
    }
    default: {
      const tip = Math.min(median, policyMaxTipLamports);
      return {
        tipLamports: tip,
        reasoning: `Stable network. Using median (${median}) = ${tip} lamports.`,
      };
    }
  }
};

const interpretObservation = (
  observation: AgentObservation,
  networkState: string,
  tipLamports: number,
  tipReasoning: string,
): AgentInterpretation => {
  const networkStateLabel = networkState === "STABLE"
    ? "Stable network conditions"
    : networkState === "CONGESTED"
      ? "Congested network with elevated latency"
      : networkState === "VOLATILE"
        ? "Volatile network with frequent failures"
        : "Unfavorable leader window";

  const failureImpact = observation.lastFailureType != null
    ? `Last failure: ${observation.lastFailureType} - ${observation.lastFailureDetail ?? "no detail"}`
    : null;

  const summary = `Network state: ${networkState}. Failure rate: ${(observation.derivedMetrics.failureRate * 100).toFixed(1)}%. Avg latency: ${observation.derivedMetrics.avgConfirmationMs != null ? `${observation.derivedMetrics.avgConfirmationMs.toFixed(0)}ms` : "N/A"}. Slot: ${observation.evidence.slot}.`;

  return {
    summary,
    networkStateLabel,
    failureImpact,
    tipReasoning,
  };
};

const determineAction = (
  networkState: string,
  tipLamports: number,
  policyMaxTipLamports: number,
  attemptNumber: number,
  policyRetryBudget: number,
  lastFailureType?: FailureType,
): { action: AgentAction; reason: string } => {
  if (networkState === "LEADER_UNFAVORABLE") {
    return {
      action: "HOLD",
      reason: "Leader window is unfavorable. Holding avoids wasting a bundle in a poor landing window.",
    };
  }

  if (networkState === "CONGESTED") {
    if (tipLamports >= policyMaxTipLamports) {
      if (attemptNumber >= policyRetryBudget) {
        return {
          action: "HOLD",
          reason: "Congestion requires tip at policy cap, but retry budget is exhausted. Holding.",
        };
      }
      return {
        action: "HOLD",
        reason: "Congestion requires tip at policy cap. Holding until conditions improve.",
      };
    }
    return {
      action: "INCREASE_TIP",
      reason: "Congestion detected with room to increase tip within policy cap.",
    };
  }

  if (networkState === "VOLATILE") {
    if (lastFailureType === "EXPIRED_BLOCKHASH") {
      return {
        action: "REFRESH_BLOCKHASH",
        reason: "Blockhash expiry detected. Refreshing blockhash reduces stale retry risk.",
      };
    }
    return {
      action: "RETRY",
      reason: "Failure frequency is elevated. Retrying with adjusted parameters.",
    };
  }

  return {
    action: "SUBMIT",
    reason: "Network appears stable. Submitting with computed tip.",
  };
};

const determineOutcome = (action: AgentAction): "EXECUTED" | "DEFERRED" | "REJECTED" => {
  switch (action) {
    case "SUBMIT":
    case "INCREASE_TIP":
    case "REFRESH_BLOCKHASH":
    case "RETRY":
      return "EXECUTED";
    case "HOLD":
      return "DEFERRED";
    default:
      return "REJECTED";
  }
};

const generateReflection = (
  observation: AgentObservation,
  networkState: string,
  action: AgentAction,
  tipLamports: number,
): string => {
  const parts: string[] = [];

  parts.push(`Observed network state: ${networkState}.`);
  parts.push(`Failure rate: ${(observation.derivedMetrics.failureRate * 100).toFixed(1)}%.`);

  if (observation.lastFailureType != null) {
    parts.push(`Last failure was ${observation.lastFailureType}.`);
  }

  parts.push(`Selected tip: ${tipLamports} lamports.`);
  parts.push(`Action chosen: ${action}.`);

  if (observation.attemptNumber > 1) {
    parts.push(`This is attempt ${observation.attemptNumber}.`);
  }

  return parts.join(" ");
};

export const produceDecision = (input: AgentDecisionInput): AgentDecision => {
  const { observation, previousState, policyId } = input;
  const timestamp = new Date().toISOString();
  const decisionId = createDecisionId(policyId, observation.evidence.slot, timestamp);

  const networkState = classifyNetworkState(observation.derivedMetrics);

  const { tipLamports, reasoning: tipReasoning } = computeTipForState(
    networkState,
    observation.recentTipSamples,
    observation.policyMaxTipLamports,
  );

  const interpretation = interpretObservation(observation, networkState, tipLamports, tipReasoning);

  const { action, reason } = determineAction(
    networkState,
    tipLamports,
    observation.policyMaxTipLamports,
    observation.attemptNumber,
    observation.policyRetryBudget,
    observation.lastFailureType,
  );

  const outcome = determineOutcome(action);
  const reflection = generateReflection(observation, networkState, action, tipLamports);

  return {
    decisionId,
    action,
    tipLamports,
    reason,
    networkState,
    observation,
    interpretation,
    outcome,
    reflection,
    previousState,
    nextState: networkState,
    timestamp,
  };
};
