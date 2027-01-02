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
  writeFixtureChange,
  writeTurnFile,
} from "./test-helpers.mjs";

function runCollector(metricsDir, payload, extraEnv = {}) {
  return spawnSync(process.execPath, [".metrics/scripts/collector.mjs"], {
    input: JSON.stringify(payload),
    cwd: REPO_ROOT,
    encoding: "utf8",
    env: { ...process.env, METRICS_DIR: metricsDir, ...extraEnv },
  });
}

test("progresso por turno deduplica IDs e turno incompleto vira lacuna", async () => {
  const before = snapshotRepoMetrics();
  await withTempMetrics((dir) => {
    const change = "fixture-coleta";
    const t0 = Date.parse("2026-06-01T12:00:00.000Z");
    writeTurnFile(dir, "conv-a", "gen-1", [
      {
        v: 2,
        at: new Date(t0).toISOString(),
        kind: "turn_start",
        change,
        phase: "apply",
        tasksAtStart: { doneIds: ["1.1"], total: 3, done: 1 },
      },
      {
        v: 2,
        at: new Date(t0 + 10 * 60 * 1000).toISOString(),
        kind: "turn_end",
        change,
        phase: "apply",
        tasksAtEnd: { doneIds: ["1.1", "1.2"], total: 3, done: 2 },
      },
    ]);
    writeTurnFile(dir, "conv-a", "gen-2", [
      {
        v: 2,
        at: new Date(t0 + 40 * 60 * 1000).toISOString(),
        kind: "turn_start",
        change,
        phase: "apply",
        tasksAtStart: { doneIds: ["1.1", "1.2"], total: 3, done: 2 },
      },
      {
        v: 2,
        at: new Date(t0 + 50 * 60 * 1000).toISOString(),
        kind: "turn_end",
        change,
        phase: "apply",
        tasksAtEnd: { doneIds: ["1.1", "1.2", "1.3"], total: 3, done: 3 },
      },
    ]);
    writeTurnFile(dir, "conv-a", "gen-3", [
      {
        v: 2,
        at: new Date(t0 + 70 * 60 * 1000).toISOString(),
        kind: "turn_start",
        change,
        phase: "apply",
        tasksAtStart: { doneIds: ["1.1", "1.2", "1.3"], total: 3, done: 3 },
      },
    ]);

    const c = consolidateChangeMetrics(change);
    assert.equal(c.hasLocalTurnData, true);
    assert.equal(c.collection.executionMs, 20 * 60 * 1000);
    assert.deepEqual(c.collection.newTaskIds, ["1.2", "1.3"]);
    assert.equal(c.collection.newTasksDone, 2);
    assert.equal(c.collection.incompleteTurns, 1);
    assert.equal(c.collection.incompleteTurnGaps.length, 1);
    assert.equal(c.collection.closedIntervals.length, 2);
    assert.equal(c.collection.turnProgress[0].newTaskIds[0], "1.2");
    assert.equal(c.collection.turnProgress[1].newTaskIds[0], "1.3");
  });
  assertRepoMetricsUnchanged(before);
});

test("ausência de coleta fica N/D e não vira zero", async () => {
  await withTempMetrics(() => {
    const c = consolidateChangeMetrics("fixture-sem-coleta");
    assert.equal(c.hasLocalTurnData, false);
    assert.equal(c.collection.turnCount, null);
    assert.equal(c.collection.executionMs, null);
    assert.equal(c.collection.incompleteTurns, null);
  });
});

test("turnos simultâneos unem duração e marcam sobreposição", async () => {
  await withTempMetrics((dir) => {
    const change = "fixture-overlap";
    const t0 = Date.parse("2026-06-01T12:00:00.000Z");
    writeTurnFile(dir, "conv-1", "gen-1", [
      {
        at: new Date(t0).toISOString(),
        kind: "turn_start",
        change,
        phase: "apply",
        tasksAtStart: { doneIds: [], total: 1, done: 0 },
      },
      {
        at: new Date(t0 + 20 * 60 * 1000).toISOString(),
        kind: "turn_end",
        change,
        phase: "apply",
        tasksAtEnd: { doneIds: ["1.1"], total: 1, done: 1 },
      },
    ]);
    writeTurnFile(dir, "conv-2", "gen-1", [
      {
        at: new Date(t0 + 10 * 60 * 1000).toISOString(),
        kind: "turn_start",
        change,
        phase: "apply",
        tasksAtStart: { doneIds: [], total: 1, done: 0 },
      },
      {
        at: new Date(t0 + 30 * 60 * 1000).toISOString(),
        kind: "turn_end",
        change,
        phase: "apply",
        tasksAtEnd: { doneIds: ["1.1"], total: 1, done: 1 },
      },
    ]);
    const c = consolidateChangeMetrics(change);
    assert.equal(c.collection.executionMs, 30 * 60 * 1000);
    assert.equal(c.collection.overlappingTurns, true);
    assert.deepEqual(c.collection.newTaskIds, ["1.1"]);
  });
});

