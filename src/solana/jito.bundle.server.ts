import { Keypair, PublicKey, SystemProgram, Transaction, TransactionInstruction } from "@solana/web3.js";
import type { ExecutionGateDecision, ExecutionPolicy } from "../types.js";
import type { JitoProviderConfig, JitoUnavailableReason } from "./jito.provider-env.server.js";

export type JitoBundleBuildError =
  | "EXECUTION_NOT_ALLOWED"
  | "MEMO_REFERENCE_REQUIRED"
  | "TIP_MUST_BE_POSITIVE_INTEGER"
  | "TIP_EXCEEDS_POLICY_CAP"
  | "INVALID_TIP_ACCOUNT"
  | "SERIALIZATION_FAILED";

export type JitoMemoBundleInput = {
  policy: ExecutionPolicy;
  gate: ExecutionGateDecision;
  payer: Keypair;
  recentBlockhash: string;
  tipAccount: string;
  tipLamports: number;
  submittedAt: string;
};

export type JitoBundleBuildResult =
  | {
      ok: true;
      provider: "jito";
      submittedAt: string;
      memoReference: string;
      tipLamports: number;
      signatureBase64: string;
      transactionsBase64: readonly string[];
    }
  | {
      ok: false;
      provider: "jito";
      submittedAt: string;
      error: JitoBundleBuildError;
    };

export type JitoSubmissionRequest = {
  transactionsBase64: readonly string[];
  submittedAt: string;
};

export type JitoSubmissionStatus = "PROVIDER_UNAVAILABLE" | "INPUT_REJECTED" | "PROVIDER_ACKNOWLEDGED" | "PROVIDER_REJECTED";

export type JitoSubmissionOutcome = {
  submitted: boolean;
  providerLabel: string;
  submittedAt: string;
  status: JitoSubmissionStatus;
  httpStatus?: number;
  rawResponse?: unknown;
  reason?: JitoUnavailableReason | "EMPTY_BUNDLE";
};

type JitoFetchResponse = {
  ok: boolean;
  status: number;
  json?: () => Promise<unknown>;
  text?: () => Promise<string>;
};

export type JitoFetch = (
  url: string,
  init: {
    method: "POST";
    headers: Record<string, string>;
    body: string;
  },
) => Promise<JitoFetchResponse>;

const MEMO_PROGRAM_ID = new PublicKey("MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr");

const isPositiveInteger = (value: number): boolean => Number.isInteger(value) && value > 0;

export const buildJitoMemoBundle = (input: JitoMemoBundleInput): JitoBundleBuildResult => {
  if (input.gate.gate !== "ALLOW") {
    return {
      ok: false,
      provider: "jito",
      submittedAt: input.submittedAt,
      error: "EXECUTION_NOT_ALLOWED",
    };
  }

  if (input.policy.memoReference.trim().length === 0) {
    return {
      ok: false,
      provider: "jito",
      submittedAt: input.submittedAt,
      error: "MEMO_REFERENCE_REQUIRED",
    };
  }

  if (!isPositiveInteger(input.tipLamports)) {
    return {
      ok: false,
      provider: "jito",
      submittedAt: input.submittedAt,
      error: "TIP_MUST_BE_POSITIVE_INTEGER",
    };
  }

  if (input.tipLamports > input.policy.maxTipLamports) {
    return {
      ok: false,
      provider: "jito",
      submittedAt: input.submittedAt,
      error: "TIP_EXCEEDS_POLICY_CAP",
    };
  }

  let tipPubkey: PublicKey;
  try {
    tipPubkey = new PublicKey(input.tipAccount);
  } catch {
    return {
      ok: false,
      provider: "jito",
      submittedAt: input.submittedAt,
      error: "INVALID_TIP_ACCOUNT",
    };
  }

  let signatureBase64: string;
  let transactionsBase64: readonly string[];
  try {
    const transaction = new Transaction({
      feePayer: input.payer.publicKey,
      recentBlockhash: input.recentBlockhash,
    });
    transaction.add(
      new TransactionInstruction({
        keys: [],
        programId: MEMO_PROGRAM_ID,
        data: Buffer.from(input.policy.memoReference, "utf8"),
      }),
      SystemProgram.transfer({
        fromPubkey: input.payer.publicKey,
        toPubkey: tipPubkey,
        lamports: input.tipLamports,
      }),
    );
    transaction.sign(input.payer);

    const signature = transaction.signatures[0]?.signature;
    if (signature == null) {
      return {
        ok: false,
        provider: "jito",
        submittedAt: input.submittedAt,
        error: "SERIALIZATION_FAILED",
      };
    }

    signatureBase64 = Buffer.from(signature).toString("base64");
    transactionsBase64 = [transaction.serialize().toString("base64")];
  } catch {
    return {
      ok: false,
      provider: "jito",
      submittedAt: input.submittedAt,
      error: "SERIALIZATION_FAILED",
    };
  }

  return {
    ok: true,
    provider: "jito",
    submittedAt: input.submittedAt,
    memoReference: input.policy.memoReference,
    tipLamports: input.tipLamports,
    signatureBase64,
    transactionsBase64,
  };
};

const parseRawResponse = async (response: JitoFetchResponse): Promise<unknown> => {
  if (response.json != null) {
    try {
      return await response.json();
    } catch {
      return undefined;
    }
  }

  if (response.text != null) {
    return response.text();
  }

  return undefined;
};

export const submitJitoBundle = async (
  config: JitoProviderConfig,
  request: JitoSubmissionRequest,
  fetchImpl: JitoFetch = fetch,
): Promise<JitoSubmissionOutcome> => {
  if (!config.available) {
    return {
      submitted: false,
      providerLabel: config.providerLabel,
      submittedAt: request.submittedAt,
      status: "PROVIDER_UNAVAILABLE",
      reason: config.reason,
    };
  }

  if (request.transactionsBase64.length === 0) {
    return {
      submitted: false,
      providerLabel: config.providerLabel,
      submittedAt: request.submittedAt,
      status: "INPUT_REJECTED",
      reason: "EMPTY_BUNDLE",
    };
  }

  let response: JitoFetchResponse;
  try {
    response = await fetchImpl(config.blockEngineUrl, {
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "sendBundle",
        params: [request.transactionsBase64],
      }),
    });
  } catch {
    return {
      submitted: false,
      providerLabel: config.providerLabel,
      submittedAt: request.submittedAt,
      status: "PROVIDER_REJECTED",
    };
  }

  let rawResponse: unknown;
  try {
    rawResponse = await parseRawResponse(response);
  } catch {
    rawResponse = undefined;
  }

  return {
    submitted: response.ok,
    providerLabel: config.providerLabel,
    submittedAt: request.submittedAt,
    status: response.ok ? "PROVIDER_ACKNOWLEDGED" : "PROVIDER_REJECTED",
    httpStatus: response.status,
    rawResponse,
  };
};
