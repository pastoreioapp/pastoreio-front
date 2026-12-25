import fs from "node:fs";

/**
 * Parse uma linha CSV simples (aspas e vírgulas).
 * @param {string} line
 */
export function parseCsvLine(line) {
  /** @type {string[]} */
  const fields = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (c === "," && !inQuotes) {
      fields.push(cur);
      cur = "";
    } else {
      cur += c;
    }
  }
  fields.push(cur);
  return fields;
}

function parseCost(costStr) {
  if (!costStr) return 0;
  const cleaned = String(costStr).replace(/[^0-9.,-]/g, "").replace(",", ".");
  const n = Number.parseFloat(cleaned);
  return Number.isFinite(n) ? n : 0;
}

function parseTokens(tokStr) {
  if (!tokStr) return 0;
  const cleaned = String(tokStr).replace(/[^0-9]/g, "");
  const n = Number.parseInt(cleaned, 10);
  return Number.isFinite(n) ? n : 0;
}

/**
 * @param {string} dateStr
 * @returns {number | null}
 */
export function parseUsageDate(dateStr) {
  if (!dateStr) return null;
  const ms = Date.parse(dateStr);
  return Number.isFinite(ms) ? ms : null;
}

/**
 * @param {string} filePath
 * @returns {{ rows: import('./usage-attribution.mjs').UsageRow[]; format: string; headers: string[] }}
 */
export function parseCursorUsageCsv(filePath) {
  let text = fs.readFileSync(filePath, "utf8");
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) {
    throw new Error("CSV vazio ou sem dados.");
  }

  const headerFields = parseCsvLine(lines[0]).map((h) => h.trim());
  const hasKind = headerFields.includes("Kind");
  const columnCount = headerFields.length;

  let dateIdx;
  let modelIdx;
  let totalIdx;
  let costIdx;

  if (hasKind && columnCount >= 11) {
    dateIdx = headerFields.indexOf("Date");
    modelIdx = headerFields.indexOf("Model");
    totalIdx = headerFields.indexOf("Total Tokens");
    costIdx = headerFields.indexOf("Cost");
  } else if (hasKind) {
    dateIdx = 0;
    modelIdx = 2;
    totalIdx = headerFields.indexOf("Total Tokens");
    costIdx = headerFields.indexOf("Cost");
  } else {
    dateIdx = headerFields.indexOf("Date");
    modelIdx = headerFields.indexOf("Model");
    totalIdx = headerFields.indexOf("Total Tokens");
    costIdx = headerFields.indexOf("Cost");
    if (dateIdx < 0) {
      dateIdx = 0;
      modelIdx = 1;
    }
  }

  if (dateIdx < 0 || modelIdx < 0 || totalIdx < 0 || costIdx < 0) {
    throw new Error(
      "Cabeçalhos obrigatórios ausentes. Esperado Date, Model, Total Tokens, Cost."
    );
  }

  const format =
    hasKind && columnCount >= 11 ? "v3" : hasKind ? "v2" : "v1";

  /** @type {import('./usage-attribution.mjs').UsageRow[]} */
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]);
    const dateMs = parseUsageDate(cols[dateIdx]?.trim());
    if (dateMs == null) continue;
    rows.push({
      dateMs,
      model: (cols[modelIdx] ?? "").trim(),
      totalTokens: parseTokens(cols[totalIdx]),
      costUsd: parseCost(cols[costIdx]),
    });
  }

  return { rows, format, headers: headerFields };
}