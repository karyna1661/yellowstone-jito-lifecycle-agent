import { createHash } from "node:crypto";
import type { YellowstoneCommitment, YellowstoneProviderConfig } from "./yellowstone.provider-env.server.js";

export type ObservationKind = "slot" | "leader" | "transaction" | "account";

export type TransactionSignal = "seen" | "processed" | "confirmed" | "finalized";

export type NetworkObservation = {
  eventId: string;
  source: "yellowstone";
  kind: ObservationKind;
  observedAt: string;
  providerLabel: string;
  slot?: number;
  blockhash?: string;
  leaderIdentity?: string;
  signature?: string;
  accountKeys?: string[];
  programId?: string;
  transactionSignal?: TransactionSignal;
  commitment?: YellowstoneCommitment;
  rawPayloadRef: string;
  metadata?: Record<string, string | number | boolean | null>;
};

export type AgentObservationFrame = {
  generatedAt: string;
  currentSlot?: number;
  latestLeaderIdentity?: string;
  recentEvents: readonly NetworkObservation[];
  transactionSignals: readonly {
    signature: string;
    slot?: number;
    signal: TransactionSignal;
    observedAt: string;
  }[];
};

type UnknownRecord = Record<string, unknown>;

export type NormalizeYellowstoneOptions = {
  observedAt: string;
  providerLabel: string;
  commitment?: YellowstoneCommitment;
};

export type ObservationBuffer = {
  ingest: (event: NetworkObservation) => void;
  values: () => readonly NetworkObservation[];
  clear: () => void;
};

export type ObservationEvent = NetworkObservation;

const isRecord = (value: unknown): value is UnknownRecord => typeof value === "object" && value !== null && !Array.isArray(value);

const asString = (value: unknown): string | undefined => (typeof value === "string" && value.length > 0 ? value : undefined);

const asNumber = (value: unknown): number | undefined => (typeof value === "number" && Number.isFinite(value) ? value : undefined);

const asStringArray = (value: unknown): string[] | undefined => {
  if (!Array.isArray(value)) {
    return undefined;
  }

  const strings = value.filter((item): item is string => typeof item === "string" && item.length > 0);
  return strings.length > 0 ? strings : undefined;
};

