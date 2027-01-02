import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { consolidateChangeMetrics } from "./lib/consolidate.mjs";
import { REPO_ROOT } from "./lib/paths.mjs";
import { attributeUsage } from "./lib/usage-attribution.mjs";
import {
  assertRepoMetricsUnchanged,
  snapshotRepoMetrics,
  withTempMetrics,
  writeTurnFile,
} from "./test-helpers.mjs";

test("cenário numérico: 30min, 2 tarefas, US$0,60", async () => {
  const before = snapshotRepoMetrics();
  await withTempMetrics((dir) => {
    const change = "demo-change";
    const t0 = Date.parse("2026-06-01T12:00:00.000Z");
    writeTurnFile(dir, "conv-1", "gen-1", [
      {
        v: 1,
        at: new Date(t0).toISOString(),
        kind: "turn_start",
        change,
        tasksAtStart: { doneIds: ["1.1"], total: 3, done: 1 },
      },
      {
        v: 1,
        at: new Date(t0 + 30 * 60 * 1000).toISOString(),
        kind: "turn_end",
        change,
        status: "completed",
        tasksAtEnd: { doneIds: ["1.1", "1.2", "1.3"], total: 3, done: 3 },
      },
    ]);

    const c = consolidateChangeMetrics(change);
    assert.equal(c.collection.executionMs, 30 * 60 * 1000);
    assert.equal(c.collection.newTasksDone, 2);

    const rows = [
      {
        dateMs: t0 + 5 * 60 * 1000,
        model: "composer-2.5",
        totalTokens: 1000,
        costUsd: 0.3,
        inputCacheWrite: 0,
        inputNoCacheWrite: 100,
        cacheRead: 800,
        outputTokens: 100,
      },
      {
        dateMs: t0 + 20 * 60 * 1000,
        model: "composer-2.5",
        totalTokens: 2000,
        costUsd: 0.3,
        inputCacheWrite: 50,
        inputNoCacheWrite: 150,
        cacheRead: 1600,
        outputTokens: 200,
      },
    ];
    const usage = attributeUsage(
      rows,
      c.collection.closedIntervals,
      ["composer-2.5"]
    );
    assert.equal(usage.costUsd, 0.6);
    assert.equal(usage.matchedRows, 2);
    assert.equal(usage.inputCacheWrite, 50);
    assert.equal(usage.inputNoCacheWrite, 250);
    assert.equal(usage.cacheRead, 2400);
    assert.equal(usage.outputTokens, 300);
    assert.equal(usage.cacheReadShare, 2400 / 3000);
    assert.equal(usage.byModel["composer-2.5"].cacheRead, 2400);
  });
  assertRepoMetricsUnchanged(before);
});

test("collector não grava prompt em arquivo (privacidade)", async () => {
  await withTempMetrics((dir) => {
    const payload = {
      hook_event_name: "beforeSubmitPrompt",
      conversation_id: "c1",
      generation_id: "g1",
      prompt: "[metrics:demo-change] segredo",
      model: "composer-2.5",
    };
    const r = spawnSync(process.execPath, [".metrics/scripts/collector.mjs"], {
      input: JSON.stringify(payload),
      cwd: REPO_ROOT,
      encoding: "utf8",
      env: { ...process.env, METRICS_DIR: dir },
    });
    assert.equal(r.status, 0, r.stderr);
    const raw = fs.readFileSync(
      path.join(dir, "turns", "c1__g1.jsonl"),
      "utf8"
    );
    assert.ok(!raw.includes("segredo"));
  });
});

test("histórico não duplica change ao repetir relatório", async () => {
  await withTempMetrics(async (dir) => {
    process.env.METRICS_DIR = dir;
    const { buildChangeReport } = await import("./report.mjs");
    buildChangeReport("fixture-history");
    buildChangeReport("fixture-history");
    const history = JSON.parse(
      fs.readFileSync(path.join(dir, "history.json"), "utf8")
    );
    const matches = history.filter((h) => h.changeSlug === "fixture-history");
    assert.equal(matches.length, 1);
  });
});

test("relatório sem turnos preserva consumo já importado", async () => {
  await withTempMetrics(async (dir) => {
    process.env.METRICS_DIR = dir;
    const summariesDir = path.join(dir, "summaries");
    fs.mkdirSync(summariesDir, { recursive: true });
    fs.writeFileSync(
      path.join(summariesDir, "fixture-preserve.json"),
      JSON.stringify({
        changeSlug: "fixture-preserve",
        collection: {
          turnCount: 0,
          executionMs: 0,
          hasLocalTurnData: false,
          observedRange: null,
        },
        usage: {
          totalTokens: 12345,
          costUsd: 0,
          billedUsd: 0,
          listPriceUsd: 1.5,
          matchedRows: 2,
          quality: "csv-all-rows",
          note: "csv prévio",
        },
      }),
      "utf8"
    );
    const { buildChangeReport } = await import("./report.mjs");
    const summary = buildChangeReport("fixture-preserve");
    assert.equal(summary.usage.totalTokens, 12345);
    assert.equal(summary.usage.listPriceUsd, 1.5);
  });
});
