import { listActiveChangeSlugs } from "./tasks.mjs";

const APPLY_PATTERNS = [
  /\b\/opsx:apply\b/i,
  /\b\/opsx-apply\b/i,
  /\bopenspec-apply-change\b/i,
  /\bopenspec apply\b/i,
];

const METRICS_TAG = /\[metrics:([a-z0-9][a-z0-9-]*)\]/i;

const CHANGE_TOKEN =
  /\b(?:change|changes?|opsx:apply|opsx-apply|openspec-apply-change)\s+([a-z0-9][a-z0-9-]*)\b/i;

/**
 * @param {string} prompt
 * @returns {{ isApply: boolean; change: string | null; reason: string }}
 */
export function detectApplyTurn(prompt) {
  if (!prompt || typeof prompt !== "string") {
    return { isApply: false, change: null, reason: "empty" };
  }

  const metricsTag = prompt.match(METRICS_TAG);
  if (metricsTag) {
    return { isApply: true, change: metricsTag[1], reason: "metrics-tag" };
  }

  const isApply = APPLY_PATTERNS.some((re) => re.test(prompt));
  if (!isApply) {
    return { isApply: false, change: null, reason: "not-apply" };
  }

  let change = null;
  const token = prompt.match(CHANGE_TOKEN);
  if (token) change = token[1];

  const active = listActiveChangeSlugs();
  if (change) {
    if (active.includes(change)) {
      return { isApply: true, change, reason: "named-active" };
    }
    return { isApply: false, change: null, reason: "named-not-active" };
  }

  if (active.length === 1) {
    return { isApply: true, change: active[0], reason: "single-active" };
  }

  return { isApply: true, change: null, reason: "ambiguous" };
}