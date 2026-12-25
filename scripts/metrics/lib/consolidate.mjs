import { unionDurationMs } from "./intervals.mjs";
import { listTurnFiles, readTurnEvents } from "./storage.mjs";
import { readTasksForChange } from "./tasks.mjs";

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

  /** @type {{ startMs: number; endMs: number; complete: boolean }[]} */
  const turnIntervals = [];
  let incompleteTurns = 0;

  /** group by conv__gen from file - we need to group events per turn */
  const turnGroups = new Map();
  for (const f of files) {
    const ev = readTurnEvents(f);
    if (!ev.some((e) => e.change === changeSlug && e.kind === "turn_start")) continue;
    turnGroups.set(f, ev.filter((e) => !e.change || e.change === changeSlug));
  }

  for (const [, ev] of turnGroups) {
    const start = ev.find((e) => e.kind === "turn_start");
    const end = ev.find((e) => e.kind === "turn_end");
    if (!start) continue;
    const startMs = Date.parse(start.at);
    if (end) {
      const endMs = Date.parse(end.at);
      turnIntervals.push({ startMs, endMs, complete: true });
    } else {
      incompleteTurns += 1;
    }
  }

  const executionMs = unionDurationMs(turnIntervals);

  const doneAtStart = new Set();
  const doneAtEnd = new Set();
  let newDoneIds = [];

  for (const [, ev] of turnGroups) {
    for (const e of ev) {
      if (e.kind === "turn_start" && e.tasksAtStart?.doneIds) {
        for (const id of e.tasksAtStart.doneIds) doneAtStart.add(id);
      }
      if (e.kind === "turn_end" && e.tasksAtEnd?.doneIds) {
        for (const id of e.tasksAtEnd.doneIds) doneAtEnd.add(id);
      }
    }
  }

  for (const id of doneAtEnd) {
    if (!doneAtStart.has(id)) newDoneIds.push(id);
  }
  newDoneIds = [...new Set(newDoneIds)].sort();

  const subagentStarts = allEvents.filter((e) => e.kind === "subagent_start");
  const subagentStops = allEvents.filter((e) => e.kind === "subagent_stop");
  const compactions = allEvents.filter((e) => e.kind === "pre_compact");

  const byType = /** @type {Record<string, { starts: number; stops: number; errors: number; aborted: number; durationMs: number }>} */ ({});
  for (const s of subagentStarts) {
    const t = s.subagentType || "unknown";
    byType[t] = byType[t] || { starts: 0, stops: 0, errors: 0, aborted: 0, durationMs: 0 };
    byType[t].starts += 1;
  }
  for (const s of subagentStops) {
    const t = s.subagentType || "unknown";
    byType[t] = byType[t] || { starts: 0, stops: 0, errors: 0, aborted: 0, durationMs: 0 };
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
    turnIntervals.length > 0
      ? {
          from: new Date(Math.min(...turnIntervals.map((i) => i.startMs))).toISOString(),
          to: new Date(
            Math.max(...turnIntervals.map((i) => i.endMs || i.startMs))
          ).toISOString(),
        }
      : null;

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
      incompleteTurns,
      executionMs,
      newTasksDone: newDoneIds.length,
      newTaskIds: newDoneIds,
      subagentStarts: subagentStarts.length,
      subagentStops: subagentStops.length,
      compactions: compactions.length,
      bySubagentType: byType,
      uiVerifierMs,
      models: [...models],
      observedRange,
    },
    hasLocalTurnData: turnGroups.size > 0,
  };
}