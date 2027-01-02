import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {
  parseTasksMarkdown,
  readTasksForChange,
  resolveChangeRoot,
} from "./lib/tasks.mjs";
import { writeFixtureChange } from "./test-helpers.mjs";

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

test("resolveChangeRoot encontra change arquivado de fixture", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pastoreio-tasks-"));
  const prev = process.env.OPENSPEC_CHANGES_DIR;
  process.env.OPENSPEC_CHANGES_DIR = dir;
  try {
    writeFixtureChange(
      dir,
      "fixture-arquivo",
      "## 1. A\n- [x] 1.1 Feito\n- [x] 1.2 Feito\n",
      { archive: "2026-01-01-fixture-arquivo" }
    );
    const root = resolveChangeRoot("fixture-arquivo");
    assert.ok(root);
    assert.ok(root.includes("2026-01-01-fixture-arquivo"));
    const t = readTasksForChange("fixture-arquivo");
    assert.ok(t);
    assert.equal(t.total, 2);
    assert.equal(t.done, 2);
  } finally {
    if (prev === undefined) delete process.env.OPENSPEC_CHANGES_DIR;
    else process.env.OPENSPEC_CHANGES_DIR = prev;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
