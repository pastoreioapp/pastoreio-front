import {
  isInsideClosedIntervals,
  unionClosedIntervals,
} from "./intervals.mjs";
import {
  estimateRowListPriceUsd,
  simulateRowLongContextUsd,
  tariffMetadata,
} from "./list-price.mjs";
import { modelMatchesObserved, parseModelIdentity } from "./model-normalize.mjs";

/**
 * @typedef {{
 *   dateMs: number;
 *   model: string;
 *   totalTokens: number;
 *   costUsd: number | null;
 *   costIncluded?: boolean;
 *   costUnknown?: boolean;
 *   inputCacheWrite?: number | null;
 *   inputNoCacheWrite?: number | null;
 *   cacheRead?: number | null;
 *   outputTokens?: number | null;
 *   cloudAgentId?: string;
 * }} UsageRow
 */

function emptyTokenTypes() {
  return {
    inputCacheWrite: 0,
    inputNoCacheWrite: 0,
    cacheRead: 0,
    outputTokens: 0,
  };
}

/**
 * @param {{ inputCacheWrite?: number | null; inputNoCacheWrite?: number | null; cacheRead?: number | null; outputTokens?: number | null }} row
 */
function addTokenTypes(target, row) {
  target.inputCacheWrite += row.inputCacheWrite || 0;
  target.inputNoCacheWrite += row.inputNoCacheWrite || 0;
  target.cacheRead += row.cacheRead || 0;
  target.outputTokens += row.outputTokens || 0;
}

/**
 * @param {number} cacheRead
 * @param {number} totalTokens
 */
function cacheReadShare(cacheRead, totalTokens) {
  if (!totalTokens) return null;
  return cacheRead / totalTokens;
}

function toClosedIntervals(rangeOrIntervals) {
  if (!rangeOrIntervals) return [];
  if (Array.isArray(rangeOrIntervals)) {
    return unionClosedIntervals(
      rangeOrIntervals.map((item) => ({
        startMs: item.startMs ?? Date.parse(item.from),
        endMs: item.endMs ?? Date.parse(item.to),
      }))
    );
  }
  const startMs = Date.parse(rangeOrIntervals.from);
  const endMs = Date.parse(rangeOrIntervals.to);
  if (!Number.isFinite(startMs) || !Number.isFinite(endMs)) return [];
  return [{ startMs, endMs }];
}

