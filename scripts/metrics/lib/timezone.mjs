const LOCAL_TZ = "America/Sao_Paulo";

/**
 * CSV do Cursor vem em UTC (sufixo Z). Sem fuso, interpreta como UTC.
 * @param {string} dateStr
 * @returns {number | null}
 */
export function parseUtcDate(dateStr) {
  if (!dateStr) return null;
  const trimmed = String(dateStr).trim();
  if (!trimmed) return null;
  if (/Z$/i.test(trimmed) || /[+-]\d{2}:?\d{2}$/.test(trimmed)) {
    const ms = Date.parse(trimmed);
    return Number.isFinite(ms) ? ms : null;
  }
  const asUtc = Date.parse(`${trimmed}Z`);
  if (Number.isFinite(asUtc)) return asUtc;
  const ms = Date.parse(trimmed);
  return Number.isFinite(ms) ? ms : null;
}

/**
 * @param {number} ms
 */
export function formatLocalDateTime(ms) {
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: LOCAL_TZ,
    dateStyle: "short",
    timeStyle: "medium",
  }).format(new Date(ms));
}

export { LOCAL_TZ };