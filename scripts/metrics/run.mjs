#!/usr/bin/env node
import {
  buildChangeReport,
  formatHistoryText,
  formatReportText,
} from "./report.mjs";

function printUsage() {
  console.error(`Uso:
  node scripts/metrics/run.mjs <change-slug> [--csv <arquivo.csv>] [--all-rows]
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
let allRows = false;
for (let i = 1; i < args.length; i++) {
  if (args[i] === "--csv" && args[i + 1]) {
    csvPath = args[i + 1];
    i++;
  } else if (args[i] === "--all-rows") {
    allRows = true;
  }
}

const summary = buildChangeReport(changeSlug, { csvPath, allRows });
console.log(formatReportText(summary));