function summarizeRows(rows) {
  const totalTokens = rows.reduce((s, r) => s + (r.totalTokens || 0), 0);
  const unknownCostRows = rows.filter(
    (r) => r.costUnknown || r.costUsd == null || !Number.isFinite(r.costUsd)
  ).length;
  const billedComplete = unknownCostRows === 0 && rows.length > 0;
  const billedUsd = billedComplete
    ? rows.reduce((s, r) => s + r.costUsd, 0)
    : null;
  const includedRows = rows.filter((r) => r.costIncluded).length;
  const includedTokens = rows
    .filter((r) => r.costIncluded)
    .reduce((s, r) => s + (r.totalTokens || 0), 0);
  const tokenTypes = emptyTokenTypes();
  let compositionComplete = rows.length > 0;
  let listPriceUsd = 0;
  let listPriceComplete = true;
  let listPriceSimulationUsd = 0;
  let listPriceSimulationComplete = true;
  let longContextRows = 0;
  let pricedTokens = 0;
  let pricedOutputTokens = 0;
  let outputTokensKnown = 0;
  /** @type {Record<string, { rows: number; tokens: number; billedUsd: number; listPriceUsd: number | null; inputCacheWrite: number; inputNoCacheWrite: number; cacheRead: number; outputTokens: number }>} */
  const byModel = {};
  const cloudAgents = new Set();

  for (const r of rows) {
    if (
      r.inputCacheWrite == null ||
      r.inputNoCacheWrite == null ||
      r.cacheRead == null ||
      r.outputTokens == null
    ) {
      compositionComplete = false;
    }
    const est = estimateRowListPriceUsd(r);
    const simulation = simulateRowLongContextUsd(r);
    if (est == null) listPriceComplete = false;
    else {
      listPriceUsd += est;
      pricedTokens += r.totalTokens || 0;
      if (r.outputTokens != null) pricedOutputTokens += r.outputTokens;
    }
    if (simulation == null) listPriceSimulationComplete = false;
    else {
      listPriceSimulationUsd += simulation.usd;
      if (simulation.applied) longContextRows += 1;
    }
    if (r.outputTokens != null) outputTokensKnown += r.outputTokens;
    addTokenTypes(tokenTypes, r);
    const identity = parseModelIdentity(r.model);
    const key = r.model || "unknown";
    byModel[key] = byModel[key] || {
      rows: 0,
      tokens: 0,
      billedUsd: 0,
      listPriceUsd: 0,
      family: identity.family,
      fast: identity.fast,
      effort: identity.effort,
      ...emptyTokenTypes(),
    };
    byModel[key].rows += 1;
    byModel[key].tokens += r.totalTokens || 0;
    if (r.costUsd != null) byModel[key].billedUsd += r.costUsd;
    if (est == null) byModel[key].listPriceUsd = null;
    else if (byModel[key].listPriceUsd != null) {
      byModel[key].listPriceUsd += est;
    }
    addTokenTypes(byModel[key], r);
    if (r.cloudAgentId) cloudAgents.add(r.cloudAgentId);
  }

  const dates = rows.map((r) => r.dateMs);
  return {
    totalTokens: rows.length ? totalTokens : null,
    inputCacheWrite: compositionComplete ? tokenTypes.inputCacheWrite : null,
    inputNoCacheWrite: compositionComplete ? tokenTypes.inputNoCacheWrite : null,
    cacheRead: compositionComplete ? tokenTypes.cacheRead : null,
    outputTokens: compositionComplete ? tokenTypes.outputTokens : null,
    cacheReadShare: compositionComplete
      ? cacheReadShare(tokenTypes.cacheRead, totalTokens)
      : null,
    compositionComplete,
    costUsd: billedUsd,
    billedUsd,
    billedComplete,
    unknownCostRows,
    includedRows,
    includedTokens,
    includedUsd: includedRows > 0 ? 0 : billedComplete ? 0 : null,
    allIncluded: includedRows === rows.length && rows.length > 0,
    listPriceUsd: listPriceComplete ? listPriceUsd : listPriceUsd || null,
    listPriceComplete,
    listPriceSimulationUsd: listPriceSimulationComplete
      ? listPriceSimulationUsd
      : listPriceSimulationUsd || null,
    listPriceSimulationComplete,
    longContextRows,
    tokenCoverageTotal: totalTokens ? pricedTokens / totalTokens : null,
    tokenCoverageOutput: outputTokensKnown
      ? pricedOutputTokens / outputTokensKnown
      : null,
    tariff: tariffMetadata(),
    matchedRows: rows.length,
    byModel,
    cloudAgentCount: cloudAgents.size,
    csvRange:
      dates.length > 0
        ? {
            from: new Date(Math.min(...dates)).toISOString(),
            to: new Date(Math.max(...dates)).toISOString(),
          }
        : null,
    usedRows: rows,
  };
}

/**
 * @param {UsageRow[]} rows
 * @param {{ from: string; to: string } | { startMs: number; endMs: number; from?: string; to?: string }[] | null} rangeOrIntervals
 * @param {string[]} observedModels
 * @param {{ allRows?: boolean; overlappingTurns?: boolean }} [options]
 */
