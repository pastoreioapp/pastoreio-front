import fs from "node:fs";
import path from "node:path";
import { getHistoryFile, getSummariesDir } from "./paths.mjs";
import {
  costPerApprovedScenario,
  measureChangeQuality,
} from "./quality.mjs";

const LABELS = {
  "gerenciamento-celulas-secretaria": "Células",
  "gerenciamento-grupos-secretaria": "Grupos",
  "gerenciamento-usuarios-secretaria": "Usuários",
  "gerenciamento-trajetoria-secretaria": "Trajetória",
  "modulo-membros": "Membros",
};

function readJson(file) {
  if (!fs.existsSync(file)) return null;
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return null;
  }
}

function parseTasks(label) {
  const m = String(label ?? "").match(/^(\d+)\/(\d+)$/);
  if (!m) return { done: null, planned: null };
  return { done: Number(m[1]), planned: Number(m[2]) };
}

function coverageOf(summary, history) {
  if (summary?.usage?.tokenCoverageTotal != null) {
    return summary.usage.tokenCoverageTotal;
  }
  if (summary?.usage?.listPriceComplete === true) return 1;
  if (summary?.usage?.listPriceComplete === false) {
    const models = summary.usage.byModel ?? {};
    const total = summary.usage.totalTokens;
    if (!total) return null;
    let priced = 0;
    for (const info of Object.values(models)) {
      if (info.listPriceUsd) priced += info.tokens || 0;
    }
    return priced / total;
  }
  if (history?.tokenCoverageTotal != null) return history.tokenCoverageTotal;
  return null;
}

function sizeBucket(lines) {
  if (lines == null) return "nd";
  if (lines < 2500) return "pequeno";
  if (lines < 4000) return "medio";
  return "grande";
}

/**
 * Lê agregados versionados. Não executa o coletor.
 */
export function loadReportData() {
  const history = readJson(getHistoryFile()) ?? [];
  const summariesDir = getSummariesDir();
  const summaries = new Map();
  if (fs.existsSync(summariesDir)) {
    for (const file of fs.readdirSync(summariesDir)) {
      if (!file.endsWith(".json")) continue;
      const summary = readJson(path.join(summariesDir, file));
      if (summary?.changeSlug) summaries.set(summary.changeSlug, summary);
    }
  }

  const seen = new Set();
  const deliveries = [];

  const ordered = [...history].sort((a, b) =>
    String(a.generatedAt).localeCompare(String(b.generatedAt))
  );

  for (const entry of ordered) {
    if (!entry?.changeSlug || seen.has(entry.changeSlug)) continue;
    seen.add(entry.changeSlug);
    deliveries.push(buildDelivery(entry, summaries.get(entry.changeSlug)));
  }

  for (const [slug, summary] of summaries) {
    if (seen.has(slug)) continue;
    seen.add(slug);
    deliveries.push(
      buildDelivery(
        {
          changeSlug: slug,
          generatedAt: summary.generatedAt,
          tasks: summary.tasks?.progressLabel,
          tokens: summary.usage?.totalTokens,
          listPriceUsd: summary.usage?.listPriceUsd,
          costUsd: summary.usage?.billedUsd ?? summary.usage?.costUsd,
          productLinesChanged: summary.codebase?.product?.linesChanged,
          productFiles: summary.codebase?.product?.filesChanged,
          productInsertions: summary.codebase?.product?.insertions,
          productDeletions: summary.codebase?.product?.deletions,
          cacheRead: summary.usage?.cacheRead,
          outputTokens: summary.usage?.outputTokens,
          inputCacheWrite: summary.usage?.inputCacheWrite,
          inputNoCacheWrite: summary.usage?.inputNoCacheWrite,
          csvActiveMs: summary.usage?.csvActiveMs,
          hookExecutionMs: summary.collection?.hasLocalTurnData
            ? summary.collection.executionMs
            : null,
          usageQuality: summary.usage?.quality,
        },
        summary
      )
    );
  }

  const tasksDone = deliveries.reduce((s, d) => s + (d.tasksDone ?? 0), 0);
  const tasksPlanned = deliveries.reduce((s, d) => s + (d.tasksPlanned ?? 0), 0);

  return {
    generatedAt: new Date().toISOString(),
    deliveries,
    totals: {
      deliveries: deliveries.length,
      tokens: deliveries.reduce((s, d) => s + (d.tokens ?? 0), 0),
      productLines: deliveries.reduce((s, d) => s + (d.productLines ?? 0), 0),
      billedUsd: deliveries.every((d) => d.billedUsd != null)
        ? deliveries.reduce((s, d) => s + d.billedUsd, 0)
        : null,
      listPriceUsd: deliveries.some((d) => d.listPriceUsd != null)
        ? deliveries.reduce((s, d) => s + (d.listPriceUsd ?? 0), 0)
        : null,
      tasksDone,
      tasksPlanned,
    },
  };
}

