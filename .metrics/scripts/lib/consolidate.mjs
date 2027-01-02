import { unionClosedIntervals, unionDurationMs } from "./intervals.mjs";
import { listTurnFiles, readTurnEvents } from "./storage.mjs";
import { readTasksForChange } from "./tasks.mjs";

function emptyCollection() {
  return {
    turnCount: null,
    incompleteTurns: null,
    incompleteTurnGaps: null,
    executionMs: null,
    correctionMs: null,
    newTasksDone: null,
    newTaskIds: null,
    turnProgress: null,
    subagentStarts: null,
    subagentStops: null,
    compactions: null,
    bySubagentType: null,
    uiVerifierMs: null,
    models: [],
    observedRange: null,
    closedIntervals: [],
    correctionIntervals: [],
    overlappingTurns: false,
  };
}

function eventPhase(event) {
  return event.phase === "correcao" ? "correcao" : "apply";
}

/**
 * @param {string} changeSlug
 */
export function consolidateChangeMetrics(changeSlug) {
  const files = listTurnFiles();
  /** @type {object[]} */
  const allEvents = [];
  for (const f of files) {
    const ev = readTurnEvents(f);
    const forChange = ev.some((e) => e.change === changeSlug);
    if (forChange) allEvents.push(...ev.filter((e) => e.change === changeSlug));
  }

  const tasksFile = readTasksForChange(changeSlug);

  const turnGroups = new Map();
  for (const f of files) {
    const ev = readTurnEvents(f);
    if (!ev.some((e) => e.change === changeSlug && e.kind === "turn_start")) {
      continue;
    }
    turnGroups.set(
      f,
      ev.filter((e) => !e.change || e.change === changeSlug)
    );
  }

  if (turnGroups.size === 0) {
    return {
      changeSlug,
      tasks: tasksFile
        ? {
            total: tasksFile.total,
            done: tasksFile.done,
            pending: tasksFile.pending,
            progressLabel: `${tasksFile.done}/${tasksFile.total}`,
          }
        : null,
      collection: emptyCollection(),
      hasLocalTurnData: false,
    };
  }

  /** @type {{ startMs: number; endMs: number; complete: boolean; phase: string; file: string }[]} */
  const applyIntervals = [];
  /** @type {{ startMs: number; endMs: number }[]} */
  const correctionClosed = [];
  /** @type {{ startedAt: string; file: string; phase: string }[]} */
  const incompleteTurnGaps = [];
  /** @type {{ startedAt: string; endedAt: string | null; newTaskIds: string[]; complete: boolean; phase: string }[]} */
  const turnProgress = [];
  const newDoneIds = new Set();

  for (const [file, ev] of turnGroups) {
    const start = ev.find((e) => e.kind === "turn_start");
    const end = [...ev].reverse().find((e) => e.kind === "turn_end");
    if (!start) continue;
    const phase = eventPhase(start);
    const startMs = Date.parse(start.at);
    const startIds = new Set(start.tasksAtStart?.doneIds ?? []);
    if (end) {
      const endMs = Date.parse(end.at);
      const endIds = new Set(end.tasksAtEnd?.doneIds ?? []);
      const delta = [...endIds].filter((id) => !startIds.has(id)).sort();
      for (const id of delta) newDoneIds.add(id);
      turnProgress.push({
        startedAt: start.at,
        endedAt: end.at,
        newTaskIds: delta,
        complete: true,
        phase,
      });
      if (Number.isFinite(startMs) && Number.isFinite(endMs) && endMs >= startMs) {
        if (phase === "correcao") {
          correctionClosed.push({ startMs, endMs });
        } else {
          applyIntervals.push({ startMs, endMs, complete: true, phase, file });
        }
      }
    } else {
      incompleteTurnGaps.push({
        startedAt: start.at,
        file,
        phase,
      });
      turnProgress.push({
        startedAt: start.at,
        endedAt: null,
        newTaskIds: [],
        complete: false,
        phase,
      });
    }
  }

  const closedApply = unionClosedIntervals(applyIntervals);
  const closedCorrection = unionClosedIntervals(correctionClosed);
  const executionMs = unionDurationMs(applyIntervals);
  const correctionMs = unionDurationMs(correctionClosed);

  let overlappingTurns = false;
  const rawApply = applyIntervals
    .map((i) => ({ startMs: i.startMs, endMs: i.endMs }))
    .sort((a, b) => a.startMs - b.startMs);
  for (let i = 1; i < rawApply.length; i++) {
    if (rawApply[i].startMs < rawApply[i - 1].endMs) {
      overlappingTurns = true;
      break;
    }
  }

  const applyEvents = allEvents.filter((e) => eventPhase(e) !== "correcao");
  const subagentStarts = applyEvents.filter((e) => e.kind === "subagent_start");
  const subagentStops = applyEvents.filter((e) => e.kind === "subagent_stop");
  const compactions = applyEvents.filter((e) => e.kind === "pre_compact");

  const byType = /** @type {Record<string, { starts: number; stops: number; errors: number; aborted: number; durationMs: number }>} */ ({});
  for (const s of subagentStarts) {
    const t = s.subagentType || "unknown";
    byType[t] = byType[t] || {
      starts: 0,
      stops: 0,
      errors: 0,
      aborted: 0,
      durationMs: 0,
    };
    byType[t].starts += 1;
  }
  for (const s of subagentStops) {
    const t = s.subagentType || "unknown";
    byType[t] = byType[t] || {
      starts: 0,
      stops: 0,
      errors: 0,
      aborted: 0,
      durationMs: 0,
    };
    byType[t].stops += 1;
    if (s.status === "error") byType[t].errors += 1;
    if (s.status === "aborted") byType[t].aborted += 1;
    if (typeof s.durationMs === "number") byType[t].durationMs += s.durationMs;
  }

  const uiVerifierMs = byType["openspec-ui-verifier"]?.durationMs ?? 0;

  const models = new Set();
  for (const e of allEvents) {
    if (e.model) models.add(e.model);
    if (e.subagentModel) models.add(e.subagentModel);
  }

  const observedRange =
    closedApply.length > 0
      ? {
          from: new Date(Math.min(...closedApply.map((i) => i.startMs))).toISOString(),
          to: new Date(Math.max(...closedApply.map((i) => i.endMs))).toISOString(),
        }
      : null;

  const newTaskIds = [...newDoneIds].sort();

  return {
    changeSlug,
    tasks: tasksFile
      ? {
          total: tasksFile.total,
          done: tasksFile.done,
          pending: tasksFile.pending,
          progressLabel: `${tasksFile.done}/${tasksFile.total}`,
        }
      : null,
    collection: {
      turnCount: turnGroups.size,
      incompleteTurns: incompleteTurnGaps.length,
      incompleteTurnGaps,
      executionMs,
      correctionMs,
      newTasksDone: newTaskIds.length,
      newTaskIds,
      turnProgress,
      subagentStarts: subagentStarts.length,
      subagentStops: subagentStops.length,
      compactions: compactions.length,
      bySubagentType: byType,
      uiVerifierMs,
      models: [...models],
      observedRange,
      closedIntervals: closedApply.map((i) => ({
        from: new Date(i.startMs).toISOString(),
        to: new Date(i.endMs).toISOString(),
        startMs: i.startMs,
        endMs: i.endMs,
      })),
      correctionIntervals: closedCorrection.map((i) => ({
        from: new Date(i.startMs).toISOString(),
        to: new Date(i.endMs).toISOString(),
        startMs: i.startMs,
        endMs: i.endMs,
      })),
      overlappingTurns,
    },
    hasLocalTurnData: true,
  };
}
