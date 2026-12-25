/**
 * @typedef {{ dateMs: number; model: string; totalTokens: number; costUsd: number }} UsageRow
 */

/**
 * @param {UsageRow[]} rows
 * @param {{ from: string; to: string } | null} range
 * @param {string[]} observedModels
 */
export function attributeUsage(rows, range, observedModels) {
  if (!range) {
    return {
      totalTokens: null,
      costUsd: null,
      matchedRows: 0,
      quality: "none",
      note: "Sem intervalo observado de turnos apply; custo N/D.",
    };
  }

  const fromMs = Date.parse(range.from);
  const toMs = Date.parse(range.to);
  if (!Number.isFinite(fromMs) || !Number.isFinite(toMs)) {
    return {
      totalTokens: null,
      costUsd: null,
      matchedRows: 0,
      quality: "none",
      note: "Intervalo inválido.",
    };
  }

  let inRange = rows.filter((r) => r.dateMs >= fromMs && r.dateMs <= toMs);

  if (observedModels.length > 0) {
    const normalizedObs = observedModels.map((m) => m.toLowerCase());
    const withModel = inRange.filter((r) =>
      normalizedObs.some(
        (om) =>
          r.model.toLowerCase().includes(om) ||
          om.includes(r.model.toLowerCase())
      )
    );
    if (withModel.length > 0) {
      inRange = withModel;
    }
  }

  if (inRange.length === 0) {
    return {
      totalTokens: null,
      costUsd: null,
      matchedRows: 0,
      quality: "none",
      note:
        "Nenhuma linha do CSV no intervalo (estimativa). Verifique exportação e conversas simultâneas.",
    };
  }

  const totalTokens = inRange.reduce((s, r) => s + r.totalTokens, 0);
  const costUsd = inRange.reduce((s, r) => s + r.costUsd, 0);
  const quality =
    observedModels.length > 0 ? "estimate-range-model" : "estimate-range";

  return {
    totalTokens,
    costUsd,
    matchedRows: inRange.length,
    quality,
    note:
      "Atribuição por intervalo UTC e modelos observados (estimativa). CSV não inclui conversation_id; conversas simultâneas podem distorcer.",
  };
}

/**
 * @param {{ from: string; to: string } | null} a
 * @param {{ from: string; to: string } | null} b
 */
export function rangesEqual(a, b) {
  if (!a && !b) return true;
  if (!a || !b) return false;
  return a.from === b.from && a.to === b.to;
}