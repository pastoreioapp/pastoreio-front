const EFFORTS = ["none", "low", "medium", "high", "xhigh", "max"];

/**
 * @param {string} model
 */
export function normalizeModelName(model) {
  return String(model || "")
    .trim()
    .toLowerCase()
    .replace(/\[.*?\]/g, "")
    .replace(/[_\s]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Distingue família, Fast ligado/desligado e nível de esforço.
 * Ausência de "fast" no identificador significa Fast desligado.
 * @param {string} model
 */
export function parseModelIdentity(model) {
  const raw = String(model || "").trim();
  let normalized = normalizeModelName(raw);
  const fast = /(?:^|-)fast(?:-|$)/.test(normalized);
  normalized = normalized.replace(/(?:^|-)fast(?=-|$)/g, "").replace(/-+/g, "-");
  normalized = normalized.replace(/^-|-$/g, "");

  let effort = null;
  for (const level of EFFORTS) {
    const suffix = `-${level}`;
    if (normalized.endsWith(suffix)) {
      effort = level;
      normalized = normalized.slice(0, -suffix.length);
      break;
    }
  }

  return {
    raw,
    normalized: normalizeModelName(raw),
    family: normalized || normalizeModelName(raw),
    fast,
    fastExplicit: fast,
    effort,
  };
}

/**
 * Compara modelos observados nos hooks com o identificador do CSV.
 * @param {string} csvModel
 * @param {string[]} observedModels
 */
export function modelMatchesObserved(csvModel, observedModels) {
  if (!observedModels?.length) return true;
  const csv = parseModelIdentity(csvModel);
  return observedModels.some((observed) => {
    const hook = parseModelIdentity(observed);
    if (csv.normalized === hook.normalized) return true;
    if (csv.family !== hook.family) return false;
    if (csv.fast !== hook.fast) return false;
    if (csv.effort && hook.effort && csv.effort !== hook.effort) return false;
    return true;
  });
}