export function attributeUsage(
  rows,
  rangeOrIntervals,
  observedModels,
  options = {}
) {
  if (!rows.length) {
    return {
      ...emptyUsage(),
      note: "CSV sem linhas utilizáveis.",
    };
  }

  if (options.allRows) {
    const summary = summarizeRows(rows);
    return {
      ...summary,
      quality: "csv-all-rows",
      unattributedRows: 0,
      note:
        "Todas as linhas do CSV atribuídas a este change (--all-rows). Horários do CSV estão em UTC.",
    };
  }

  const intervals = toClosedIntervals(rangeOrIntervals);
  if (intervals.length === 0) {
    return {
      ...emptyUsage(),
      unattributedRows: rows.length,
      quality: "unattributed",
      note:
        "Sem intervalos fechados de coleta e sem --all-rows; o consumo do CSV ficou não atribuído.",
    };
  }

  const inRange = rows.filter((r) =>
    isInsideClosedIntervals(r.dateMs, intervals)
  );
  const modelFiltered =
    observedModels.length > 0
      ? inRange.filter((r) => modelMatchesObserved(r.model, observedModels))
      : inRange;

  const unmatchedInRange = inRange.length - modelFiltered.length;
  const unattributedRows = rows.length - modelFiltered.length;

  if (modelFiltered.length === 0) {
    return {
      ...emptyUsage(),
      unattributedRows,
      unmatchedModelRows: unmatchedInRange,
      quality: "unattributed",
      note:
        "Nenhuma linha do CSV coincidiu com os intervalos fechados e os modelos normalizados. Consumo não atribuído.",
    };
  }

  const summary = summarizeRows(modelFiltered);
  let quality =
    observedModels.length > 0 ? "estimate-range-model" : "estimate-range";
  if (options.overlappingTurns) quality = "estimate-overlap";

  return {
    ...summary,
    quality,
    unattributedRows,
    unmatchedModelRows: unmatchedInRange,
    note:
      "Atribuição estimada pela união dos intervalos fechados e modelos normalizados. CSV não inclui conversation_id; sobreposição não vira custo exato por agente.",
  };
}

function emptyUsage() {
  return {
    totalTokens: null,
    inputCacheWrite: null,
    inputNoCacheWrite: null,
    cacheRead: null,
    outputTokens: null,
    cacheReadShare: null,
    compositionComplete: false,
    costUsd: null,
    billedUsd: null,
    billedComplete: false,
    unknownCostRows: 0,
    includedRows: 0,
    includedTokens: 0,
    includedUsd: null,
    allIncluded: false,
    listPriceUsd: null,
    listPriceComplete: false,
    listPriceSimulationUsd: null,
    listPriceSimulationComplete: false,
    longContextRows: 0,
    tokenCoverageTotal: null,
    tokenCoverageOutput: null,
    tariff: tariffMetadata(),
    matchedRows: 0,
    byModel: {},
    cloudAgentCount: 0,
    csvRange: null,
    usedRows: [],
    unattributedRows: 0,
    unmatchedModelRows: 0,
    quality: "none",
    note: "",
  };
}

export function rangesEqual(a, b) {
  if (!a && !b) return true;
  if (!a || !b) return false;
  return a.from === b.from && a.to === b.to;
}

export function intervalListsEqual(a, b) {
  const left = toClosedIntervals(a);
  const right = toClosedIntervals(b);
  if (left.length !== right.length) return false;
  return left.every(
    (item, i) =>
      item.startMs === right[i].startMs && item.endMs === right[i].endMs
  );
}

/**
 * Duração ativa no CSV: une eventos com intervalo menor que gapMs.
 * @param {UsageRow[]} rows
 * @param {number} [gapMs]
 */
export function csvActiveDurationMs(rows, gapMs = 15 * 60 * 1000) {
  if (!rows?.length) return 0;
  const times = [...rows.map((r) => r.dateMs)].sort((a, b) => a - b);
  let total = 0;
  let start = times[0];
  let prev = times[0];
  for (let i = 1; i < times.length; i++) {
    if (times[i] - prev > gapMs) {
      total += Math.max(prev - start, 0);
      start = times[i];
    }
    prev = times[i];
  }
  total += Math.max(prev - start, 0);
  return total;
}
