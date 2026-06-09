import type { NetworkState } from "../types.js";
import type { AgentDecision } from "./agent-decision.js";

/**
 * AGENT MEMORY - APPEND-ONLY OBSERVATION
 *
 * This module stores past decisions and outcomes.
 * It is NOT an input channel for future decisions.
 *
 * Allowed:
 * - storing past decisions
 * - storing past outcomes
 * - storing timestamps
 * - storing derived metrics snapshots
 *
 * Forbidden:
 * - modifying decision logic implicitly
 * - introducing learned thresholds without visibility
 * - influencing future decisions without explicit reasoning trace
 *
 * Invariant: All decisions are made by the Agent, and all inputs
 * to those decisions are explicitly observable.
 */

export type AgentStateTransition = {
  transitionId: string;
  timestamp: string;
  previousState: NetworkState | null;
  nextState: NetworkState;
  decisionId: string;
  action: string;
  reflection: string;
  tipLamports: number;
};

export type AgentDecisionRecord = {
  decisionId: string;
  timestamp: string;
  action: string;
  networkState: NetworkState;
  tipLamports: number;
  reason: string;
  outcome: string;
};

export type AgentMemory = {
  transitions: AgentStateTransition[];
  decisions: AgentDecisionRecord[];
};

const createTransitionId = (decisionId: string): string => `transition-${decisionId}`;

export const createAgentMemory = (): AgentMemory => ({
  transitions: [],
  decisions: [],
});

/**
 * Record a decision. This is append-only.
 * The memory does NOT influence future decisions.
 */
export const recordDecision = (memory: AgentMemory, decision: AgentDecision): AgentMemory => {
  const transition: AgentStateTransition = {
    transitionId: createTransitionId(decision.decisionId),
    timestamp: decision.timestamp,
    previousState: decision.previousState,
    nextState: decision.nextState,
    decisionId: decision.decisionId,
    action: decision.action,
    reflection: decision.reflection,
    tipLamports: decision.tipLamports,
  };

  const record: AgentDecisionRecord = {
    decisionId: decision.decisionId,
    timestamp: decision.timestamp,
    action: decision.action,
    networkState: decision.networkState,
    tipLamports: decision.tipLamports,
    reason: decision.reason,
    outcome: decision.outcome,
  };

  return {
    transitions: [...memory.transitions, transition],
    decisions: [...memory.decisions, record],
  };
};

export const getTransitions = (memory: AgentMemory): readonly AgentStateTransition[] => memory.transitions;

export const getDecisions = (memory: AgentMemory): readonly AgentDecisionRecord[] => memory.decisions;

export const getTransitionsByState = (memory: AgentMemory, state: NetworkState): AgentStateTransition[] =>
  memory.transitions.filter((t) => t.nextState === state);

export const getTransitionsByAction = (memory: AgentMemory, action: string): AgentStateTransition[] =>
  memory.transitions.filter((t) => t.action === action);

export const getLastTransition = (memory: AgentMemory): AgentStateTransition | undefined =>
  memory.transitions[memory.transitions.length - 1];

export const getLastDecision = (memory: AgentMemory): AgentDecisionRecord | undefined =>
  memory.decisions[memory.decisions.length - 1];

export const getMemorySummary = (memory: AgentMemory) => ({
  totalDecisions: memory.decisions.length,
  totalTransitions: memory.transitions.length,
  stateChanges: memory.transitions.filter((t) => t.previousState !== t.nextState).length,
  actions: memory.transitions.reduce(
    (acc, t) => {
      acc[t.action] = (acc[t.action] ?? 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  ),
});
