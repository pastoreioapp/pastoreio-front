import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { REPO_ROOT } from "./lib/paths.mjs";

export const HISTORICAL_SLUGS = [
  "gerenciamento-celulas-secretaria",
  "gerenciamento-grupos-secretaria",
  "gerenciamento-usuarios-secretaria",
  "gerenciamento-trajetoria-secretaria",
  "modulo-membros",
];

export function snapshotRepoMetrics() {
  const files = [
    path.join(REPO_ROOT, ".metrics", "history.json"),
    ...HISTORICAL_SLUGS.map((slug) =>
      path.join(REPO_ROOT, ".metrics", "summaries", `${slug}.json`)
    ),
  ];
  return files.map((file) => ({
    file,
    exists: fs.existsSync(file),
    content: fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null,
  }));
}

export function assertRepoMetricsUnchanged(before) {
  for (const item of before) {
    const exists = fs.existsSync(item.file);
    if (exists !== item.exists) {
      throw new Error(`Arquivo histórico alterado: ${item.file}`);
    }
    if (exists && fs.readFileSync(item.file, "utf8") !== item.content) {
      throw new Error(`Conteúdo histórico alterado: ${item.file}`);
    }
  }
}

export async function withTempMetrics(fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pastoreio-metrics-"));
  const prevMetrics = process.env.METRICS_DIR;
  const prevChanges = process.env.OPENSPEC_CHANGES_DIR;
  process.env.METRICS_DIR = dir;
  try {
    return await fn(dir);
  } finally {
    if (prevMetrics === undefined) delete process.env.METRICS_DIR;
    else process.env.METRICS_DIR = prevMetrics;
    if (prevChanges === undefined) delete process.env.OPENSPEC_CHANGES_DIR;
    else process.env.OPENSPEC_CHANGES_DIR = prevChanges;
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

export function writeFixtureChange(changesRoot, slug, tasksMd, extra = {}) {
  const dir = extra.archive
    ? path.join(changesRoot, "archive", extra.archive)
    : path.join(changesRoot, slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "tasks.md"), tasksMd, "utf8");
  if (extra.verificacao) {
    fs.writeFileSync(
      path.join(dir, "verificacao.json"),
      JSON.stringify(extra.verificacao, null, 2),
      "utf8"
    );
  }
  return dir;
}

export function writeTurnFile(metricsDir, conversationId, generationId, events) {
  const turnsDir = path.join(metricsDir, "turns");
  fs.mkdirSync(turnsDir, { recursive: true });
  const file = path.join(turnsDir, `${conversationId}__${generationId}.jsonl`);
  fs.writeFileSync(
    file,
    events.map((event) => JSON.stringify(event)).join("\n") + "\n",
    "utf8"
  );
  return file;
}

export function writeCsv(filePath, rows, header) {
  const head =
    header ??
    "Date,Cloud Agent ID,Automation ID,Kind,Model,Max Mode,Input (w/ Cache Write),Input (w/o Cache Write),Cache Read,Output Tokens,Total Tokens,Cost";
  const lines = [head, ...rows];
  fs.writeFileSync(filePath, lines.join("\n") + "\n", "utf8");
}
