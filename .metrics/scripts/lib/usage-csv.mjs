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
  if (!raw) {
    return { billedUsd: null, included: false, unknown: true, raw };
  }
  if (/^included$/i.test(raw)) {
    return { billedUsd: 0, included: true, unknown: false, raw };
  }
  const cleaned = raw.replace(/[^0-9.,-]/g, "").replace(",", ".");
  if (!cleaned || cleaned === "-" || cleaned === "." || cleaned === ",") {
    return { billedUsd: null, included: false, unknown: true, raw };
  }
  const n = Number.parseFloat(cleaned);
  if (!Number.isFinite(n)) {
    return { billedUsd: null, included: false, unknown: true, raw };
  }
  return {
    billedUsd: n,
    included: false,
    unknown: false,
    raw,
  };
}

function parseTokens(tokStr, { missingAsNull = false } = {}) {
  if (tokStr == null || String(tokStr).trim() === "") {
    return missingAsNull ? null : 0;
  }
  const cleaned = String(tokStr).replace(/[^0-9]/g, "");
  if (!cleaned) return missingAsNull ? null : 0;
  const n = Number.parseInt(cleaned, 10);
  return Number.isFinite(n) ? n : missingAsNull ? null : 0;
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
  const hasComposition =
    inputCwIdx >= 0 && inputNoCwIdx >= 0 && cacheReadIdx >= 0 && outputIdx >= 0;
  const format = hasComposition ? "v3" : hasKind ? "v2" : "v1";

  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]);
    const dateMs = parseUsageDate(cols[dateIdx]?.trim());
    if (dateMs == null) continue;
    const cost = parseCost(cols[costIdx]);
    const totalTokens = parseTokens(cols[totalIdx], { missingAsNull: true });
    rows.push({
      dateMs,
      model: (cols[modelIdx] ?? "").trim(),
      kind: kindIdx >= 0 ? (cols[kindIdx] ?? "").trim() : "",
      cloudAgentId: cloudIdx >= 0 ? (cols[cloudIdx] ?? "").trim() : "",
      inputCacheWrite: hasComposition
        ? parseTokens(cols[inputCwIdx], { missingAsNull: true })
        : null,
      inputNoCacheWrite: hasComposition
        ? parseTokens(cols[inputNoCwIdx], { missingAsNull: true })
        : null,
      cacheRead: hasComposition
        ? parseTokens(cols[cacheReadIdx], { missingAsNull: true })
        : null,
      outputTokens: hasComposition
        ? parseTokens(cols[outputIdx], { missingAsNull: true })
        : null,
      totalTokens: totalTokens ?? 0,
      totalTokensUnknown: totalTokens == null,
      costUsd: cost.billedUsd,
      costIncluded: cost.included,
      costUnknown: cost.unknown,
      compositionComplete: hasComposition,
    });
  }

  return { rows, format, headers: headerFields, hasComposition };
}
