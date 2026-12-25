import { estimateRowListPriceUsd } from "./list-price.mjs";

/**
 * @typedef {{
 *   dateMs: number;
 *   model: string;
 *   totalTokens: number;
 *   costUsd: number;
 *   costIncluded?: boolean;
 *   inputCacheWrite?: number;
 *   inputNoCacheWrite?: number;
 *   cacheRead?: number;
 *   outputTokens?: number;
 *   cloudAgentId?: string;
 * }} UsageRow
 */

function summarizeRows(rows) {
  const totalTokens = rows.reduce((s, r) => s + r.totalTokens, 0);
  const billedUsd = rows.reduce((s, r) => s + (r.costUsd || 0), 0);
  const includedRows = rows.filter((r) => r.costIncluded).length;
  let listPriceUsd = 0;
  let listPriceComplete = true;
  /** @type {Record<string, { rows: number; tokens: number; billedUsd: number; listPriceUsd: number }>} */
  const byModel = {};
  const cloudAgents = new Set();

  for (const r of rows) {
    const est = estimateRowListPriceUsd(r);
    if (est == null) listPriceComplete = false;
    else listPriceUsd += est;
    const key = r.model || "unknown";
    byModel[key] = byModel[key] || {
      rows: 0,
      tokens: 0,
      billedUsd: 0,
      listPriceUsd: 0,
    };
    byModel[key].rows += 1;
    byModel[key].tokens += r.totalTokens;
    byModel[key].billedUsd += r.costUsd || 0;
    byModel[key].listPriceUsd += est ?? 0;
    if (r.cloudAgentId) cloudAgents.add(r.cloudAgentId);
  }

  const dates = rows.map((r) => r.dateMs);
  return {
    totalTokens,
    costUsd: billedUsd,
    billedUsd,
    includedRows,
    allIncluded: includedRows === rows.length && rows.length > 0,
    listPriceUsd: listPriceComplete ? listPriceUsd : listPriceUsd || null,
    listPriceComplete,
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
  };
}

/**
 * @param {UsageRow[]} rows
 * @param {{ from: string; to: string } | null} range
 * @param {string[]} observedModels
 * @param {{ allRows?: boolean }} [options]
 */
export function attributeUsage(rows, range, observedModels, options = {}) {
  if (options.allRows || !range) {
    if (!rows.length) {
      return {
        ...emptyUsage(),
        note: "CSV sem linhas utilizáveis.",
      };
    }
    if (!range && !options.allRows) {
      const summary = summarizeRows(rows);
      return {
        ...summary,
        quality: "csv-all-rows",
        note:
          "Sem turnos de hooks; todas as linhas do CSV foram atribuídas a este change. Horários do CSV estão em UTC (3h à frente do horário de Brasília).",
      };
    }
    if (options.allRows) {
      const summary = summarizeRows(rows);
      return {
        ...summary,
        quality: "csv-all-rows",
        note:
          "Todas as linhas do CSV atribuídas a este change (--all-rows). Horários do CSV estão em UTC.",
      };
    }
  }

  const fromMs = Date.parse(range.from);
  const toMs = Date.parse(range.to);
  if (!Number.isFinite(fromMs) || !Number.isFinite(toMs)) {
    return { ...emptyUsage(), note: "Intervalo inválido." };
  }

  let inRange = rows.filter((r) => r.dateMs >= fromMs && r.dateMs <= toMs);

  if (observedModels.length > 0) {
    const normalizedObs = observedModels.map((m) => m.toLowerCase());
    const withModel = inRange.filter((r) =>
      normalizedObs.some(
        (om) =>
          r.model.toLowerCase().includes(om) || om.includes(r.model.toLowerCase())
      )
    );
    if (withModel.length > 0) {
      inRange = withModel;
    }
  }

  if (inRange.length === 0) {
    return {
      ...emptyUsage(),
      note:
        "Nenhuma linha do CSV no intervalo. Verifique fuso (CSV em UTC) e conversas simultâneas.",
    };
  }

  const summary = summarizeRows(inRange);
  const quality =
    observedModels.length > 0 ? "estimate-range-model" : "estimate-range";

  return {
    ...summary,
    quality,
    note:
      "Atribuição por intervalo UTC e modelos observados (estimativa). CSV não inclui conversation_id.",
  };
}

function emptyUsage() {
  return {
    totalTokens: null,
    costUsd: null,
    billedUsd: null,
    includedRows: 0,
    allIncluded: false,
    listPriceUsd: null,
    listPriceComplete: false,
    matchedRows: 0,
    byModel: {},
    cloudAgentCount: 0,
    csvRange: null,
    quality: "none",
    note: "",
  };
}

export function rangesEqual(a, b) {
  if (!a && !b) return true;
  if (!a || !b) return false;
  return a.from === b.from && a.to === b.to;
}

/**
 * Duração ativa no CSV: une eventos com intervalo menor que gapMs.
 * @param {UsageRow[]} rows
 * @param {number} [gapMs]
 */
export function csvActiveDurationMs(rows, gapMs = 15 * 60 * 1000) {
  if (rows.length === 0) return 0;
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