const stableStringify = (value: unknown): string => {
  if (Array.isArray(value)) {
    return `[${value.map((item) => stableStringify(item)).join(",")}]`;
  }

  if (isRecord(value)) {
    return `{${Object.keys(value)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${stableStringify(value[key])}`)
      .join(",")}}`;
  }

  return JSON.stringify(value);
};

const SENSITIVE_PAYLOAD_KEYS = new Set(["apikey", "api_key", "authorization", "token", "xtoken", "x-token"]);

const sanitizePayloadForRef = (value: unknown): unknown => {
  if (Array.isArray(value)) {
    return value.map((item) => sanitizePayloadForRef(item));
  }

  if (isRecord(value)) {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([key]) => !SENSITIVE_PAYLOAD_KEYS.has(key.trim().toLowerCase()))
        .map(([key, item]) => [key, sanitizePayloadForRef(item)]),
    );
  }

  return value;
};

const payloadRef = (payload: unknown): string =>
  createHash("sha256").update(stableStringify(sanitizePayloadForRef(payload))).digest("hex");

const transactionSignalFrom = (value: unknown, commitment: YellowstoneCommitment | undefined): TransactionSignal | undefined => {
  if (value === "seen" || value === "processed" || value === "confirmed" || value === "finalized") {
    return value;
  }

  return value == null ? commitment : undefined;
};

const eventKindFrom = (payload: UnknownRecord): ObservationKind => {
  const kind = payload.kind;

  if (kind === "slot" || kind === "leader" || kind === "transaction" || kind === "account") {
    return kind;
  }

  if (isRecord(payload.transaction)) {
    return "transaction";
  }

  if (isRecord(payload.account)) {
    return "account";
  }

  if (isRecord(payload.leader) || typeof payload.leaderIdentity === "string") {
    return "leader";
  }

  return "slot";
};

const makeEventId = (event: Omit<NetworkObservation, "eventId">): string =>
  [
    event.source,
    event.providerLabel,
    event.kind,
    event.slot ?? "no-slot",
    event.signature ?? event.programId ?? event.leaderIdentity ?? event.rawPayloadRef,
    event.commitment ?? "no-commitment",
  ].join(":");

export const normalizeYellowstonePayload = (
  payload: unknown,
  options: NormalizeYellowstoneOptions,
): NetworkObservation => {
  const record = isRecord(payload) ? payload : { value: payload };
  const transaction = isRecord(record.transaction) ? record.transaction : undefined;
  const account = isRecord(record.account) ? record.account : undefined;
  const leader = isRecord(record.leader) ? record.leader : undefined;
  const commitment =
    record.commitment === "processed" || record.commitment === "confirmed" || record.commitment === "finalized"
      ? record.commitment
      : options.commitment;
  const kind = eventKindFrom(record);
  const slot = asNumber(record.slot) ?? asNumber(transaction?.slot) ?? asNumber(account?.slot) ?? asNumber(leader?.slot);
  const leaderIdentity = asString(record.leaderIdentity) ?? asString(leader?.identity);
  const signature = asString(record.signature) ?? asString(transaction?.signature);
  const accountKeys = asStringArray(record.accountKeys) ?? asStringArray(transaction?.accountKeys);
  const programId = asString(record.programId) ?? asString(transaction?.programId) ?? asString(account?.owner);
  const transactionSignal = kind === "transaction" ? transactionSignalFrom(record.status ?? transaction?.status, commitment) : undefined;
  const rawPayloadRef = payloadRef(payload);
  const eventWithoutId: Omit<NetworkObservation, "eventId"> = {
    source: "yellowstone",
    kind,
    observedAt: options.observedAt,
    providerLabel: options.providerLabel,
    slot,
    blockhash: asString(record.blockhash),
    leaderIdentity,
    signature,
    accountKeys,
    programId,
    transactionSignal,
    commitment,
    rawPayloadRef,
  };

  return {
    ...eventWithoutId,
    eventId: makeEventId(eventWithoutId),
  };
};

export const createObservationBuffer = (maxEvents: number): ObservationBuffer => {
  const events = new Map<string, NetworkObservation>();
  const safeMaxEvents = Math.max(1, Math.floor(maxEvents));

  return {
    ingest: (event: ObservationEvent) => {
      events.delete(event.eventId);
      events.set(event.eventId, event);

      while (events.size > safeMaxEvents) {
        const oldestKey = events.keys().next().value as string | undefined;
        if (oldestKey == null) {
          break;
        }
        events.delete(oldestKey);
      }
    },
    values: () => Array.from(events.values()),
    clear: () => events.clear(),
  };
};

export const projectObservationFrame = (
  events: readonly NetworkObservation[],
  options: { generatedAt: string; maxEvents: number },
): AgentObservationFrame => {
  const recentEvents = events.slice(Math.max(0, events.length - Math.max(1, options.maxEvents)));
  const latestSlotEvent = [...recentEvents].reverse().find((event) => event.slot != null);
  const latestLeaderEvent = [...recentEvents].reverse().find((event) => event.leaderIdentity != null);
  const transactionSignals = recentEvents
    .filter((event) => event.signature != null && event.transactionSignal != null)
    .map((event) => ({
      signature: event.signature as string,
      slot: event.slot,
      signal: event.transactionSignal as TransactionSignal,
      observedAt: event.observedAt,
    }));

  return {
    generatedAt: options.generatedAt,
    currentSlot: latestSlotEvent?.slot,
    latestLeaderIdentity: latestLeaderEvent?.leaderIdentity,
    recentEvents,
    transactionSignals,
  };
};

export const createYellowstoneObservationStatus = (config: YellowstoneProviderConfig): { ready: boolean; providerLabel: string } => ({
  ready: config.available,
  providerLabel: config.providerLabel,
});
