import fs from "node:fs";
import path from "node:path";
import { consolidateChangeMetrics } from "./lib/consolidate.mjs";
import { formatDuration } from "./lib/intervals.mjs";
import { getHistoryFile, getSummariesDir } from "./lib/paths.mjs";
import { attributeUsage, rangesEqual } from "./lib/usage-attribution.mjs";
import { parseCursorUsageCsv } from "./lib/usage-csv.mjs";

function formatUsd(n) {
  if (n == null) return "N/D";
  return `US$ ${n.toFixed(2).replace(".", ",")}`;
}

function formatTokens(n) {
  if (n == null) return "N/D";
  return n.toLocaleString("pt-BR");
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
  } else {
    lines.push("Duração total (apply):      N/D (sem hooks neste período)");
    lines.push("Turnos apply:               0");
  }

  if (summary.tasks) {
    lines.push(
      `Tarefas concluídas:         ${summary.tasks.progressLabel}`
    );
    if (summary.collection.newTasksDone > 0) {
      const avgMs =
        summary.collection.executionMs / summary.collection.newTasksDone;
      lines.push(
        `Tarefas novas no período:   ${summary.collection.newTasksDone}`
      );
      lines.push(`Tempo médio por tarefa:     ${formatDuration(avgMs)}`);
    } else if (summary.collection.hasLocalTurnData) {
      lines.push("Tempo médio por tarefa:     N/D");
    }
  } else {
    lines.push("Tarefas concluídas:         N/D (change não encontrado)");
  }
  lines.push("");

  lines.push("CONSUMO");
  lines.push(`Tokens totais:              ${formatTokens(summary.usage.totalTokens)}`);
  lines.push(`Custo total:                ${formatUsd(summary.usage.costUsd)}`);
  if (
    summary.usage.costUsd != null &&
    summary.collection.newTasksDone > 0
  ) {
    lines.push(
      `Custo por tarefa nova:      ${formatUsd(
        summary.usage.costUsd / summary.collection.newTasksDone
      )}`
    );
  } else {
    lines.push("Custo por tarefa nova:      N/D");
  }
  if (summary.usage.quality !== "none") {
    lines.push(`Atribuição:                 ${summary.usage.quality} (estimativa)`);
  }
  lines.push("");

  lines.push("ORQUESTRAÇÃO");
  lines.push(
    `Subagents (inícios):        ${summary.collection.subagentStarts}`
  );
  lines.push(
    `Subagents (términos):       ${summary.collection.subagentStops}`
  );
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
  lines.push("");

  lines.push("CONTEXTO PRINCIPAL");
  lines.push(`Compactações:               ${summary.collection.compactions}`);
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
  /** @type {object[]} */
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
    executionMs: summary.collection.executionMs,
    costUsd: summary.usage.costUsd,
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
 * @param {{ csvPath?: string }} options
 */
export function buildChangeReport(changeSlug, options = {}) {
  const base = consolidateChangeMetrics(changeSlug);
  const prev = loadPreviousSummary(changeSlug);

  let usage = {
    totalTokens: null,
    costUsd: null,
    matchedRows: 0,
    quality: "none",
    note: base.collection.hasLocalTurnData
      ? "Importe o CSV com --csv para estimar custo."
      : "Sem dados locais de turno; importe CSV apenas após um apply instrumentado.",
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
    const attributed = attributeUsage(
      rows,
      range,
      base.collection.models
    );
    usage = {
      ...attributed,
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
    lines.push(
      `- ${h.changeSlug}: ${h.tasks} | ${formatDuration(h.executionMs)} | ${formatUsd(h.costUsd)} | compactações ${h.compactions} | subagents ${h.subagentStarts} | uso ${h.usageQuality}`
    );
  }
  return lines.join("\n");
}