/**
 * @param {{ startMs: number; endMs: number }[]} intervals
 * @returns {number} soma de ms após união (pausas entre turnos excluídas)
 */
export function unionDurationMs(intervals) {
  if (intervals.length === 0) return 0;
  const sorted = [...intervals]
    .filter((i) => i.endMs > i.startMs)
    .sort((a, b) => a.startMs - b.startMs);

  if (sorted.length === 0) return 0;

  let total = 0;
  let curStart = sorted[0].startMs;
  let curEnd = sorted[0].endMs;

  for (let i = 1; i < sorted.length; i++) {
    const { startMs, endMs } = sorted[i];
    if (startMs <= curEnd) {
      curEnd = Math.max(curEnd, endMs);
    } else {
      total += curEnd - curStart;
      curStart = startMs;
      curEnd = endMs;
    }
  }
  total += curEnd - curStart;
  return total;
}

/**
 * Une intervalos fechados, preservando lacunas.
 * @param {{ startMs: number; endMs: number }[]} intervals
 * @returns {{ startMs: number; endMs: number }[]}
 */
export function unionClosedIntervals(intervals) {
  const sorted = [...intervals]
    .filter(
      (i) =>
        Number.isFinite(i.startMs) &&
        Number.isFinite(i.endMs) &&
        i.endMs >= i.startMs
    )
    .sort((a, b) => a.startMs - b.startMs);
  if (sorted.length === 0) return [];

  const merged = [{ startMs: sorted[0].startMs, endMs: sorted[0].endMs }];
  for (let i = 1; i < sorted.length; i++) {
    const last = merged[merged.length - 1];
    const cur = sorted[i];
    if (cur.startMs <= last.endMs) {
      last.endMs = Math.max(last.endMs, cur.endMs);
    } else {
      merged.push({ startMs: cur.startMs, endMs: cur.endMs });
    }
  }
  return merged;
}

/**
 * @param {number} dateMs
 * @param {{ startMs: number; endMs: number }[]} intervals
 */
export function isInsideClosedIntervals(dateMs, intervals) {
  if (!Number.isFinite(dateMs) || !intervals?.length) return false;
  return intervals.some(
    (interval) => dateMs >= interval.startMs && dateMs <= interval.endMs
  );
}

/**
 * @param {{ startMs: number; endMs: number }[]} a
 * @param {{ startMs: number; endMs: number }[]} b
 */
export function intervalsOverlap(a, b) {
  if (!a?.length || !b?.length) return false;
  for (const left of a) {
    for (const right of b) {
      if (left.startMs <= right.endMs && right.startMs <= left.endMs) {
        return true;
      }
    }
  }
  return false;
}

export function formatDuration(ms) {
  if (ms == null || !Number.isFinite(ms) || ms <= 0) return "N/D";
  const sec = Math.floor(ms / 1000);
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) return `${h}h ${m}min`;
  if (m > 0) return `${m}min ${s}s`;
  return `${s}s`;
}
