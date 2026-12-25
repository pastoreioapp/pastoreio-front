import assert from "node:assert/strict";
import test from "node:test";
import { detectApplyTurn, extractUserQuery } from "./lib/apply-detect.mjs";
import { parseUtcDate } from "./lib/timezone.mjs";
import { parseCursorUsageCsv } from "./lib/usage-csv.mjs";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

test("detecta apply com nome citado e ignora palavra Execute", () => {
  const prompt = `<manually_attached_skills>
Skill Name: openspec-apply-change
openspec-apply-change add-auth
</manually_attached_skills>
<user_query>
/openspec-apply-change Execute a implementação "gerenciamento-grupos-secretaria"
</user_query>`;
  const d = detectApplyTurn(prompt);
  assert.equal(d.isApply, true);
  assert.equal(d.change, "gerenciamento-grupos-secretaria");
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
  assert.equal(rows[0].totalTokens, 350);
  fs.rmSync(dir, { recursive: true, force: true });
});