import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {
  costPerApprovedScenario,
  measureChangeQuality,
  weightedRatio,
} from "./lib/quality.mjs";
import { writeFixtureChange } from "./test-helpers.mjs";

function withQualityFixture(registro, fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pastoreio-quality-"));
  const prev = process.env.OPENSPEC_CHANGES_DIR;
  process.env.OPENSPEC_CHANGES_DIR = dir;
  writeFixtureChange(
    dir,
    "fixture-quality",
    "## 1. Bloco\n- [x] 1.1 Feito\n- [x] 1.2 Feito\n",
    { verificacao: registro }
  );
  try {
    return fn();
  } finally {
    if (prev === undefined) delete process.env.OPENSPEC_CHANGES_DIR;
    else process.env.OPENSPEC_CHANGES_DIR = prev;
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

test("reexecução do mesmo cenário conta uma vez e marca retrabalho", () => {
  withQualityFixture(
    {
      change: "fixture-quality",
      aceiteEm: "2026-06-01T00:00:00.000Z",
      cenarios: [
        {
          id: "cenario.login",
          tasks: ["1.1"],
          risco: "critico",
          nivel: "e2e",
          estado: "reprovado",
          tentativa: 1,
          evidencia: "falhou",
        },
        {
          id: "cenario.login",
          tasks: ["1.1"],
          risco: "critico",
          nivel: "e2e",
          estado: "aprovado",
          tentativa: 2,
          evidencia: "passou",
        },
        {
          id: "cenario.lista",
          tasks: ["1.2"],
          risco: "convencional",
          nivel: "unitario",
          estado: "aprovado",
          tentativa: 1,
          evidencia: "passou",
        },
      ],
    },
    () => {
      const q = measureChangeQuality("fixture-quality", {
        now: Date.parse("2026-06-10T00:00:00.000Z"),
      });
      assert.equal(q.planned, 2);
      assert.equal(q.approved, 2);
      assert.equal(q.rework, 1);
      assert.equal(q.firstAttemptApproved, 1);
      assert.equal(q.risk, "critico");
    }
  );
});

test("correção dentro e fora da janela de sete dias", () => {
  withQualityFixture(
    {
      change: "fixture-quality",
      aceiteEm: "2026-06-01T00:00:00.000Z",
      cenarios: [
        {
          id: "cenario.ok",
          tasks: ["1.1"],
          risco: "convencional",
          nivel: "unitario",
          estado: "aprovado",
          tentativa: 1,
          evidencia: "ok",
        },
      ],
      correcoes: [
        {
          em: "2026-06-03T00:00:00.000Z",
          inicio: "2026-06-03T10:00:00.000Z",
          fim: "2026-06-03T10:30:00.000Z",
        },
        {
          em: "2026-06-03T00:10:00.000Z",
          inicio: "2026-06-03T10:15:00.000Z",
          fim: "2026-06-03T10:45:00.000Z",
        },
        {
          em: "2026-06-10T00:00:00.000Z",
          executionMs: 600000,
        },
      ],
    },
    () => {
      const q = measureChangeQuality("fixture-quality", {
        now: Date.parse("2026-06-04T00:00:00.000Z"),
      });
      assert.equal(q.correctionsInWindow, 2);
      assert.equal(q.correctionsOutsideWindow, 1);
      assert.equal(q.correctionMs, 45 * 60 * 1000);
      assert.equal(q.provisional, true);
    }
  );
});

test("zero aceites e dados parciais não declaram economia", () => {
  withQualityFixture(
    {
      change: "fixture-quality",
      aceiteEm: "2026-06-01T00:00:00.000Z",
      cenarios: [
        {
          id: "cenario.bloqueado",
          tasks: ["1.1"],
          risco: "critico",
          nivel: "e2e",
          estado: "bloqueado",
          tentativa: 1,
          evidencia: "ambiente",
        },
      ],
    },
    () => {
      const q = measureChangeQuality("fixture-quality", {
        now: Date.parse("2026-06-20T00:00:00.000Z"),
      });
      assert.equal(q.approved, 0);
      const cost = costPerApprovedScenario(
        q,
        {
          billedUsd: 0,
          listPriceUsd: 1.2,
          listPriceComplete: true,
          totalTokens: 1000,
          quality: "estimate-range-model",
        },
        { hasLocalTurnData: true, executionMs: 60000, uiVerifierMs: 0 },
        { tokensPer100ProductLines: 50, product: { linesChanged: 2000 } }
      );
      assert.equal(cost.listPriceUsdPerApprovedScenario, null);
      assert.equal(cost.canDeclareSavings, false);
    }
  );

  const missing = measureChangeQuality("change-sem-registro");
  assert.equal(missing.available, false);
  assert.equal(missing.approved, null);
});

test("mudança de porte preserva tokens por 100 linhas como métrica secundária", () => {
  withQualityFixture(
    {
      change: "fixture-quality",
      aceiteEm: "2026-05-01T00:00:00.000Z",
      cenarios: [
        {
          id: "cenario.ok",
          tasks: ["1.1"],
          risco: "visual",
          nivel: "visual",
          estado: "aprovado",
          tentativa: 1,
          evidencia: "ok",
        },
      ],
    },
    () => {
      const q = measureChangeQuality("fixture-quality", {
        now: Date.parse("2026-05-20T00:00:00.000Z"),
      });
      const usage = {
        billedUsd: 0,
        listPriceUsd: 2,
        listPriceComplete: true,
        totalTokens: 4000,
        quality: "csv-all-rows",
        csvActiveMs: 120000,
      };
      const a = costPerApprovedScenario(q, usage, { hasLocalTurnData: false }, {
        tokensPer100ProductLines: 200,
        product: { linesChanged: 2000 },
      });
      const b = costPerApprovedScenario(q, usage, { hasLocalTurnData: false }, {
        tokensPer100ProductLines: 100,
        product: { linesChanged: 4000 },
      });
      assert.equal(a.tokensPerApprovedScenario, 4000);
      assert.equal(b.tokensPerApprovedScenario, 4000);
      assert.equal(a.tokensPer100ProductLines, 200);
      assert.equal(b.tokensPer100ProductLines, 100);
      assert.equal(a.canDeclareSavings, true);
    }
  );
});

test("mesmos dados produzem os mesmos totais e razões ponderadas", () => {
  const items = [
    { tokens: 100, lines: 50 },
    { tokens: 300, lines: 50 },
  ];
  assert.equal(weightedRatio(items, "tokens", "lines"), 4);
  assert.equal(weightedRatio(items, "tokens", "lines"), 4);

  withQualityFixture(
    {
      change: "fixture-quality",
      aceiteEm: "2026-05-01T00:00:00.000Z",
      cenarios: [
        {
          id: "a",
          tasks: ["1.1"],
          risco: "convencional",
          nivel: "unitario",
          estado: "aprovado",
          tentativa: 1,
          evidencia: "ok",
        },
        {
          id: "b",
          tasks: ["1.2"],
          risco: "convencional",
          nivel: "unitario",
          estado: "nao_executado",
          tentativa: 1,
          evidencia: "nao",
        },
      ],
    },
    () => {
      const first = measureChangeQuality("fixture-quality", {
        now: Date.parse("2026-05-20T00:00:00.000Z"),
      });
      const second = measureChangeQuality("fixture-quality", {
        now: Date.parse("2026-05-20T00:00:00.000Z"),
      });
      assert.deepEqual(first, second);
      assert.equal(first.planned, 2);
      assert.equal(first.notExecuted, 1);
    }
  );
});

test("histórico sem verificacao.json não infere aceite pelas tasks marcadas", () => {
  const q = measureChangeQuality("gerenciamento-celulas-secretaria");
  assert.equal(q.available, false);
  assert.equal(q.approved, null);
});
