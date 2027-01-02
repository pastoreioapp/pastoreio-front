import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {
  classifyPath,
  measureChangeSize,
  parseNumstat,
  resolveNumstatPath,
  summarizeRows,
} from "./lib/codebase-size.mjs";

function git(cwd, args) {
  const result = spawnSync("git", args, { cwd, encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
  return result.stdout.trim();
}

test("parseNumstat lê rename e arquivo binário", () => {
  const rows = parseNumstat(
    ["10\t2\tsrc/a.ts", "-\t-\tpublic/logo.png", "1\t1\told.ts => src/b.ts"].join(
      "\n"
    )
  );
  assert.equal(rows.length, 3);
  assert.equal(rows[1].insertions, 0);
  assert.equal(rows[2].path, "src/b.ts");
  assert.equal(
    resolveNumstatPath("migrations/{old.sql => 01-old.sql}"),
    "migrations/01-old.sql"
  );
});

test("summarizeRows separa produto de openspec", () => {
  const summary = summarizeRows([
    { path: "src/app.ts", insertions: 10, deletions: 2 },
    { path: "migrations/001.sql", insertions: 4, deletions: 0 },
    { path: "openspec/changes/x/tasks.md", insertions: 20, deletions: 0 },
  ]);
  assert.equal(summary.product.filesChanged, 2);
  assert.equal(summary.product.linesChanged, 16);
  assert.equal(summary.total.filesChanged, 3);
  assert.equal(classifyPath("src/ui/x.ts"), "src");
});

test("measureChangeSize usa a branch feat/<slug> em repositório temporário", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pastoreio-size-"));
  const prev = process.env.METRICS_DIR;
  process.env.METRICS_DIR = path.join(dir, ".metrics");
  try {
    git(dir, ["init"]);
    git(dir, ["config", "user.email", "metrics@example.com"]);
    git(dir, ["config", "user.name", "Metrics"]);
    git(dir, ["checkout", "-b", "main"]);
    fs.mkdirSync(path.join(dir, "src"), { recursive: true });
    fs.writeFileSync(path.join(dir, "src", "base.ts"), "export const n = 1;\n");
    git(dir, ["add", "."]);
    git(dir, ["commit", "-m", "base"]);

    git(dir, ["checkout", "-b", "feat/demo-change"]);
    fs.writeFileSync(
      path.join(dir, "src", "feature.ts"),
      "export const feature = true;\nexport const n = 2;\n"
    );
    fs.mkdirSync(path.join(dir, "openspec"), { recursive: true });
    fs.writeFileSync(path.join(dir, "openspec", "tasks.md"), "- [x] 1.1\n");
    git(dir, ["add", "."]);
    git(dir, ["commit", "-m", "feature"]);
    git(dir, ["checkout", "main"]);

    const size = measureChangeSize("demo-change", {
      cwd: dir,
      tokens: 1600,
      listPriceUsd: 3.2,
    });
    assert.equal(size.quality, "change-branch");
    assert.equal(size.product.filesChanged, 1);
    assert.equal(size.product.insertions, 2);
    assert.equal(size.total.filesChanged, 2);
    assert.equal(size.tokensPer100ProductLines, 80000);
    assert.equal(size.listPriceUsdPer100ProductLines, 160);
  } finally {
    if (prev === undefined) delete process.env.METRICS_DIR;
    else process.env.METRICS_DIR = prev;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("sem branch de fixture o tamanho fica N/D", () => {
  const size = measureChangeSize("fixture-sem-branch-xyz");
  assert.equal(size.quality, "none");
  assert.equal(size.product.filesChanged, 0);
});
