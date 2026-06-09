import assert from "node:assert/strict";
import { produceDecision, type AgentDecisionInput, type AgentObservation } from "../../src/agent/agent-decision.js";
import {
  createAgentMemory,
  getDecisions,
  getLastDecision,
  getLastTransition,
  getMemorySummary,
  getTransitions,
  getTransitionsByAction,
  getTransitionsByState,
  recordDecision,
} from "../../src/agent/agent-memory.js";
import { computeDerivedMetrics } from "../../src/agent/network-state.js";

const stableEvidence = {
  slot: 100,
  leaderWindowFavorable: true,
  commitmentLatencyMs: 500,
  recentSubmissionCount: 5,
  recentFailureCount: 0,
  medianTipLamports: 5_000,
  failureRate: 0,
  avgConfirmationMs: 500,
  leaderScore: 1.0,
};

const stableMetrics = computeDerivedMetrics([500], 0, 5, true);
assert.equal(stableMetrics.failureRate, 0);
assert.equal(stableMetrics.avgConfirmationMs, 500);
assert.equal(stableMetrics.leaderScore, 1.0);

const congestedEvidence = {
  slot: 100,
  leaderWindowFavorable: true,
  commitmentLatencyMs: 2_000,
  recentSubmissionCount: 5,
  recentFailureCount: 1,
  medianTipLamports: 5_000,
  failureRate: 0.2,
  avgConfirmationMs: 2_000,
  leaderScore: 1.0,
};

const congestedMetrics = computeDerivedMetrics([2_000], 1, 5, true);
assert.equal(congestedMetrics.failureRate, 0.2);
assert.equal(congestedMetrics.avgConfirmationMs, 2_000);

const volatileEvidence = {
  slot: 100,
  leaderWindowFavorable: true,
  commitmentLatencyMs: 500,
  recentSubmissionCount: 5,
  recentFailureCount: 3,
  medianTipLamports: 5_000,
  failureRate: 0.6,
  avgConfirmationMs: 500,
  leaderScore: 1.0,
};

const volatileMetrics = computeDerivedMetrics([500], 3, 5, true);
assert.equal(volatileMetrics.failureRate, 0.6);

const leaderUnfavorableEvidence = {
  slot: 100,
  leaderWindowFavorable: false,
  commitmentLatencyMs: 500,
  recentSubmissionCount: 5,
  recentFailureCount: 0,
  medianTipLamports: 5_000,
  failureRate: 0,
  avgConfirmationMs: 500,
  leaderScore: -1.0,
};

const leaderUnfavorableMetrics = computeDerivedMetrics([500], 0, 5, false);
assert.equal(leaderUnfavorableMetrics.leaderScore, -1.0);

const stableObservation: AgentObservation = {
  evidence: stableEvidence,
  derivedMetrics: stableMetrics,
  attemptNumber: 1,
  policyMaxTipLamports: 10_000,
  policyRetryBudget: 3,
  recentTipSamples: [3_000, 4_000, 5_000, 6_000],
};

const stableInput: AgentDecisionInput = {
  observation: stableObservation,
  previousState: null,
  policyId: "policy-1",
};

const stableDecision = produceDecision(stableInput);
assert.equal(stableDecision.action, "SUBMIT");
assert.equal(stableDecision.networkState, "STABLE");
assert.ok(stableDecision.decisionId.includes("policy-1"));
assert.ok(stableDecision.decisionId.includes("slot100"));
assert.ok(stableDecision.tipLamports > 0);
assert.ok(stableDecision.tipLamports <= 10_000);
assert.equal(stableDecision.observation.evidence.slot, 100);
assert.equal(stableDecision.observation.evidence.leaderWindowFavorable, true);
assert.equal(stableDecision.observation.evidence.commitmentLatencyMs, 500);
assert.equal(stableDecision.interpretation.networkStateLabel, "Stable network conditions");
assert.equal(stableDecision.outcome, "EXECUTED");
assert.ok(stableDecision.reflection.includes("STABLE"));
assert.equal(stableDecision.previousState, null);
assert.equal(stableDecision.nextState, "STABLE");
assert.ok(stableDecision.interpretation.tipReasoning != null);

const congestedObservation: AgentObservation = {
  evidence: congestedEvidence,
  derivedMetrics: congestedMetrics,
  attemptNumber: 1,
  policyMaxTipLamports: 10_000,
  policyRetryBudget: 3,
  recentTipSamples: [3_000, 4_000, 5_000, 6_000],
};

const congestedInput: AgentDecisionInput = {
  observation: congestedObservation,
  previousState: "STABLE",
  policyId: "policy-1",
};

const congestedDecision = produceDecision(congestedInput);
assert.equal(congestedDecision.action, "INCREASE_TIP");
assert.equal(congestedDecision.networkState, "CONGESTED");
assert.ok(congestedDecision.tipLamports > 5_000);
assert.ok(congestedDecision.tipLamports <= 10_000);
assert.equal(congestedDecision.interpretation.networkStateLabel, "Congested network with elevated latency");
assert.equal(congestedDecision.outcome, "EXECUTED");
assert.equal(congestedDecision.previousState, "STABLE");
assert.equal(congestedDecision.nextState, "CONGESTED");
assert.ok(congestedDecision.interpretation.tipReasoning!.includes("p75"));

