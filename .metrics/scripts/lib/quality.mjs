import fs from "node:fs";
import path from "node:path";
import { unionClosedIntervals, unionDurationMs } from "./intervals.mjs";
import { resolveChangeRoot } from "./tasks.mjs";

const WINDOW_MS = 7 * 24 * 60 * 60 * 1000;
const RISK_ORDER = { critico: 3, visual: 2, convencional: 1 };

function ndQuality(reason) {
  return {
    available: false,
    reason,
    planned: null,
    approved: null,
    blocked: null,
    failed: null,
    notExecuted: null,
    pending: null,
    firstAttemptApproved: null,
    defects: null,
    rework: null,
    uniqueScenarioIds: null,
    risk: null,
    aceiteEm: null,
    windowOpen: null,
    provisional: null,
    correctionsInWindow: null,
    correctionsOutsideWindow: null,
    correctionMs: null,
  };
}

function readRegistro(changeSlug) {
  const root = resolveChangeRoot(changeSlug);
  if (!root) return { root: null, registro: null };
  const file = path.join(root, "verificacao.json");
  if (!fs.existsSync(file)) return { root, registro: null };
  try {
    return { root, registro: JSON.parse(fs.readFileSync(file, "utf8")) };
  } catch {
    return { root, registro: null, invalid: true };
  }
}

function scenarioState(cenario) {
  return String(cenario?.estado ?? "").trim();
}

function uniqueScenarios(cenarios) {
  const map = new Map();
  for (const cenario of cenarios) {
    if (!cenario?.id) continue;
    const prev = map.get(cenario.id);
    if (!prev) {
      map.set(cenario.id, { ...cenario });
      continue;
    }
    const prevAttempt = Number(prev.tentativa ?? 0);
    const nextAttempt = Number(cenario.tentativa ?? 0);
    if (nextAttempt >= prevAttempt) {
      map.set(cenario.id, {
        ...cenario,
        tentativa: Math.max(prevAttempt, nextAttempt),
      });
    } else {
      map.set(cenario.id, {
        ...prev,
        tentativa: Math.max(prevAttempt, nextAttempt),
      });
    }
  }
  return [...map.values()];
}

function highestRisk(cenarios) {
  let best = null;
  let score = 0;
  for (const cenario of cenarios) {
    const risk = cenario.risco ?? null;
    const value = RISK_ORDER[risk] ?? 0;
    if (value > score) {
      score = value;
      best = risk;
    }
  }
  return best;
}

function correctionIntervals(corrections) {
  const intervals = [];
  for (const item of corrections) {
    if (Array.isArray(item.intervalos)) {
      for (const interval of item.intervalos) {
        const startMs = interval.startMs ?? Date.parse(interval.from);
        const endMs = interval.endMs ?? Date.parse(interval.to);
        if (Number.isFinite(startMs) && Number.isFinite(endMs)) {
          intervals.push({ startMs, endMs });
        }
      }
    } else if (item.inicio && item.fim) {
      const startMs = Date.parse(item.inicio);
      const endMs = Date.parse(item.fim);
      if (Number.isFinite(startMs) && Number.isFinite(endMs)) {
        intervals.push({ startMs, endMs });
      }
    }
  }
  return unionClosedIntervals(intervals);
}

/**
 * @param {string} changeSlug
 * @param {{ now?: number }} [options]
 */
