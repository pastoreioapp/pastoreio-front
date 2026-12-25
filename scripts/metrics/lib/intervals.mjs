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

export function formatDuration(ms) {
  if (ms <= 0) return "N/D";
  const sec = Math.floor(ms / 1000);
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) return `${h}h ${m}min`;
  if (m > 0) return `${m}min ${s}s`;
  return `${s}s`;
}