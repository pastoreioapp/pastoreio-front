#!/usr/bin/env node
import {
  buildChangeReport,
  formatHistoryText,
  formatReportText,
} from "./report.mjs";

function printUsage() {
  console.error(`Uso:
  node scripts/metrics/run.mjs <change-slug> [--csv <arquivo.csv>]
  node scripts/metrics/run.mjs history`);
}

const args = process.argv.slice(2);
if (args.length === 0) {
  printUsage();
  process.exit(1);
}

if (args[0] === "history") {
  console.log(formatHistoryText());
  process.exit(0);
}

const changeSlug = args[0];
let csvPath;
for (let i = 1; i < args.length; i++) {
  if (args[i] === "--csv" && args[i + 1]) {
    csvPath = args[i + 1];
    i++;
  }
}

const summary = buildChangeReport(changeSlug, { csvPath });
console.log(formatReportText(summary));