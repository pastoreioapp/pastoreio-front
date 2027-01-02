#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { embedJson, loadReportData } from "./lib/html-data.mjs";
import { getDistDir, getMetricsDir } from "./lib/paths.mjs";

const TEMPLATE = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "templates",
  "relatorio-openspec.html"
);

export function renderHtmlReport(data = loadReportData()) {
  const template = fs.readFileSync(TEMPLATE, "utf8");
  return template
    .replace("{{REPORT_JSON}}", embedJson(data))
    .replace("{{GENERATED_AT}}", data.generatedAt);
}

export function writeHtmlReport(options = {}) {
  const data = loadReportData();
  const html = renderHtmlReport(data);
  const distDir = options.outDir ?? getDistDir();
  fs.mkdirSync(distDir, { recursive: true });
  const outFile = path.join(distDir, "relatorio-openspec.html");
  const localLegacy = path.join(getMetricsDir(), "relatorio-openspec.html");
  if (path.resolve(outFile) === path.resolve(localLegacy)) {
    throw new Error(
      "A saída versionável/local antiga não deve ser sobrescrita. Use .metrics/dist/."
    );
  }
  fs.writeFileSync(outFile, html, "utf8");
  return { outFile, data };
}

const executedDirectly =
  process.argv[1] &&
  path.normalize(fileURLToPath(import.meta.url)) ===
    path.normalize(process.argv[1]);

if (executedDirectly) {
  const result = writeHtmlReport();
  console.log(`HTML gerado em ${result.outFile}`);
  console.log(
    `${result.data.totals.deliveries} entrega(s); tasks ${result.data.totals.tasksDone}/${result.data.totals.tasksPlanned}`
  );
}
