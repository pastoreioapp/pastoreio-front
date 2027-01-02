import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {
  estimateRowListPriceUsd,
  resolveTariff,
  simulateRowLongContextUsd,
  TARIFA_VERSAO,
} from "./lib/list-price.mjs";
import { parseModelIdentity } from "./lib/model-normalize.mjs";
import { REPO_ROOT } from "./lib/paths.mjs";
import { parseCursorUsageCsv } from "./lib/usage-csv.mjs";
import { attributeUsage } from "./lib/usage-attribution.mjs";
import {
  HISTORICAL_SLUGS,
  snapshotRepoMetrics,
  assertRepoMetricsUnchanged,
  withTempMetrics,
  writeCsv,
} from "./test-helpers.mjs";

const composed = {
  inputCacheWrite: 0,
  inputNoCacheWrite: 1_000_000,
  cacheRead: 0,
  outputTokens: 0,
};

test("tarifa conhecida usa preço-base sem multiplicador de contexto longo", () => {
  const usd = estimateRowListPriceUsd({
    model: "composer-2.5",
    ...composed,
  });
  assert.equal(usd, 0.5);
  const identity = parseModelIdentity("composer-2.5");
  assert.equal(identity.fast, false);
  assert.equal(resolveTariff("composer-2.5").reason, "fast-desligado");
});

test("Fast desligado e Fast ligado usam tarifas distintas", () => {
  const standard = estimateRowListPriceUsd({
    model: "grok-4.7-high",
    ...composed,
  });
  const fast = estimateRowListPriceUsd({
    model: "grok-4.7-high-fast",
    ...composed,
  });
  assert.equal(standard, 2);
  assert.equal(fast, 4);
  assert.equal(parseModelIdentity("grok-4.7-high").effort, "high");
  assert.equal(parseModelIdentity("grok-4.7-high").fast, false);
  assert.equal(parseModelIdentity("grok-4.7-high-fast").fast, true);
});

test("modelo sem tarifa comprovada devolve null", () => {
  assert.equal(
    estimateRowListPriceUsd({
      model: "modelo-desconhecido",
      ...composed,
    }),
    null
  );
  assert.equal(resolveTariff("claude-opus-5-6-high-fast").rate, null);
});

test("simulação de contexto longo fica separada do valor-base", () => {
  const row = {
    model: "grok-4.7",
    inputCacheWrite: 0,
    inputNoCacheWrite: 300_000,
    cacheRead: 0,
    outputTokens: 0,
  };
  assert.equal(estimateRowListPriceUsd(row), 0.6);
  const simulation = simulateRowLongContextUsd(row);
  assert.equal(simulation.applied, true);
  assert.equal(simulation.usd, 1.2);
});

test("Cost Included separa cobrança adicional zero de uso incluído", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "csv-included-"));
  const file = path.join(dir, "included.csv");
  try {
    writeCsv(file, [
      `"2026-12-25T15:01:44.610Z","","","Included","composer-2.5","No","0","100","200","50","350","Included"`,
    ]);
    const { rows } = parseCursorUsageCsv(file);
    assert.equal(rows[0].costIncluded, true);
    assert.equal(rows[0].costUsd, 0);
    const usage = attributeUsage(rows, null, [], { allRows: true });
    assert.equal(usage.billedUsd, 0);
    assert.equal(usage.allIncluded, true);
    assert.equal(usage.includedTokens, 350);
    assert.ok(usage.listPriceUsd > 0);
    assert.equal(usage.tariff.version, TARIFA_VERSAO);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("CSV legado sem composição não vira custo nem tokens de tipo zero", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "csv-legacy-"));
  const file = path.join(dir, "legacy.csv");
  try {
    fs.writeFileSync(
      file,
      `Date,Model,Total Tokens,Cost
"2026-12-25T15:01:44.610Z","composer-2.5","350","Included"
`,
      "utf8"
    );
    const parsed = parseCursorUsageCsv(file);
    assert.equal(parsed.format, "v1");
    assert.equal(parsed.rows[0].inputCacheWrite, null);
    assert.equal(parsed.rows[0].outputTokens, null);
    const usage = attributeUsage(parsed.rows, null, [], { allRows: true });
    assert.equal(usage.compositionComplete, false);
    assert.equal(usage.inputCacheWrite, null);
    assert.equal(usage.listPriceUsd, null);
    assert.equal(usage.listPriceComplete, false);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("custo inválido não vira zero", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "csv-invalid-"));
  const file = path.join(dir, "invalid.csv");
  try {
    writeCsv(file, [
      `"2026-12-25T15:01:44.610Z","","","On-Demand","composer-2.5","No","0","100","200","50","350","n/a"`,
    ]);
    const { rows } = parseCursorUsageCsv(file);
    assert.equal(rows[0].costUnknown, true);
    assert.equal(rows[0].costUsd, null);
    const usage = attributeUsage(rows, null, [], { allRows: true });
    assert.equal(usage.billedUsd, null);
    assert.equal(usage.billedComplete, false);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("reimportação idêntica não duplica histórico e preserva consumo", async () => {
  await withTempMetrics(async (dir) => {
    const csv = path.join(dir, "usage.csv");
    writeCsv(csv, [
      `"2026-06-01T12:05:00.000Z","","","Included","composer-2.5","No","0","100","200","50","350","Included"`,
    ]);
    const { buildChangeReport } = await import("./report.mjs");
    const first = buildChangeReport("fixture-reimport", {
      csvPath: csv,
      allRows: true,
    });
    const second = buildChangeReport("fixture-reimport", {
      csvPath: csv,
      allRows: true,
    });
    assert.equal(first.usage.totalTokens, 350);
    assert.equal(second.usage.totalTokens, 350);
    assert.equal(second.usage.csvPath, "usage.csv");
    assert.ok(!String(second.usage.csvPath).includes("Users"));
    const history = JSON.parse(
      fs.readFileSync(path.join(dir, "history.json"), "utf8")
    );
    assert.equal(
      history.filter((h) => h.changeSlug === "fixture-reimport").length,
      1
    );
  });
});

test("os cinco registros históricos permanecem legíveis e intactos", () => {
  const before = snapshotRepoMetrics();
  const history = JSON.parse(
    fs.readFileSync(path.join(REPO_ROOT, ".metrics", "history.json"), "utf8")
  );
  assert.equal(history.length, 5);
  const tokens = {
    "gerenciamento-celulas-secretaria": 411692912,
    "gerenciamento-grupos-secretaria": 39527970,
    "gerenciamento-usuarios-secretaria": 46023743,
    "gerenciamento-trajetoria-secretaria": 9561712,
    "modulo-membros": 16486773,
  };
  for (const slug of HISTORICAL_SLUGS) {
    const summary = JSON.parse(
      fs.readFileSync(
        path.join(REPO_ROOT, ".metrics", "summaries", `${slug}.json`),
        "utf8"
      )
    );
    assert.equal(summary.changeSlug, slug);
    assert.equal(summary.usage.totalTokens, tokens[slug]);
    const entry = history.find((h) => h.changeSlug === slug);
    assert.ok(entry);
    assert.equal(entry.tokens, tokens[slug]);
  }
  const done = history.reduce((sum, h) => {
    const [d] = String(h.tasks).split("/").map(Number);
    return sum + d;
  }, 0);
  const planned = history.reduce((sum, h) => {
    const parts = String(h.tasks).split("/").map(Number);
    return sum + parts[1];
  }, 0);
  assert.equal(done, 119);
  assert.equal(planned, 120);
  assertRepoMetricsUnchanged(before);
});
