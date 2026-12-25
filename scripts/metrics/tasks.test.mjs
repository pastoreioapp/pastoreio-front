import assert from "node:assert/strict";
import test from "node:test";
import {
  parseTasksMarkdown,
  readTasksForChange,
  resolveChangeRoot,
} from "./lib/tasks.mjs";

test("parseTasksMarkdown ignora workflow follow-up", () => {
  const md = `## 1. A
- [x] 1.1 Primeira
- [ ] 1.2 Segunda
## Workflow follow-up
- item sem checkbox
`;
  const r = parseTasksMarkdown(md);
  assert.equal(r.total, 2);
  assert.equal(r.done, 1);
  assert.deepEqual(r.doneIds, ["1.1"]);
});

test("resolveChangeRoot encontra change arquivado", () => {
  const root = resolveChangeRoot("gerenciamento-celulas-secretaria");
  assert.ok(root);
  assert.ok(root.includes("2026-12-24-gerenciamento-celulas-secretaria"));
});

test("readTasksForChange Secretaria 40/40", () => {
  const t = readTasksForChange("gerenciamento-celulas-secretaria");
  assert.ok(t);
  assert.equal(t.total, 40);
  assert.equal(t.done, 40);
});