test("CSV filtra união de intervalos fechados e modelo divergente fica não atribuído", async () => {
  await withTempMetrics((dir) => {
    const change = "fixture-csv";
    const t0 = Date.parse("2026-06-01T12:00:00.000Z");
    writeTurnFile(dir, "conv-1", "gen-1", [
      {
        at: new Date(t0).toISOString(),
        kind: "turn_start",
        change,
        phase: "apply",
        model: "composer-2.5",
        tasksAtStart: { doneIds: [], total: 1, done: 0 },
      },
      {
        at: new Date(t0 + 10 * 60 * 1000).toISOString(),
        kind: "turn_end",
        change,
        phase: "apply",
        tasksAtEnd: { doneIds: ["1.1"], total: 1, done: 1 },
      },
    ]);
    writeTurnFile(dir, "conv-1", "gen-2", [
      {
        at: new Date(t0 + 40 * 60 * 1000).toISOString(),
        kind: "turn_start",
        change,
        phase: "apply",
        model: "composer-2.5",
        tasksAtStart: { doneIds: ["1.1"], total: 1, done: 1 },
      },
      {
        at: new Date(t0 + 50 * 60 * 1000).toISOString(),
        kind: "turn_end",
        change,
        phase: "apply",
        tasksAtEnd: { doneIds: ["1.1"], total: 1, done: 1 },
      },
    ]);
    const c = consolidateChangeMetrics(change);
    const rows = [
      {
        dateMs: t0 + 5 * 60 * 1000,
        model: "composer-2.5",
        totalTokens: 100,
        costUsd: 0.1,
        inputCacheWrite: 0,
        inputNoCacheWrite: 10,
        cacheRead: 80,
        outputTokens: 10,
      },
      {
        dateMs: t0 + 25 * 60 * 1000,
        model: "composer-2.5",
        totalTokens: 999,
        costUsd: 9,
        inputCacheWrite: 0,
        inputNoCacheWrite: 10,
        cacheRead: 80,
        outputTokens: 10,
      },
      {
        dateMs: t0 + 45 * 60 * 1000,
        model: "grok-4.7-high",
        totalTokens: 50,
        costUsd: 0.2,
        inputCacheWrite: 0,
        inputNoCacheWrite: 10,
        cacheRead: 30,
        outputTokens: 10,
      },
    ];
    const usage = attributeUsage(
      rows,
      c.collection.closedIntervals,
      c.collection.models,
      { overlappingTurns: c.collection.overlappingTurns }
    );
    assert.equal(usage.matchedRows, 1);
    assert.equal(usage.totalTokens, 100);
    assert.equal(usage.costUsd, 0.1);
    assert.equal(usage.unattributedRows, 2);
    assert.equal(usage.usedRows.length, 1);
    assert.equal(usage.quality, "estimate-range-model");

    const noMatch = attributeUsage(rows, c.collection.closedIntervals, [
      "claude-sonnet-5-6-high",
    ]);
    assert.equal(noMatch.quality, "unattributed");
    assert.equal(noMatch.totalTokens, null);
    assert.equal(noMatch.matchedRows, 0);

    const allRows = attributeUsage(rows, null, [], { allRows: true });
    assert.equal(allRows.quality, "csv-all-rows");
    assert.equal(allRows.matchedRows, 3);

    const withoutFlag = attributeUsage(rows, null, []);
    assert.equal(withoutFlag.quality, "unattributed");
    assert.equal(withoutFlag.totalTokens, null);
  });
});

test("collector encerra apply e registra correção em separado", async () => {
  await withTempMetrics((dir) => {
    const changes = path.join(dir, "changes");
    writeFixtureChange(
      changes,
      "fixture-apply",
      "## 1. Bloco\n- [x] 1.1 Feito\n"
    );
    const env = { OPENSPEC_CHANGES_DIR: changes };
    const start = runCollector(
      dir,
      {
        hook_event_name: "beforeSubmitPrompt",
        conversation_id: "c-end",
        generation_id: "g1",
        prompt: "/opsx:apply fixture-apply",
        model: "composer-2.5",
      },
      env
    );
    assert.equal(start.status, 0, start.stderr);
    const stop = runCollector(
      dir,
      {
        hook_event_name: "stop",
        conversation_id: "c-end",
        generation_id: "g1",
        status: "completed",
      },
      env
    );
    assert.equal(stop.status, 0, stop.stderr);

    const after = runCollector(
      dir,
      {
        hook_event_name: "beforeSubmitPrompt",
        conversation_id: "c-end",
        generation_id: "g2",
        prompt: "agora só uma dúvida geral",
        model: "composer-2.5",
      },
      env
    );
    assert.equal(after.status, 0, after.stderr);
    assert.equal(
      fs.existsSync(path.join(dir, "turns", "c-end__g2.jsonl")),
      false
    );

    const correction = runCollector(
      dir,
      {
        hook_event_name: "beforeSubmitPrompt",
        conversation_id: "c-end",
        generation_id: "g3",
        prompt: "[metrics:fixture-apply:correcao] corrigir cenário",
        model: "composer-2.5",
      },
      env
    );
    assert.equal(correction.status, 0, correction.stderr);
    const raw = fs.readFileSync(
      path.join(dir, "turns", "c-end__g3.jsonl"),
      "utf8"
    );
    assert.ok(raw.includes('"phase":"correcao"'));
    assert.ok(!raw.includes("corrigir cenário"));
  });
});
