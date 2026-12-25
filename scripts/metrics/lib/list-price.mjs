/**
 * Preços de lista em USD por milhão de tokens (docs Cursor, dez/2026).
 * Usado só quando o CSV traz Cost=Included, para estimar valor de uso.
 */
const RATES = {
  "gpt-6.2-sol": {
    input: 2,
    cacheWrite: 2.5,
    cacheRead: 0.1,
    output: 10,
    longContextInput: 272_000,
  },
  "composer-2.5-fast": {
    input: 3,
    cacheWrite: 3,
    cacheRead: 0.5,
    output: 15,
  },
  "composer-2.5": {
    input: 0.5,
    cacheWrite: 0.5,
    cacheRead: 0.2,
    output: 2.5,
  },
  "grok-4.7-fast": {
    input: 4,
    cacheWrite: 4,
    cacheRead: 1,
    output: 12,
    longContextInput: 256_000,
  },
  "grok-4.7": {
    input: 2,
    cacheWrite: 2,
    cacheRead: 0.5,
    output: 6,
    longContextInput: 256_000,
  },
};

/**
 * @param {string} model
 */
export function resolveRateKey(model) {
  const m = String(model || "").toLowerCase();
  if (m.includes("gpt-6.2-sol")) return "gpt-6.2-sol";
  if (m.includes("composer-2.5") && m.includes("fast")) return "composer-2.5-fast";
  if (m.includes("composer-2.5")) return "composer-2.5";
  if (m.includes("grok-4.7") && m.includes("fast")) return "grok-4.7-fast";
  if (m.includes("grok-4.7")) return "grok-4.7";
  return null;
}

/**
 * @param {{ model: string; inputCacheWrite: number; inputNoCacheWrite: number; cacheRead: number; outputTokens: number }} row
 */
export function estimateRowListPriceUsd(row) {
  const key = resolveRateKey(row.model);
  if (!key) return null;
  const rate = RATES[key];
  const inputTokens =
    (row.inputCacheWrite || 0) +
    (row.inputNoCacheWrite || 0) +
    (row.cacheRead || 0);
  let inputMul = 1;
  let outputMul = 1;
  if (rate.longContextInput && inputTokens > rate.longContextInput) {
    inputMul = 2;
    outputMul = key.startsWith("gpt-") ? 1.5 : 2;
  }
  const usd =
    ((row.inputCacheWrite || 0) / 1e6) * rate.cacheWrite * inputMul +
    ((row.inputNoCacheWrite || 0) / 1e6) * rate.input * inputMul +
    ((row.cacheRead || 0) / 1e6) * rate.cacheRead * inputMul +
    ((row.outputTokens || 0) / 1e6) * rate.output * outputMul;
  return usd;
}