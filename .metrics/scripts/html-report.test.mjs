import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import test from "node:test";
import { chromium } from "@playwright/test";
import { writeHtmlReport } from "./html-report.mjs";
import { loadReportData } from "./lib/html-data.mjs";
import { getDistDir, REPO_ROOT } from "./lib/paths.mjs";
import {
  assertRepoMetricsUnchanged,
  snapshotRepoMetrics,
  withTempMetrics,
} from "./test-helpers.mjs";

function copyAggregates(targetDir) {
  fs.mkdirSync(path.join(targetDir, "summaries"), { recursive: true });
  fs.copyFileSync(
    path.join(REPO_ROOT, ".metrics", "history.json"),
    path.join(targetDir, "history.json")
  );
  for (const file of fs.readdirSync(path.join(REPO_ROOT, ".metrics", "summaries"))) {
    fs.copyFileSync(
      path.join(REPO_ROOT, ".metrics", "summaries", file),
      path.join(targetDir, "summaries", file)
    );
  }
}

test("HTML lê agregados, preserva as cinco entregas e não expõe dados brutos", async () => {
  const before = snapshotRepoMetrics();
  const legacy = path.join(REPO_ROOT, ".metrics", "relatorio-openspec.html");
  const legacyBefore = fs.existsSync(legacy)
    ? fs.readFileSync(legacy, "utf8")
    : null;

  const data = loadReportData();
  const historical = data.deliveries.filter((d) => d.historical);
  assert.equal(historical.length, 5);
  assert.equal(new Set(historical.map((d) => d.slug)).size, 5);
  assert.equal(data.totals.tasksDone, 119);
  assert.equal(data.totals.tasksPlanned, 120);
  for (const delivery of historical) {
    assert.equal(delivery.qualityAvailable, false);
    assert.equal(delivery.scenariosApproved, null);
  }

  const { outFile } = writeHtmlReport();
  assert.equal(path.resolve(outFile), path.resolve(getDistDir(), "relatorio-openspec.html"));
  const html = fs.readFileSync(outFile, "utf8");
  assert.ok(html.includes("Células"));
  assert.ok(html.includes("Membros"));
  assert.ok(!html.includes("C:\\\\Users"));
  assert.ok(!html.includes("conversation_id"));
  assert.ok(!html.includes("modulo-membros.csv"));
  if (legacyBefore != null) {
    assert.equal(fs.readFileSync(legacy, "utf8"), legacyBefore);
  }
  assertRepoMetricsUnchanged(before);
});

test("sexta entrega sintética aparece sem editar o template", async () => {
  await withTempMetrics(async (dir) => {
    copyAggregates(dir);
    const history = JSON.parse(fs.readFileSync(path.join(dir, "history.json"), "utf8"));
    history.push({
      changeSlug: "entrega-sintetica",
      generatedAt: "2027-01-02T12:00:00.000Z",
      tasks: "2/2",
      tokens: 1000,
      listPriceUsd: 0.5,
      costUsd: 0,
      productLinesChanged: 100,
      productFiles: 2,
      usageQuality: "estimate-range-model",
    });
    fs.writeFileSync(path.join(dir, "history.json"), JSON.stringify(history, null, 2));
    fs.writeFileSync(
      path.join(dir, "summaries", "entrega-sintetica.json"),
      JSON.stringify({
        changeSlug: "entrega-sintetica",
        generatedAt: "2027-01-02T12:00:00.000Z",
        tasks: { total: 2, done: 2, pending: 0, progressLabel: "2/2" },
        usage: {
          totalTokens: 1000,
          billedUsd: 0,
          listPriceUsd: 0.5,
          listPriceComplete: true,
          quality: "estimate-range-model",
        },
        codebase: { product: { filesChanged: 2, linesChanged: 100 } },
      }),
      "utf8"
    );
    const data = loadReportData();
    assert.equal(data.deliveries.length, 6);
    assert.ok(data.deliveries.some((d) => d.slug === "entrega-sintetica"));
    const { outFile } = writeHtmlReport();
    const html = fs.readFileSync(outFile, "utf8");
    assert.ok(html.includes("entrega-sintetica"));
  });
});

test("Playwright confere o HTML em desktop e largura móvel", async () => {
  const { outFile } = writeHtmlReport();
  const browser = await chromium.launch();
  try {
    for (const viewport of [
      { width: 1280, height: 800 },
      { width: 390, height: 844 },
    ]) {
      const page = await browser.newPage({ viewport });
      await page.goto(pathToFileURL(outFile).href);
      await page.waitForSelector("#quality-table table");
      const title = await page.locator("#quality-title").innerText();
      assert.match(title, /119/);
      assert.match(title, /120/);
      const names = await page.locator("#quality-table tbody th").allInnerTexts();
      for (const expected of ["Células", "Grupos", "Usuários", "Trajetória", "Membros"]) {
        assert.equal(names.filter((name) => name === expected).length, 1);
      }
      const approvedCells = await page.locator("#quality-table tbody tr td:nth-child(3)").allInnerTexts();
      assert.ok(approvedCells.slice(0, 5).every((cell) => cell.includes("N/D")));
      await page.selectOption("#filtro-porte", "grande");
      const filtered = await page.locator("#quality-table tbody th").allInnerTexts();
      assert.ok(filtered.length >= 1);
      await page.close();
    }
  } finally {
    await browser.close();
  }
});
