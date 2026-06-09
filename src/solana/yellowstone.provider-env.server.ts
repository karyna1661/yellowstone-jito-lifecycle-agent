export type YellowstoneCommitment = "processed" | "confirmed" | "finalized";

export type YellowstoneUnavailableReason =
  | "DISABLED"
  | "ENDPOINT_REQUIRED"
  | "TOKEN_REQUIRED"
  | "INVALID_COMMITMENT";

export type YellowstoneProviderConfig =
  | {
      available: true;
      enabled: true;
      endpoint: string;
      xToken: string;
      endpointConfigured: true;
      tokenConfigured: true;
      commitment: YellowstoneCommitment;
      providerLabel: string;
    }
  | {
      available: false;
      enabled: boolean;
      endpointConfigured: boolean;
      tokenConfigured: boolean;
      commitment: YellowstoneCommitment;
      providerLabel: string;
      reason: YellowstoneUnavailableReason;
    };

export type YellowstoneProviderStatus = {
  available: boolean;
  enabled: boolean;
  endpointConfigured: boolean;
  tokenConfigured: boolean;
  commitment: YellowstoneCommitment;
  providerLabel: string;
  reason?: YellowstoneUnavailableReason;
};

const DEFAULT_COMMITMENT: YellowstoneCommitment = "processed";

const TRUE_VALUES = new Set(["1", "true", "yes", "on"]);

const isEnabled = (value: string | undefined): boolean => (value == null ? false : TRUE_VALUES.has(value.trim().toLowerCase()));

const readTrimmed = (value: string | undefined): string | null => {
  if (value == null) {
    return null;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
};

const parseCommitment = (value: string | undefined): YellowstoneCommitment | null => {
  if (value == null || value.trim().length === 0) {
    return DEFAULT_COMMITMENT;
  }

  const trimmed = value.trim();

  if (trimmed === "processed" || trimmed === "confirmed" || trimmed === "finalized") {
    return trimmed;
  }

  return null;
};

export const readYellowstoneProviderConfig = (
  env: Record<string, string | undefined> = process.env,
): YellowstoneProviderConfig => {
  const enabled = isEnabled(env.YELLOWSTONE_ENABLE);
  const providerLabel = readTrimmed(env.YELLOWSTONE_PROVIDER) ?? "yellowstone";
  const commitment = parseCommitment(env.YELLOWSTONE_COMMITMENT);
  const endpoint = readTrimmed(env.YELLOWSTONE_GRPC_ENDPOINT);
  const xToken = readTrimmed(env.YELLOWSTONE_X_TOKEN);
  const endpointConfigured = endpoint != null;
  const tokenConfigured = xToken != null;

  if (commitment == null) {
    return {
      available: false,
      enabled,
      endpointConfigured,
      tokenConfigured,
      commitment: DEFAULT_COMMITMENT,
      providerLabel,
      reason: "INVALID_COMMITMENT",
    };
  }

  if (!enabled) {
    return {
      available: false,
      enabled,
      endpointConfigured,
      tokenConfigured,
      commitment,
      providerLabel,
      reason: "DISABLED",
    };
  }

  if (endpoint == null) {
    return {
      available: false,
      enabled,
      endpointConfigured,
      tokenConfigured,
      commitment,
      providerLabel,
      reason: "ENDPOINT_REQUIRED",
    };
  }

  if (xToken == null) {
    return {
      available: false,
      enabled,
      endpointConfigured,
      tokenConfigured,
      commitment,
      providerLabel,
      reason: "TOKEN_REQUIRED",
    };
  }

  return {
    available: true,
    enabled,
    endpoint,
    xToken,
    endpointConfigured: true,
    tokenConfigured: true,
    commitment,
    providerLabel,
  };
};

export const toYellowstoneProviderStatus = (config: YellowstoneProviderConfig): YellowstoneProviderStatus => ({
  available: config.available,
  enabled: config.enabled,
  endpointConfigured: config.endpointConfigured,
  tokenConfigured: config.tokenConfigured,
  commitment: config.commitment,
  providerLabel: config.providerLabel,
  reason: config.available ? undefined : config.reason,
});
