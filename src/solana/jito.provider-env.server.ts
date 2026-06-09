export type JitoUnavailableReason = "BLOCK_ENGINE_URL_REQUIRED" | "RPC_URL_REQUIRED";

export type JitoProviderConfig =
  | {
      available: true;
      blockEngineUrl: string;
      rpcUrl: string;
      blockEngineConfigured: true;
      rpcConfigured: true;
      providerLabel: string;
    }
  | {
      available: false;
      blockEngineConfigured: boolean;
      rpcConfigured: boolean;
      providerLabel: string;
      reason: JitoUnavailableReason;
    };

export type JitoProviderStatus = {
  available: boolean;
  blockEngineConfigured: boolean;
  rpcConfigured: boolean;
  providerLabel: string;
  reason?: JitoUnavailableReason;
};

const readTrimmed = (value: string | undefined): string | null => {
  if (value == null) {
    return null;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
};

export const readJitoProviderConfig = (env: Record<string, string | undefined> = process.env): JitoProviderConfig => {
  const blockEngineUrl = readTrimmed(env.JITO_BLOCK_ENGINE_URL);
  const rpcUrl = readTrimmed(env.SOLANA_RPC_URL);
  const providerLabel = readTrimmed(env.JITO_PROVIDER) ?? "jito";
  const blockEngineConfigured = blockEngineUrl != null;
  const rpcConfigured = rpcUrl != null;

  if (blockEngineUrl == null) {
    return {
      available: false,
      blockEngineConfigured,
      rpcConfigured,
      providerLabel,
      reason: "BLOCK_ENGINE_URL_REQUIRED",
    };
  }

  if (rpcUrl == null) {
    return {
      available: false,
      blockEngineConfigured,
      rpcConfigured,
      providerLabel,
      reason: "RPC_URL_REQUIRED",
    };
  }

  return {
    available: true,
    blockEngineUrl,
    rpcUrl,
    blockEngineConfigured: true,
    rpcConfigured: true,
    providerLabel,
  };
};

export const toJitoProviderStatus = (config: JitoProviderConfig): JitoProviderStatus => ({
  available: config.available,
  blockEngineConfigured: config.blockEngineConfigured,
  rpcConfigured: config.rpcConfigured,
  providerLabel: config.providerLabel,
  reason: config.available ? undefined : config.reason,
});
