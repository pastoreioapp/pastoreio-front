import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { detectApplyTurn, extractUserQuery } from "./lib/apply-detect.mjs";
import { parseUtcDate } from "./lib/timezone.mjs";
import { parseCursorUsageCsv } from "./lib/usage-csv.mjs";
import { writeFixtureChange } from "./test-helpers.mjs";

function withFixtureChanges(fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pastoreio-changes-"));
  const prev = process.env.OPENSPEC_CHANGES_DIR;
  process.env.OPENSPEC_CHANGES_DIR = dir;
  writeFixtureChange(
    dir,
    "fixture-apply",
    "## 1. Bloco\n- [ ] 1.1 Fazer\n"
  );
  try {
    return fn(dir);
  } finally {
    if (prev === undefined) delete process.env.OPENSPEC_CHANGES_DIR;
    else process.env.OPENSPEC_CHANGES_DIR = prev;
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

test("detecta apply com nome citado e ignora palavra Execute", () => {
  withFixtureChanges(() => {
    const prompt = `<manually_attached_skills>
Skill Name: openspec-apply-change
openspec-apply-change add-auth
</manually_attached_skills>
<user_query>
/openspec-apply-change Execute a implementação "fixture-apply"
</user_query>`;
    const d = detectApplyTurn(prompt);
    assert.equal(d.isApply, true);
    assert.equal(d.change, "fixture-apply");
  });
});

test("reconhece /opsx:apply, /opsx-apply, /openspec-apply-change e [metrics:slug]", () => {
  withFixtureChanges(() => {
    assert.equal(detectApplyTurn("/opsx:apply fixture-apply").change, "fixture-apply");
    assert.equal(detectApplyTurn("/opsx-apply fixture-apply").change, "fixture-apply");
    assert.equal(
      detectApplyTurn("/openspec-apply-change fixture-apply").change,
      "fixture-apply"
    );
    const tagged = detectApplyTurn("[metrics:fixture-apply] continuar");
    assert.equal(tagged.isApply, true);
    assert.equal(tagged.change, "fixture-apply");
    assert.equal(tagged.reason, "metrics-tag");
  });
});

test("detecta encerramento e correção sem tratar como apply", () => {
  const end = detectApplyTurn("[metrics:end]");
  assert.equal(end.isEnd, true);
  assert.equal(end.isApply, false);
  const correction = detectApplyTurn("[metrics:fixture-apply:correcao] ajuste");
  assert.equal(correction.isCorrection, true);
  assert.equal(correction.change, "fixture-apply");
  assert.equal(correction.phase, "correcao");
});

test("extractUserQuery isola o pedido", () => {
  const q = extractUserQuery("aaa<user_query>oi</user_query>bbb");
  assert.equal(q, "oi");
});

test("CSV UTC com Z permanece 3h à frente do horário local", () => {
  const ms = parseUtcDate("2026-12-25T15:01:44.610Z");
  assert.equal(new Date(ms).toISOString(), "2026-12-25T15:01:44.610Z");
});

test("Cost Included não vira falha de parse", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "csv-"));
  const file = path.join(dir, "u.csv");
  fs.writeFileSync(
    file,
    `Date,Cloud Agent ID,Automation ID,Kind,Model,Max Mode,Input (w/ Cache Write),Input (w/o Cache Write),Cache Read,Output Tokens,Total Tokens,Cost
"2026-12-25T15:01:44.610Z","","","Included","composer-2.5","No","0","100","200","50","350","Included"
`,
    "utf8"
  );
  const { rows } = parseCursorUsageCsv(file);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].costIncluded, true);
  assert.equal(rows[0].costUsd, 0);
  assert.equal(rows[0].totalTokens, 350);
  assert.equal(rows[0].inputCacheWrite, 0);
  assert.equal(rows[0].inputNoCacheWrite, 100);
  assert.equal(rows[0].cacheRead, 200);
  assert.equal(rows[0].outputTokens, 50);
  fs.rmSync(dir, { recursive: true, force: true });
});