function buildDelivery(entry, summary) {
  const slug = entry.changeSlug;
  const tasks = parseTasks(entry.tasks ?? summary?.tasks?.progressLabel);
  const quality = measureChangeQuality(slug, {
    collection: summary?.collection,
  });
  const usage = summary?.usage ?? {
    billedUsd: entry.costUsd ?? null,
    listPriceUsd: entry.listPriceUsd ?? null,
    listPriceComplete: entry.listPriceComplete ?? false,
    totalTokens: entry.tokens ?? null,
    quality: entry.usageQuality ?? "none",
    csvActiveMs: entry.csvActiveMs ?? entry.executionMs ?? null,
  };
  const collection = summary?.collection ?? {
    hasLocalTurnData: entry.hookExecutionMs != null,
    executionMs: entry.hookExecutionMs ?? null,
    uiVerifierMs: null,
  };
  const codebase = summary?.codebase ?? {
    product: { linesChanged: entry.productLinesChanged ?? null },
    tokensPer100ProductLines: entry.tokensPer100ProductLines ?? null,
  };
  const cost = costPerApprovedScenario(quality, usage, collection, codebase);
  const coverage = coverageOf(summary, entry);
  const models = Object.entries(summary?.usage?.byModel ?? {}).map(
    ([name, info]) => ({
      name,
      tokens: info.tokens ?? null,
      outputTokens: info.outputTokens ?? null,
      listPriceUsd: info.listPriceUsd ?? null,
    })
  );

  return {
    slug,
    name: LABELS[slug] ?? slug,
    generatedAt: entry.generatedAt ?? summary?.generatedAt ?? null,
    tasksDone: tasks.done ?? summary?.tasks?.done ?? null,
    tasksPlanned: tasks.planned ?? summary?.tasks?.total ?? null,
    tokens: entry.tokens ?? summary?.usage?.totalTokens ?? null,
    cacheRead: entry.cacheRead ?? summary?.usage?.cacheRead ?? null,
    outputTokens: entry.outputTokens ?? summary?.usage?.outputTokens ?? null,
    inputCacheWrite:
      entry.inputCacheWrite ?? summary?.usage?.inputCacheWrite ?? null,
    inputNoCacheWrite:
      entry.inputNoCacheWrite ?? summary?.usage?.inputNoCacheWrite ?? null,
    billedUsd: usage.billedUsd ?? entry.costUsd ?? null,
    listPriceUsd: usage.listPriceUsd ?? entry.listPriceUsd ?? null,
    listPriceComplete: usage.listPriceComplete ?? false,
    financiallyComparable: Boolean(
      usage.listPriceComplete && usage.listPriceUsd != null
    ),
    coverage,
    productFiles: entry.productFiles ?? summary?.codebase?.product?.filesChanged ?? null,
    productInsertions:
      entry.productInsertions ?? summary?.codebase?.product?.insertions ?? null,
    productDeletions:
      entry.productDeletions ?? summary?.codebase?.product?.deletions ?? null,
    productLines:
      entry.productLinesChanged ??
      summary?.codebase?.product?.linesChanged ??
      null,
    size: sizeBucket(
      entry.productLinesChanged ?? summary?.codebase?.product?.linesChanged
    ),
    tokensPer100ProductLines:
      entry.tokensPer100ProductLines ??
      summary?.codebase?.tokensPer100ProductLines ??
      null,
    csvActiveMs: entry.csvActiveMs ?? summary?.usage?.csvActiveMs ?? null,
    hookExecutionMs:
      entry.hookExecutionMs ??
      (summary?.collection?.hasLocalTurnData
        ? summary.collection.executionMs
        : null),
    usageQuality: entry.usageQuality ?? summary?.usage?.quality ?? "none",
    risk: quality.available ? quality.risk : null,
    qualityAvailable: quality.available,
    scenariosApproved: quality.approved,
    scenariosPlanned: quality.planned,
    firstAttemptApproved: quality.firstAttemptApproved,
    rework: quality.rework,
    qualityNote: quality.available
      ? null
      : "Marcações de tasks não comprovam cenário aprovado.",
    costPerScenario: cost,
    models,
    historical: [
      "gerenciamento-celulas-secretaria",
      "gerenciamento-grupos-secretaria",
      "gerenciamento-usuarios-secretaria",
      "gerenciamento-trajetoria-secretaria",
      "modulo-membros",
    ].includes(slug),
  };
}

export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function embedJson(data) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
