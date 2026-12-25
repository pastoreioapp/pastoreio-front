import fs from "node:fs";
import { parseUtcDate } from "./timezone.mjs";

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
  const raw = String(costStr ?? "").trim();
  if (!raw) return { billedUsd: 0, included: false, raw };
  if (/^included$/i.test(raw)) {
    return { billedUsd: 0, included: true, raw };
  }
  const cleaned = raw.replace(/[^0-9.,-]/g, "").replace(",", ".");
  const n = Number.parseFloat(cleaned);
  return {
    billedUsd: Number.isFinite(n) ? n : 0,
    included: false,
    raw,
  };
}

function parseTokens(tokStr) {
  if (!tokStr) return 0;
  const cleaned = String(tokStr).replace(/[^0-9]/g, "");
  const n = Number.parseInt(cleaned, 10);
  return Number.isFinite(n) ? n : 0;
}

export function parseUsageDate(dateStr) {
  return parseUtcDate(dateStr);
}

function col(headerFields, name, fallback = -1) {
  const idx = headerFields.indexOf(name);
  return idx >= 0 ? idx : fallback;
}

/**
 * @param {string} filePath
 */
export function parseCursorUsageCsv(filePath) {
  let text = fs.readFileSync(filePath, "utf8");
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) {
    throw new Error("CSV vazio ou sem dados.");
  }

  const headerFields = parseCsvLine(lines[0]).map((h) => h.trim());
  const dateIdx = col(headerFields, "Date", 0);
  const modelIdx = col(headerFields, "Model");
  const totalIdx = col(headerFields, "Total Tokens");
  const costIdx = col(headerFields, "Cost");
  const kindIdx = col(headerFields, "Kind");
  const cloudIdx = col(headerFields, "Cloud Agent ID");
  const inputCwIdx = col(headerFields, "Input (w/ Cache Write)");
  const inputNoCwIdx = col(headerFields, "Input (w/o Cache Write)");
  const cacheReadIdx = col(headerFields, "Cache Read");
  const outputIdx = col(headerFields, "Output Tokens");

  if (dateIdx < 0 || modelIdx < 0 || totalIdx < 0 || costIdx < 0) {
    throw new Error(
      "Cabeçalhos obrigatórios ausentes. Esperado Date, Model, Total Tokens, Cost."
    );
  }

  const hasKind = headerFields.includes("Kind");
  const format = hasKind && headerFields.length >= 11 ? "v3" : hasKind ? "v2" : "v1";

  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]);
    const dateMs = parseUsageDate(cols[dateIdx]?.trim());
    if (dateMs == null) continue;
    const cost = parseCost(cols[costIdx]);
    rows.push({
      dateMs,
      model: (cols[modelIdx] ?? "").trim(),
      kind: kindIdx >= 0 ? (cols[kindIdx] ?? "").trim() : "",
      cloudAgentId: cloudIdx >= 0 ? (cols[cloudIdx] ?? "").trim() : "",
      inputCacheWrite: inputCwIdx >= 0 ? parseTokens(cols[inputCwIdx]) : 0,
      inputNoCacheWrite: inputNoCwIdx >= 0 ? parseTokens(cols[inputNoCwIdx]) : 0,
      cacheRead: cacheReadIdx >= 0 ? parseTokens(cols[cacheReadIdx]) : 0,
      outputTokens: outputIdx >= 0 ? parseTokens(cols[outputIdx]) : 0,
      totalTokens: parseTokens(cols[totalIdx]),
      costUsd: cost.billedUsd,
      costIncluded: cost.included,
    });
  }

  return { rows, format, headers: headerFields };
}