const volatileObservation: AgentObservation = {
  evidence: volatileEvidence,
  derivedMetrics: volatileMetrics,
  lastFailureType: "EXPIRED_BLOCKHASH",
  lastFailureDetail: "Blockhash has expired",
  attemptNumber: 2,
  policyMaxTipLamports: 10_000,
  policyRetryBudget: 3,
  recentTipSamples: [3_000, 4_000, 5_000, 6_000],
};

const volatileInput: AgentDecisionInput = {
  observation: volatileObservation,
  previousState: "STABLE",
  policyId: "policy-1",
};

const volatileDecision = produceDecision(volatileInput);
assert.equal(volatileDecision.action, "REFRESH_BLOCKHASH");
assert.equal(volatileDecision.networkState, "VOLATILE");
assert.ok(volatileDecision.reflection.includes("EXPIRED_BLOCKHASH"));
assert.equal(volatileDecision.outcome, "EXECUTED");
assert.equal(volatileDecision.previousState, "STABLE");
assert.equal(volatileDecision.nextState, "VOLATILE");
assert.ok(volatileDecision.interpretation.tipReasoning!.includes("p65"));

const volatileNoFailureObservation: AgentObservation = {
  evidence: volatileEvidence,
  derivedMetrics: volatileMetrics,
  attemptNumber: 1,
  policyMaxTipLamports: 10_000,
  policyRetryBudget: 3,
  recentTipSamples: [3_000, 4_000, 5_000, 6_000],
};

const volatileNoFailureInput: AgentDecisionInput = {
  observation: volatileNoFailureObservation,
  previousState: "STABLE",
  policyId: "policy-1",
};

const volatileNoFailureDecision = produceDecision(volatileNoFailureInput);
assert.equal(volatileNoFailureDecision.action, "RETRY");

const leaderUnfavorableObservation: AgentObservation = {
  evidence: leaderUnfavorableEvidence,
  derivedMetrics: leaderUnfavorableMetrics,
  attemptNumber: 1,
  policyMaxTipLamports: 10_000,
  policyRetryBudget: 3,
  recentTipSamples: [3_000, 4_000, 5_000, 6_000],
};

const leaderUnfavorableInput: AgentDecisionInput = {
  observation: leaderUnfavorableObservation,
  previousState: "STABLE",
  policyId: "policy-1",
};

const leaderUnfavorableDecision = produceDecision(leaderUnfavorableInput);
assert.equal(leaderUnfavorableDecision.action, "HOLD");
assert.equal(leaderUnfavorableDecision.networkState, "LEADER_UNFAVORABLE");
assert.equal(leaderUnfavorableDecision.outcome, "DEFERRED");
assert.equal(leaderUnfavorableDecision.previousState, "STABLE");
assert.equal(leaderUnfavorableDecision.nextState, "LEADER_UNFAVORABLE");

const congestedOverCapObservation: AgentObservation = {
  evidence: congestedEvidence,
  derivedMetrics: congestedMetrics,
  attemptNumber: 3,
  policyMaxTipLamports: 4_000,
  policyRetryBudget: 3,
  recentTipSamples: [3_000, 4_000, 5_000, 6_000],
};

const congestedOverCapInput: AgentDecisionInput = {
  observation: congestedOverCapObservation,
  previousState: "STABLE",
  policyId: "policy-1",
};

const congestedOverCapDecision = produceDecision(congestedOverCapInput);
assert.equal(congestedOverCapDecision.action, "HOLD");
assert.ok(congestedOverCapDecision.reason.includes("retry budget"));
assert.equal(congestedOverCapDecision.tipLamports, 4_000);

const memory = createAgentMemory();
assert.equal(getTransitions(memory).length, 0);
assert.equal(getDecisions(memory).length, 0);

const memoryAfterStable = recordDecision(memory, stableDecision);
assert.equal(getTransitions(memoryAfterStable).length, 1);
assert.equal(getDecisions(memoryAfterStable).length, 1);
assert.equal(getLastDecision(memoryAfterStable)?.decisionId, stableDecision.decisionId);

const memoryAfterCongested = recordDecision(memoryAfterStable, congestedDecision);
assert.equal(getTransitions(memoryAfterCongested).length, 2);
assert.equal(getDecisions(memoryAfterCongested).length, 2);
assert.equal(getLastTransition(memoryAfterCongested)?.action, "INCREASE_TIP");

const memoryAfterVolatile = recordDecision(memoryAfterCongested, volatileDecision);
assert.equal(getTransitions(memoryAfterVolatile).length, 3);
assert.equal(getTransitionsByState(memoryAfterVolatile, "VOLATILE").length, 1);
assert.equal(getTransitionsByAction(memoryAfterVolatile, "REFRESH_BLOCKHASH").length, 1);

const summary = getMemorySummary(memoryAfterVolatile);
assert.equal(summary.totalDecisions, 3);
assert.equal(summary.totalTransitions, 3);
assert.equal(summary.stateChanges, 3);
assert.equal(summary.actions["SUBMIT"], 1);
assert.equal(summary.actions["INCREASE_TIP"], 1);
assert.equal(summary.actions["REFRESH_BLOCKHASH"], 1);

console.log("agent-decision.contract passed");
