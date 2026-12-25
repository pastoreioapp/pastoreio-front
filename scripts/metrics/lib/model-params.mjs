/**
 * @param {{ id: string; value: string }[] | undefined} modelParams
 */
export function modelParamsToRecord(modelParams) {
  if (!Array.isArray(modelParams)) return {};
  /** @type {Record<string, string>} */
  const out = {};
  for (const p of modelParams) {
    if (p && p.id) out[p.id] = String(p.value ?? "");
  }
  return out;
}