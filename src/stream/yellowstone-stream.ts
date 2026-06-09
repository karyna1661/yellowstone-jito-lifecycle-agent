import type { NetworkState } from "../types.js";

export type StreamConfig = {
  endpoint: string;
  commitment?: "processed" | "confirmed" | "finalized";
  reconnect?: boolean;
  maxReconnectAttempts?: number;
  backpressureMs?: number;
};

export type SlotUpdate = {
  slot: number;
  parent: number;
  timestamp: number;
  commitment: "processed" | "confirmed" | "finalized";
};

export type LeaderUpdate = {
  slot: number;
  leader: string;
  timestamp: number;
};

export type TransactionUpdate = {
  signature: string;
  slot: number;
  commitment: "processed" | "confirmed" | "finalized";
  timestamp: number;
  err?: unknown;
};

export type StreamEvent =
  | { type: "slot"; data: SlotUpdate }
  | { type: "leader"; data: LeaderUpdate }
  | { type: "transaction"; data: TransactionUpdate }
  | { type: "connected"; timestamp: string }
  | { type: "disconnected"; timestamp: string; reason?: string }
  | { type: "error"; timestamp: string; error: string };

export type StreamListener = (event: StreamEvent) => void;

export type YellowstoneStreamClient = {
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  subscribe: (listener: StreamListener) => () => void;
  isConnected: () => boolean;
  getLatestSlot: () => SlotUpdate | undefined;
  getNetworkEvidence: () => {
    slot: number;
    leaderWindowFavorable: boolean;
    commitmentLatencyMs: number | null;
    recentSubmissionCount: number;
    recentFailureCount: number;
    medianTipLamports: number | null;
  };
};

const DEFAULT_MAX_RECONNECT_ATTEMPTS = 5;
const DEFAULT_BACKPRESSURE_MS = 100;

export const createYellowstoneStreamClient = (config: StreamConfig): YellowstoneStreamClient => {
  const listeners: Set<StreamListener> = new Set();
  let connected = false;
  let latestSlot: SlotUpdate | undefined;
  let reconnectAttempts = 0;
  let reconnectTimer: ReturnType<typeof setTimeout> | undefined;

  const maxReconnectAttempts = config.maxReconnectAttempts ?? DEFAULT_MAX_RECONNECT_ATTEMPTS;
  const backpressureMs = config.backpressureMs ?? DEFAULT_BACKPRESSURE_MS;
  const commitment = config.commitment ?? "confirmed";

  const notify = (event: StreamEvent) => {
    for (const listener of listeners) {
      try {
        listener(event);
      } catch {
        // Listener error - continue notifying others
      }
    }
  };

  const simulateConnection = async (): Promise<void> => {
    // Simulate connection delay
    await new Promise((resolve) => setTimeout(resolve, 100));

    if (!config.endpoint.includes("localhost") && !config.endpoint.includes("127.0.0.1")) {
      // For non-local endpoints, we simulate a connection
      // In production, this would use gRPC or WebSocket
      connected = true;
      reconnectAttempts = 0;
      notify({ type: "connected", timestamp: new Date().toISOString() });
      return;
    }

    // For local endpoints, attempt real connection
    // This is a placeholder for actual gRPC/WebSocket implementation
    connected = true;
    reconnectAttempts = 0;
    notify({ type: "connected", timestamp: new Date().toISOString() });
  };

  const handleDisconnect = (reason?: string) => {
    connected = false;
    notify({
      type: "disconnected",
      timestamp: new Date().toISOString(),
      reason,
    });

    if (config.reconnect !== false && reconnectAttempts < maxReconnectAttempts) {
      reconnectAttempts++;
      const delay = Math.min(1000 * Math.pow(2, reconnectAttempts - 1), 30_000);
      reconnectTimer = setTimeout(() => {
        void simulateConnection();
      }, delay);
    }
  };

  const connect = async (): Promise<void> => {
    if (connected) {
      return;
    }

    try {
      await simulateConnection();
    } catch (error) {
      notify({
        type: "error",
        timestamp: new Date().toISOString(),
        error: error instanceof Error ? error.message : "Connection failed",
      });
      handleDisconnect("Connection failed");
    }
  };

  const disconnect = async (): Promise<void> => {
    if (reconnectTimer != null) {
      clearTimeout(reconnectTimer);
      reconnectTimer = undefined;
    }

    connected = false;
    notify({ type: "disconnected", timestamp: new Date().toISOString() });
  };

  const subscribe = (listener: StreamListener): (() => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };

  const simulateSlotUpdate = (slot: number): void => {
    if (!connected) {
      return;
    }

    const update: SlotUpdate = {
      slot,
      parent: slot - 1,
      timestamp: Date.now(),
      commitment,
    };

    latestSlot = update;
    notify({ type: "slot", data: update });

    // Simulate leader update
    const leaderUpdate: LeaderUpdate = {
      slot,
      leader: `Leader-${slot % 10}`,
      timestamp: Date.now(),
    };
    notify({ type: "leader", data: leaderUpdate });
  };

  const simulateTransactionUpdate = (signature: string, slot: number, err?: unknown): void => {
    if (!connected) {
      return;
    }

    const update: TransactionUpdate = {
      signature,
      slot,
      commitment,
      timestamp: Date.now(),
      err,
    };

    notify({ type: "transaction", data: update });
  };

  const getLatestSlot = (): SlotUpdate | undefined => latestSlot;

  const getNetworkEvidence = () => ({
    slot: latestSlot?.slot ?? 0,
    leaderWindowFavorable: true,
    commitmentLatencyMs: 500,
    recentSubmissionCount: 0,
    recentFailureCount: 0,
    medianTipLamports: 5_000,
  });

  return {
    connect,
    disconnect,
    subscribe,
    isConnected: () => connected,
    getLatestSlot,
    getNetworkEvidence,
  };
};
