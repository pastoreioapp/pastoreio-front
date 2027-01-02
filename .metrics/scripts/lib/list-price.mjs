import { parseModelIdentity } from "./model-normalize.mjs";

/**
 * Tarifas de lista versionadas. Fonte oficial consultada em 2027-01-02:
 * https://docs.grok.com/build/agents-window/models-and-pricing
 *
 * Cache write "-" na tabela oficial: os tokens de gravação entram na
 * estimativa pela tarifa de input, porque o CSV os separa e a fonte não
 * publica tarifa própria. Multiplicador de contexto longo NÃO entra no
 * valor-base; fica só na simulação.
 */
export const TARIFA_VERSAO = "2026-12-31";
export const TARIFA_FONTE =
  "https://docs.grok.com/build/agents-window/models-and-pricing";
export const TARIFA_VIGENCIA = {
  from: "2026-12-31",
  to: null,
};

const FAMILIES = {
  "composer-2.5": {
    standard: {
      input: 0.5,
      cacheWrite: 0.5,
      cacheRead: 0.2,
      output: 2.5,
    },
    fast: {
      input: 3,
      cacheWrite: 3,
      cacheRead: 0.5,
      output: 15,
    },
  },
  "grok-4.7": {
    standard: {
      input: 2,
      cacheWrite: 2,
      cacheRead: 0.5,
      output: 6,
      longContextInput: 256_000,
      longContextInputMul: 2,
      longContextOutputMul: 2,
    },
    fast: {
      input: 4,
      cacheWrite: 4,
      cacheRead: 1,
      output: 12,
      longContextInput: 256_000,
      longContextInputMul: 2,
      longContextOutputMul: 2,
    },
  },
  "gpt-6.2-sol": {
    standard: {
      input: 2,
      cacheWrite: 2.5,
      cacheRead: 0.1,
      output: 10,
      longContextInput: 272_000,
      longContextInputMul: 2,
      longContextOutputMul: 1.5,
    },
    fast: {
      input: 4,
      cacheWrite: 5,
      cacheRead: 0.2,
      output: 20,
      longContextInput: 272_000,
      longContextInputMul: 2,
      longContextOutputMul: 1.5,
    },
  },
  "gpt-6.3-astra": {
    standard: {
      input: 8,
      cacheWrite: 10,
      cacheRead: 0.4,
      output: 40,
      longContextInput: 272_000,
      longContextInputMul: 2,
      longContextOutputMul: 1.5,
    },
    fast: {
      input: 16,
      cacheWrite: 20,
      cacheRead: 0.8,
      output: 80,
      longContextInput: 272_000,
      longContextInputMul: 2,
      longContextOutputMul: 1.5,
    },
  },
  "claude-sonnet-5-6": {
    standard: {
      input: 2,
      cacheWrite: 2.5,
      cacheRead: 0.1,
      output: 10,
    },
  },
  "claude-opus-5-6": {
    standard: {
      input: 4,
      cacheWrite: 5,
      cacheRead: 0.2,
      output: 20,
    },
  },
  "gemini-4-neon": {
    standard: {
      input: 3,
      cacheWrite: 3,
      cacheRead: 0.15,
      output: 15,
    },
  },
};

/**
 * @param {string} model
 */
export function resolveTariff(model) {
  const identity = parseModelIdentity(model);
  const family = FAMILIES[identity.family];
  if (!family) {
    return { identity, rate: null, reason: "familia-sem-tarifa" };
  }
  if (identity.fast) {
    if (!family.fast) {
      return { identity, rate: null, reason: "fast-sem-tarifa" };
    }
    return { identity, rate: family.fast, reason: "fast" };
  }
  return { identity, rate: family.standard, reason: "fast-desligado" };
}

/**
 * @param {string} model
 */
export function resolveRateKey(model) {
  const resolved = resolveTariff(model);
  if (!resolved.rate) return null;
  return resolved.identity.fast
    ? `${resolved.identity.family}-fast`
    : resolved.identity.family;
}

function compositionAvailable(row) {
  return (
    row.inputCacheWrite != null &&
    row.inputNoCacheWrite != null &&
    row.cacheRead != null &&
    row.outputTokens != null
  );
}

function priceWithRate(row, rate, multipliers = { input: 1, output: 1 }) {
  return (
    ((row.inputCacheWrite || 0) / 1e6) * rate.cacheWrite * multipliers.input +
    ((row.inputNoCacheWrite || 0) / 1e6) * rate.input * multipliers.input +
    ((row.cacheRead || 0) / 1e6) * rate.cacheRead * multipliers.input +
    ((row.outputTokens || 0) / 1e6) * rate.output * multipliers.output
  );
}

function longContextMultipliers(row, rate) {
  if (!rate.longContextInput) return { input: 1, output: 1, applied: false };
  const inputTokens =
    (row.inputCacheWrite || 0) +
    (row.inputNoCacheWrite || 0) +
    (row.cacheRead || 0);
  if (inputTokens <= rate.longContextInput) {
    return { input: 1, output: 1, applied: false };
  }
  return {
    input: rate.longContextInputMul ?? 2,
    output: rate.longContextOutputMul ?? 2,
    applied: true,
  };
}

/**
 * Valor-base de tabela, sem multiplicador de contexto longo.
 * @param {{ model: string; inputCacheWrite: number | null; inputNoCacheWrite: number | null; cacheRead: number | null; outputTokens: number | null }} row
 */
export function estimateRowListPriceUsd(row) {
  if (!compositionAvailable(row)) return null;
  const resolved = resolveTariff(row.model);
  if (!resolved.rate) return null;
  return priceWithRate(row, resolved.rate);
}

/**
 * Simulação com multiplicador de contexto longo, quando a linha do CSV
 * não separa chamadas.
 * @param {{ model: string; inputCacheWrite: number | null; inputNoCacheWrite: number | null; cacheRead: number | null; outputTokens: number | null }} row
 */
export function simulateRowLongContextUsd(row) {
  if (!compositionAvailable(row)) return null;
  const resolved = resolveTariff(row.model);
  if (!resolved.rate) return null;
  const multipliers = longContextMultipliers(row, resolved.rate);
  return {
    usd: priceWithRate(row, resolved.rate, multipliers),
    applied: multipliers.applied,
    identity: resolved.identity,
  };
}

export function tariffMetadata() {
  return {
    version: TARIFA_VERSAO,
    source: TARIFA_FONTE,
    vigencia: TARIFA_VIGENCIA,
  };
}
