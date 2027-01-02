import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import {
  attachUsageRatios,
  measureChangeSize,
} from "./lib/codebase-size.mjs";
import { consolidateChangeMetrics } from "./lib/consolidate.mjs";
import { currentHead } from "./lib/git.mjs";
import { formatDuration } from "./lib/intervals.mjs";
import { tariffMetadata } from "./lib/list-price.mjs";
import {
  costPerApprovedScenario,
  measureChangeQuality,
} from "./lib/quality.mjs";
import { getHistoryFile, getSummariesDir, REPO_ROOT } from "./lib/paths.mjs";
import { formatLocalDateTime } from "./lib/timezone.mjs";
import {
  attributeUsage,
  csvActiveDurationMs,
  rangesEqual,
} from "./lib/usage-attribution.mjs";
import { parseCursorUsageCsv } from "./lib/usage-csv.mjs";

export const HISTORICAL_CHANGE_SLUGS = [
  "gerenciamento-celulas-secretaria",
  "gerenciamento-grupos-secretaria",
  "gerenciamento-usuarios-secretaria",
  "gerenciamento-trajetoria-secretaria",
  "modulo-membros",
];

function csvFingerprint(csvPath) {
  return crypto
    .createHash("sha256")
    .update(fs.readFileSync(csvPath))
    .digest("hex");
}

function publicCsvRef(csvPath) {
  if (!csvPath) return null;
  return path.basename(csvPath);
}

function isDefaultMetricsDir() {
  return path.resolve(getSummariesDir()) ===
    path.resolve(REPO_ROOT, ".metrics", "summaries");
}

export function isFinanciallyComparable(usage) {
  return Boolean(
    usage &&
      usage.listPriceComplete &&
      usage.billedComplete !== false &&
      usage.listPriceUsd != null &&
      usage.totalTokens != null
  );
}

function formatUsd(n) {
  if (n == null) return "N/D";
  return `US$ ${n.toFixed(2).replace(".", ",")}`;
}

function formatTokens(n) {
  if (n == null) return "N/D";
  return n.toLocaleString("pt-BR");
}

function formatInt(n) {
  if (n == null) return "N/D";
  return Number(n).toLocaleString("pt-BR");
}

function formatSlice(slice) {
  if (!slice) return "N/D";
  return `${formatInt(slice.filesChanged)} arquivos | +${formatInt(slice.insertions)} / -${formatInt(slice.deletions)} | ${formatInt(slice.linesChanged)} linhas alteradas`;
}