export function measureChangeQuality(changeSlug, options = {}) {
  const { registro, invalid } = readRegistro(changeSlug);
  if (invalid) return ndQuality("verificacao.json inválido");
  if (!registro) {
    return ndQuality(
      "Registro de aceite ausente; marcações de tasks não comprovam cenário aprovado."
    );
  }
  const collection = options.collection ?? null;

  const cenarios = uniqueScenarios(
    Array.isArray(registro.cenarios) ? registro.cenarios : []
  );
  const counts = {
    planned: cenarios.length,
    approved: 0,
    blocked: 0,
    failed: 0,
    notExecuted: 0,
    pending: 0,
    firstAttemptApproved: 0,
    defects: 0,
    rework: 0,
  };

  for (const cenario of cenarios) {
    const state = scenarioState(cenario);
    const attempt = Number(cenario.tentativa);
    if (state === "aprovado") counts.approved += 1;
    else if (state === "bloqueado") counts.blocked += 1;
    else if (state === "reprovado") {
      counts.failed += 1;
      counts.defects += 1;
    } else if (state === "nao_executado") counts.notExecuted += 1;
    else counts.pending += 1;

    if (state === "aprovado" && attempt === 1) {
      counts.firstAttemptApproved += 1;
    }
    if (Number.isFinite(attempt) && attempt > 1) counts.rework += 1;
    if (cenario.defeito === true) counts.defects += 1;
  }

  const aceiteEm = registro.aceiteEm ?? registro.aceitoEm ?? null;
  const aceiteMs = aceiteEm ? Date.parse(aceiteEm) : NaN;
  const now = options.now ?? Date.now();
  const windowEnd = Number.isFinite(aceiteMs) ? aceiteMs + WINDOW_MS : null;
  const windowOpen = windowEnd != null ? now < windowEnd : null;

  const corrections = Array.isArray(registro.correcoes) ? registro.correcoes : [];
  const inWindow = [];
  const outside = [];
  if (Number.isFinite(aceiteMs)) {
    for (const correction of corrections) {
      const at = Date.parse(correction.em ?? correction.at ?? "");
      if (!Number.isFinite(at)) continue;
      if (at >= aceiteMs && at <= windowEnd) inWindow.push(correction);
      else outside.push(correction);
    }
    if (corrections.length === 0 && collection?.correctionIntervals?.length) {
      for (const interval of collection.correctionIntervals) {
        const startMs = interval.startMs ?? Date.parse(interval.from);
        if (!Number.isFinite(startMs)) continue;
        if (startMs >= aceiteMs && startMs <= windowEnd) {
          inWindow.push({ em: new Date(startMs).toISOString(), intervalos: [interval] });
        } else {
          outside.push({ em: new Date(startMs).toISOString() });
        }
      }
    }
  }

  const intervals = correctionIntervals(inWindow);
  const correctionMs =
    intervals.length > 0
      ? unionDurationMs(intervals)
      : inWindow.reduce(
          (sum, item) =>
            sum + (typeof item.executionMs === "number" ? item.executionMs : 0),
          0
        );

  return {
    available: true,
    reason: null,
    ...counts,
    uniqueScenarioIds: cenarios.map((c) => c.id).sort(),
    risk: highestRisk(cenarios),
    aceiteEm,
    windowOpen,
    provisional: windowOpen === true,
    correctionsInWindow: Number.isFinite(aceiteMs) ? inWindow.length : null,
    correctionsOutsideWindow: Number.isFinite(aceiteMs) ? outside.length : null,
    correctionMs: Number.isFinite(aceiteMs) ? correctionMs : null,
    correctionIntervals: intervals,
  };
}

function ratio(numerator, denominator) {
  if (numerator == null || !denominator) return null;
  return numerator / denominator;
}

/**
 * @param {object} quality
 * @param {object} usage
 * @param {object} collection
 * @param {object} [codebase]
 */
export function costPerApprovedScenario(quality, usage, collection, codebase) {
  const approved = quality?.available ? quality.approved : null;
  const implementationMs = collection?.hasLocalTurnData
    ? collection.executionMs
    : usage?.csvActiveMs ?? null;
  const validationMs = collection?.hasLocalTurnData
    ? collection.uiVerifierMs ?? 0
    : null;
  const correctionMs = quality?.available ? quality.correctionMs : null;

  const totalMs =
    implementationMs == null
      ? null
      : implementationMs + (validationMs ?? 0) + (correctionMs ?? 0);

  const missingEvidence =
    !quality?.available ||
    approved == null ||
    approved === 0 ||
    usage?.listPriceComplete !== true ||
    usage?.totalTokens == null;

  return {
    approvedScenarios: approved,
    implementationMs,
    validationMs,
    correctionMs,
    totalMs,
    msPerApprovedScenario: ratio(totalMs, approved),
    billedUsdPerApprovedScenario: ratio(usage?.billedUsd, approved),
    listPriceUsdPerApprovedScenario: ratio(usage?.listPriceUsd, approved),
    tokensPerApprovedScenario: ratio(usage?.totalTokens, approved),
    tokensPer100ProductLines: codebase?.tokensPer100ProductLines ?? null,
    productLinesChanged: codebase?.product?.linesChanged ?? null,
    risk: quality?.risk ?? null,
    collectionMethod:
      usage?.quality && usage.quality !== "none"
        ? usage.quality
        : collection?.hasLocalTurnData
          ? "hooks"
          : "none",
    provisional: Boolean(quality?.provisional),
    canDeclareSavings: !missingEvidence && quality?.provisional !== true,
    savingsNote: missingEvidence
      ? "Sem denominador, tarifa completa ou evidência suficiente; economia financeira não declarada."
      : quality?.provisional
        ? "Janela de sete dias ainda aberta; indicador provisório."
        : null,
  };
}

export function weightedRatio(items, valueKey, weightKey) {
  let value = 0;
  let weight = 0;
  for (const item of items) {
    const v = item[valueKey];
    const w = item[weightKey];
    if (v == null || w == null || w === 0) continue;
    value += v;
    weight += w;
  }
  if (!weight) return null;
  return value / weight;
}
