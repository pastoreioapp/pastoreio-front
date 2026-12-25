import assert from "node:assert/strict";
import test from "node:test";
import { formatDuration, unionDurationMs } from "./lib/intervals.mjs";

test("união de intervalos exclui pausa entre turnos", () => {
  const t0 = Date.parse("2026-01-01T10:00:00.000Z");
  const ms10 = 10 * 60 * 1000;
  const ms20 = 20 * 60 * 1000;
  const gap = 60 * 60 * 1000;
  const total = unionDurationMs([
    { startMs: t0, endMs: t0 + ms10 },
    { startMs: t0 + ms10 + gap, endMs: t0 + ms10 + gap + ms20 },
  ]);
  assert.equal(total, ms10 + ms20);
});

test("formatDuration", () => {
  assert.equal(formatDuration(30 * 60 * 1000), "30min 0s");
  assert.equal(formatDuration(0), "N/D");
});