function formatRatio(n, digits = 2) {
  if (n == null) return "N/D";
  return n.toLocaleString("pt-BR", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

function formatShare(n) {
  if (n == null) return "N/D";
  return `${(n * 100).toLocaleString("pt-BR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })}%`;
}

function formatTokenTypes(info) {
  if (
    info?.inputCacheWrite == null &&
    info?.inputNoCacheWrite == null &&
    info?.cacheRead == null &&
    info?.outputTokens == null
  ) {
    return null;
  }
  return `cache write ${formatTokens(info.inputCacheWrite)} | input ${formatTokens(info.inputNoCacheWrite)} | cache read ${formatTokens(info.cacheRead)} | output ${formatTokens(info.outputTokens)}`;
}

function formatRangeLocal(range) {
  if (!range) return "N/D";
  const from = Date.parse(range.from);
  const to = Date.parse(range.to);
  if (!Number.isFinite(from) || !Number.isFinite(to)) return "N/D";
  return `${formatLocalDateTime(from)} → ${formatLocalDateTime(to)} (horário local)`;
}

/**
 * @param {object} summary
 */
export function formatReportText(summary) {
  const lines = [];
  lines.push(`CHANGE: ${summary.changeSlug}`);
  lines.push("");

  lines.push("EXECUÇÃO");
  if (summary.collection.hasLocalTurnData) {
    lines.push(
      `Duração total (apply):      ${formatDuration(summary.collection.executionMs)}`
    );
    lines.push(
      `Turnos apply:               ${summary.collection.turnCount} (${summary.collection.incompleteTurns} sem fechamento)`
    );
    if (summary.collection.correctionMs) {
      lines.push(
        `Duração de correções:       ${formatDuration(summary.collection.correctionMs)}`
      );
    }
  } else if (summary.usage.csvRange) {
    lines.push(
      `Janela do CSV:              ${formatRangeLocal(summary.usage.csvRange)}`
    );
    lines.push(
      `Duração ativa (CSV):        ${formatDuration(summary.usage.csvActiveMs)}`
    );
    lines.push(
      `Duração de ponta a ponta:   ${formatDuration(summary.usage.csvWallMs)}`
    );
    lines.push("Turnos apply (hooks):       0 (coleta retroativa pelo CSV)");
  } else {
    lines.push("Duração total (apply):      N/D (sem coleta de hooks neste período)");
    lines.push("Turnos apply:               N/D");
  }

  if (summary.tasks) {
    lines.push(`Tarefas concluídas:         ${summary.tasks.progressLabel}`);
    const denom =
      summary.collection.newTasksDone > 0
        ? summary.collection.newTasksDone
        : summary.tasks.done;
    const durationForAvg = summary.collection.hasLocalTurnData
      ? summary.collection.executionMs
      : summary.usage.csvActiveMs;
    if (denom > 0 && durationForAvg > 0) {
      lines.push(
        `Tempo médio por tarefa:     ${formatDuration(durationForAvg / denom)}`
      );
    } else if (summary.collection.hasLocalTurnData) {
      lines.push("Tempo médio por tarefa:     N/D");
    }
  } else {
    lines.push("Tarefas concluídas:         N/D (change não encontrado)");
  }
  lines.push("");

  lines.push("CONSUMO");
  lines.push(`Eventos no CSV:             ${summary.usage.matchedRows || "N/D"}`);
  lines.push(`Tokens totais:              ${formatTokens(summary.usage.totalTokens)}`);
  lines.push(
    `Cache write:                ${formatTokens(summary.usage.inputCacheWrite)}`
  );
  lines.push(
    `Input (sem cache write):    ${formatTokens(summary.usage.inputNoCacheWrite)}`
  );
  lines.push(
    `Cache read:                 ${formatTokens(summary.usage.cacheRead)} (${formatShare(summary.usage.cacheReadShare)})`
  );
  lines.push(
    `Output:                     ${formatTokens(summary.usage.outputTokens)}`
  );
  if (summary.usage.billedUsd == null && summary.usage.matchedRows) {
    lines.push("Cobrança adicional:         N/D (valor inválido ou ausente)");
  } else if (summary.usage.allIncluded) {
    lines.push("Cobrança adicional:         US$ 0,00");
    lines.push("Uso incluído no plano:      sim");
  } else {
    lines.push(
      `Cobrança adicional:         ${formatUsd(summary.usage.billedUsd ?? summary.usage.costUsd)}`
    );
    lines.push(
      `Uso incluído no plano:      ${summary.usage.includedRows ? "parcial" : "não"}`
    );
  }
  lines.push(
    `Valor de tabela (base):     ${formatUsd(summary.usage.listPriceUsd)}`
  );
  lines.push(
    `Simulação contexto longo:   ${formatUsd(summary.usage.listPriceSimulationUsd)}`
  );
  if (summary.usage.tariff?.version) {
    lines.push(`Versão de tarifa:           ${summary.usage.tariff.version}`);
  }
  if (summary.usage.tokenCoverageTotal != null) {
    lines.push(
      `Cobertura de tokens:        ${(summary.usage.tokenCoverageTotal * 100).toFixed(1)}%`
    );
  }
  const denom =
    summary.collection.newTasksDone > 0
      ? summary.collection.newTasksDone
      : summary.tasks?.done ?? 0;
  if (summary.usage.listPriceUsd != null && denom > 0) {
    lines.push(
      `Valor de tabela por tarefa: ${formatUsd(summary.usage.listPriceUsd / denom)}`
    );
  } else {
    lines.push("Valor de tabela por tarefa: N/D");
  }
  if (summary.usage.quality !== "none") {
    lines.push(`Atribuição:                 ${summary.usage.quality}`);
  }
  if (summary.usage.byModel && Object.keys(summary.usage.byModel).length) {
    lines.push("");
    lines.push("POR MODELO");
    for (const [model, info] of Object.entries(summary.usage.byModel)) {
      lines.push(
        `- ${model}: ${info.rows} eventos | ${formatTokens(info.tokens)} tokens | tabela ${formatUsd(info.listPriceUsd)}`
      );
      const types = formatTokenTypes(info);
      if (types) lines.push(`    ${types}`);
    }
  }
  lines.push("");

  lines.push("ORQUESTRAÇÃO");
  if (summary.collection.hasLocalTurnData) {
    lines.push(`Subagents (inícios):        ${summary.collection.subagentStarts}`);
    lines.push(`Subagents (términos):       ${summary.collection.subagentStops}`);
    const impl =
      summary.collection.bySubagentType["openspec-implementer"]?.starts ?? 0;
    const ui =
      summary.collection.bySubagentType["openspec-ui-verifier"]?.starts ?? 0;
    const explore = summary.collection.bySubagentType.explore?.starts ?? 0;
    lines.push(`Implementadores:            ${impl}`);
    lines.push(`Verificadores de UI:        ${ui}`);
    lines.push(`Exploração:                 ${explore}`);
    const errors = Object.values(summary.collection.bySubagentType).reduce(
      (s, t) => s + (t.errors || 0),
      0
    );
    lines.push(`Execuções com falha:        ${errors}`);
  } else {
    lines.push(
      `Cloud agents no CSV:        ${summary.usage.cloudAgentCount ?? 0}`
    );
    lines.push("Subagents locais (hooks):   N/D");
  }
  lines.push("");

  lines.push("TAMANHO DA IMPLEMENTAÇÃO");
  const size = summary.codebase;
  if (!size || size.quality === "none") {
    lines.push("Intervalo Git:              N/D");
    if (size?.note) lines.push(`Nota de tamanho:            ${size.note}`);
  } else {
    lines.push(`Intervalo Git:              ${size.fromRef} → ${size.toRef}`);
    lines.push(`Atribuição de tamanho:      ${size.quality}`);
    lines.push(`Diff completo:              ${formatSlice(size.total)}`);
    lines.push(`Produto (src+migrations):   ${formatSlice(size.product)}`);
    lines.push(
      `Áreas:                      src ${formatInt(size.byArea.src.filesChanged)} | migrations ${formatInt(size.byArea.migrations.filesChanged)} | openspec ${formatInt(size.byArea.openspec.filesChanged)} | outros ${formatInt((size.byArea.other?.filesChanged ?? 0) + (size.byArea.metrics?.filesChanged ?? 0))}`
    );
    lines.push(
      `Tokens / 100 linhas produto: ${formatRatio(size.tokensPer100ProductLines, 0)}`
    );
    lines.push(
      `Tabela / 100 linhas produto: ${formatUsd(size.listPriceUsdPer100ProductLines)}`
    );
    if (size.includeWorktree) {
      lines.push("Working tree:               incluída no tamanho");
    }
  }
  lines.push("");

  lines.push("QUALIDADE");
  if (!summary.quality?.available) {
    lines.push("Cenários aprovados:         N/D");
    lines.push(
      `Nota de qualidade:          ${summary.quality?.reason ?? "Registro ausente"}`
    );
  } else {
    lines.push(
      `Cenários únicos:            ${summary.quality.planned} planejados | ${summary.quality.approved} aprovados | ${summary.quality.blocked} bloqueados | ${summary.quality.failed} reprovados | ${summary.quality.notExecuted} não executados`
    );
    lines.push(
      `Primeira tentativa:         ${summary.quality.firstAttemptApproved}`
    );
    lines.push(`Retrabalho:                 ${summary.quality.rework}`);
    lines.push(`Defeitos:                   ${summary.quality.defects}`);
    lines.push(
      `Janela de 7 dias:           ${
        summary.quality.provisional ? "provisória" : summary.quality.windowOpen === false ? "fechada" : "N/D"
      }`
    );
    const per = summary.costPerScenario;
    lines.push(
      `Custo / cenário aprovado:   ${
        per?.canDeclareSavings
          ? formatUsd(per.listPriceUsdPerApprovedScenario)
          : "N/D"
      }`
    );
    if (per?.savingsNote) lines.push(`Nota de custo:              ${per.savingsNote}`);
  }
  lines.push("");

  lines.push("CONTEXTO PRINCIPAL");
  lines.push(
    `Compactações:               ${
      summary.collection.hasLocalTurnData
        ? summary.collection.compactions
        : "N/D"
    }`
  );
  if (summary.usage.note) {
    lines.push("");
    lines.push(`Nota: ${summary.usage.note}`);
  }

  return lines.join("\n");
}

function loadPreviousSummary(changeSlug) {
  const p = path.join(getSummariesDir(), `${changeSlug}.json`);
  if (!fs.existsSync(p)) return null;
  try {
    return JSON.parse(fs.readFileSync(p, "utf8"));
  } catch {
    return null;
  }
}

function saveSummary(summary) {
  fs.mkdirSync(getSummariesDir(), { recursive: true });
  const p = path.join(getSummariesDir(), `${summary.changeSlug}.json`);
  fs.writeFileSync(p, JSON.stringify(summary, null, 2), "utf8");
}

function updateHistory(summary) {
  const historyFile = getHistoryFile();
  fs.mkdirSync(path.dirname(historyFile), { recursive: true });
  let history = [];
  if (fs.existsSync(historyFile)) {
    try {
      history = JSON.parse(fs.readFileSync(historyFile, "utf8"));
    } catch {
      history = [];
    }
  }
  const entry = {
    changeSlug: summary.changeSlug,
    generatedAt: summary.generatedAt,
    tasks: summary.tasks?.progressLabel ?? "N/D",
    executionMs:
      summary.collection.executionMs ?? summary.usage.csvActiveMs ?? null,
    hookExecutionMs: summary.collection.hasLocalTurnData
      ? summary.collection.executionMs
      : null,
    csvActiveMs: summary.usage.csvActiveMs ?? null,
    costUsd: summary.usage.billedUsd ?? summary.usage.costUsd ?? null,
    billedUsd: summary.usage.billedUsd ?? null,
    includedTokens: summary.usage.includedTokens ?? null,
    listPriceUsd: summary.usage.listPriceUsd ?? null,
    listPriceComplete: summary.usage.listPriceComplete ?? false,
    financiallyComparable: isFinanciallyComparable(summary.usage),
    tariffVersion: summary.usage.tariff?.version ?? summary.tariffVersion ?? null,
    tokenCoverageTotal: summary.usage.tokenCoverageTotal ?? null,
    tokenCoverageOutput: summary.usage.tokenCoverageOutput ?? null,
    attributionInterval: summary.collection.observedRange ?? summary.usage.csvRange ?? null,
    gitRevision: summary.gitRevision ?? null,
    tokens: summary.usage.totalTokens,
    inputCacheWrite: summary.usage.inputCacheWrite ?? null,
    inputNoCacheWrite: summary.usage.inputNoCacheWrite ?? null,
    cacheRead: summary.usage.cacheRead ?? null,
    outputTokens: summary.usage.outputTokens ?? null,
    cacheReadShare: summary.usage.cacheReadShare ?? null,
    compactions: summary.collection.compactions,
    subagentStarts: summary.collection.subagentStarts,
    usageQuality: summary.usage.quality,
    productFiles: summary.codebase?.product?.filesChanged ?? null,
    productInsertions: summary.codebase?.product?.insertions ?? null,
    productDeletions: summary.codebase?.product?.deletions ?? null,
    productLinesChanged: summary.codebase?.product?.linesChanged ?? null,
    totalFiles: summary.codebase?.total?.filesChanged ?? null,
    tokensPer100ProductLines: summary.codebase?.tokensPer100ProductLines ?? null,
    listPriceUsdPer100ProductLines:
      summary.codebase?.listPriceUsdPer100ProductLines ?? null,
    sizeQuality: summary.codebase?.quality ?? "none",
    qualityAvailable: summary.quality?.available ?? false,
    approvedScenarios: summary.quality?.approved ?? null,
    firstAttemptApproved: summary.quality?.firstAttemptApproved ?? null,
    rework: summary.quality?.rework ?? null,
    risk: summary.quality?.risk ?? null,
    costPerApprovedScenario:
      summary.costPerScenario?.listPriceUsdPerApprovedScenario ?? null,
    canDeclareSavings: summary.costPerScenario?.canDeclareSavings ?? false,
  };
  const idx = history.findIndex((h) => h.changeSlug === summary.changeSlug);
  if (idx >= 0) history[idx] = entry;
  else history.push(entry);
  history.sort((a, b) =>
    String(a.generatedAt).localeCompare(String(b.generatedAt))
  );
  fs.writeFileSync(historyFile, JSON.stringify(history, null, 2), "utf8");
}

/**
 * @param {string} changeSlug
 * @param {{ csvPath?: string; allRows?: boolean; from?: string; to?: string }} options
 */
export function buildChangeReport(changeSlug, options = {}) {
  const prev = loadPreviousSummary(changeSlug);
  if (
    HISTORICAL_CHANGE_SLUGS.includes(changeSlug) &&
    prev &&
    isDefaultMetricsDir() &&
    !options.refreshHistorical
  ) {
    return prev;
  }

  const base = consolidateChangeMetrics(changeSlug);

  let usage = {
    totalTokens: null,
    inputCacheWrite: null,
    inputNoCacheWrite: null,
    cacheRead: null,
    outputTokens: null,
    cacheReadShare: null,
    costUsd: null,
    billedUsd: null,
    listPriceUsd: null,
    matchedRows: 0,
    quality: "none",
    byModel: {},
    cloudAgentCount: 0,
    csvRange: null,
    csvActiveMs: 0,
    csvWallMs: 0,
    allIncluded: false,
    note: base.collection.hasLocalTurnData
      ? "Importe o CSV com --csv para estimar custo."
      : "Sem dados locais de turno; o CSV ainda pode ser atribuído a este change.",
    csvPath: null,
    csvImportedAt: null,
  };

  let collection = {
    ...base.collection,
    hasLocalTurnData: base.hasLocalTurnData,
    observedRange: base.collection.observedRange,
  };
  if (
    !base.hasLocalTurnData &&
    prev?.collection &&
    (prev.collection.hasLocalTurnData || prev.collection.turnCount > 0)
  ) {
    collection = { ...prev.collection };
  }

  const range = collection.observedRange;
  const closedIntervals = collection.closedIntervals ?? [];

  if (
    !options.csvPath &&
    prev?.usage &&
    prev.usage.totalTokens != null &&
    (rangesEqual(prev.collection?.observedRange, range) ||
      !base.hasLocalTurnData)
  ) {
    usage = { ...prev.usage, note: prev.usage.note + " (reutilizado)" };
  } else if (options.csvPath) {
    const fingerprint = csvFingerprint(options.csvPath);
    if (
      prev?.usage &&
      prev.usage.csvFingerprint === fingerprint &&
      prev.usage.totalTokens != null
    ) {
      usage = {
        ...prev.usage,
        note: `${prev.usage.note} (reimportação idêntica preservada)`,
      };
    } else {
      const { rows } = parseCursorUsageCsv(options.csvPath);
      const attributed = attributeUsage(
        rows,
        closedIntervals.length > 0 ? closedIntervals : range,
        collection.models ?? base.collection.models ?? [],
        {
          allRows: Boolean(options.allRows),
          overlappingTurns: Boolean(collection.overlappingTurns),
        }
      );
      if (
        attributed.totalTokens == null &&
        prev?.usage &&
        prev.usage.totalTokens != null
      ) {
        usage = {
          ...prev.usage,
          note: `${prev.usage.note} (coleta vazia ignorada; resultado anterior preservado)`,
        };
      } else {
        const usedRows = attributed.usedRows ?? [];
        const csvActiveMs = csvActiveDurationMs(usedRows);
        const csvWallMs = attributed.csvRange
          ? Date.parse(attributed.csvRange.to) -
            Date.parse(attributed.csvRange.from)
          : 0;
        usage = {
          ...attributed,
          csvActiveMs,
          csvWallMs,
          csvPath: publicCsvRef(options.csvPath),
          csvFingerprint: fingerprint,
          csvImportedAt: new Date().toISOString(),
          tariff: attributed.tariff ?? tariffMetadata(),
        };
        delete usage.usedRows;
      }
    }
  } else if (
    options.csvPath === undefined &&
    prev?.usage &&
    range &&
    !rangesEqual(prev.collection?.observedRange, range)
  ) {
    usage.note =
      "Intervalo de turnos mudou; reimporte o CSV com --csv (consumo anterior desatualizado).";
  }

  const codebase = attachUsageRatios(
    measureChangeSize(changeSlug, {
      from: options.from,
      to: options.to,
      tokens: usage.totalTokens,
      listPriceUsd: usage.listPriceUsd,
    }),
    usage
  );

  if (
    prev?.usage &&
    prev.usage.totalTokens != null &&
    usage.totalTokens == null
  ) {
    usage = {
      ...prev.usage,
      note: `${prev.usage.note} (resultado válido preservado)`,
    };
  }

  const quality = measureChangeQuality(changeSlug, {
    collection: { ...collection, hasLocalTurnData: collection.hasLocalTurnData },
  });
  const costPerScenario = costPerApprovedScenario(
    quality,
    usage,
    { ...collection, hasLocalTurnData: collection.hasLocalTurnData ?? base.hasLocalTurnData },
    codebase
  );

  const summary = {
    changeSlug,
    generatedAt: new Date().toISOString(),
    tasks: base.tasks ?? prev?.tasks ?? null,
    collection,
    usage,
    codebase,
    quality,
    costPerScenario,
    gitRevision: currentHead(),
    tariffVersion: usage.tariff?.version ?? tariffMetadata().version,
  };

  saveSummary(summary);
  updateHistory(summary);
  return summary;
}

export function formatHistoryText() {
  const historyFile = getHistoryFile();
  if (!fs.existsSync(historyFile)) {
    return "Nenhum histórico ainda. Rode npm run metrics -- <change>.";
  }
  const history = JSON.parse(fs.readFileSync(historyFile, "utf8"));
  const lines = ["HISTÓRICO DE CHANGES", ""];
  for (const h of history) {
    const cost =
      h.listPriceUsd != null
        ? `tabela ${formatUsd(h.listPriceUsd)}`
        : formatUsd(h.costUsd);
    const size =
      h.productLinesChanged != null
        ? `produto ${formatInt(h.productFiles)} arq / ${formatInt(h.productLinesChanged)} linhas`
        : "produto N/D";
    const density =
      h.tokensPer100ProductLines != null
        ? ` | ${formatRatio(h.tokensPer100ProductLines, 0)} tokens/100 linhas`
        : "";
    const cache =
      h.cacheReadShare != null ? ` | cache read ${formatShare(h.cacheReadShare)}` : "";
    const comparable =
      h.financiallyComparable === false ? " | comparação financeira incompleta" : "";
    lines.push(
      `- ${h.changeSlug}: ${h.tasks} | ${formatDuration(h.executionMs)} | ${cost} | tokens ${formatTokens(h.tokens)}${cache} | ${size}${density} | uso ${h.usageQuality}${comparable}`
    );
  }
  return lines.join("\n");
}