import fs from "node:fs";
import path from "node:path";
import { consolidateChangeMetrics } from "./lib/consolidate.mjs";
import { formatDuration } from "./lib/intervals.mjs";
import { getHistoryFile, getSummariesDir } from "./lib/paths.mjs";
import { formatLocalDateTime } from "./lib/timezone.mjs";
import {
  attributeUsage,
  csvActiveDurationMs,
  rangesEqual,
} from "./lib/usage-attribution.mjs";
import { parseCursorUsageCsv } from "./lib/usage-csv.mjs";

function formatUsd(n) {
  if (n == null) return "N/D";
  return `US$ ${n.toFixed(2).replace(".", ",")}`;
}

function formatTokens(n) {
  if (n == null) return "N/D";
  return n.toLocaleString("pt-BR");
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
    lines.push("Duração total (apply):      N/D (sem hooks neste período)");
    lines.push("Turnos apply:               0");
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
  if (summary.usage.allIncluded) {
    lines.push("Custo cobrado:              Incluído no plano (US$ 0,00 adicional)");
  } else {
    lines.push(`Custo cobrado:              ${formatUsd(summary.usage.billedUsd ?? summary.usage.costUsd)}`);
  }
  lines.push(
    `Valor de uso (tabela):      ${formatUsd(summary.usage.listPriceUsd)}`
  );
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
      summary.collection.executionMs || summary.usage.csvActiveMs || 0,
    costUsd: summary.usage.billedUsd ?? summary.usage.costUsd,
    listPriceUsd: summary.usage.listPriceUsd ?? null,
    tokens: summary.usage.totalTokens,
    compactions: summary.collection.compactions,
    subagentStarts: summary.collection.subagentStarts,
    usageQuality: summary.usage.quality,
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
 * @param {{ csvPath?: string; allRows?: boolean }} options
 */
export function buildChangeReport(changeSlug, options = {}) {
  const base = consolidateChangeMetrics(changeSlug);
  const prev = loadPreviousSummary(changeSlug);

  let usage = {
    totalTokens: null,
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

  const range = base.collection.observedRange;

  if (
    !options.csvPath &&
    prev?.usage &&
    rangesEqual(prev.collection?.observedRange, range) &&
    prev.usage.totalTokens != null
  ) {
    usage = { ...prev.usage, note: prev.usage.note + " (reutilizado)" };
  } else if (options.csvPath) {
    const { rows } = parseCursorUsageCsv(options.csvPath);
    const attributed = attributeUsage(rows, range, base.collection.models, {
      allRows: Boolean(options.allRows) || !range,
    });
    const usedRows =
      attributed.quality === "csv-all-rows"
        ? rows
        : rows.filter((r) => {
            if (!range) return true;
            const fromMs = Date.parse(range.from);
            const toMs = Date.parse(range.to);
            return r.dateMs >= fromMs && r.dateMs <= toMs;
          });
    const csvActiveMs = csvActiveDurationMs(usedRows);
    const csvWallMs =
      attributed.csvRange
        ? Date.parse(attributed.csvRange.to) - Date.parse(attributed.csvRange.from)
        : 0;
    usage = {
      ...attributed,
      csvActiveMs,
      csvWallMs,
      csvPath: options.csvPath,
      csvImportedAt: new Date().toISOString(),
    };
  } else if (
    options.csvPath === undefined &&
    prev?.usage &&
    range &&
    !rangesEqual(prev.collection?.observedRange, range)
  ) {
    usage.note =
      "Intervalo de turnos mudou; reimporte o CSV com --csv (consumo anterior desatualizado).";
  }

  const summary = {
    changeSlug,
    generatedAt: new Date().toISOString(),
    tasks: base.tasks,
    collection: {
      ...base.collection,
      hasLocalTurnData: base.hasLocalTurnData,
      observedRange: range,
    },
    usage,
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
    lines.push(
      `- ${h.changeSlug}: ${h.tasks} | ${formatDuration(h.executionMs)} | ${cost} | tokens ${formatTokens(h.tokens)} | uso ${h.usageQuality}`
    );
  }
  return lines.join("\n");
}