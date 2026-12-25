import { listActiveChangeSlugs, listKnownChangeSlugs } from "./tasks.mjs";

const APPLY_PATTERNS = [
  /\b\/opsx:apply\b/i,
  /\b\/opsx-apply\b/i,
  /\bopenspec-apply-change\b/i,
  /\bopenspec apply\b/i,
  /\bSkill Name:\s*openspec-apply-change\b/i,
];

const METRICS_TAG = /\[metrics:([a-z0-9][a-z0-9-]*)\]/i;

/**
 * Extrai o texto do usuário, ignorando skill anexada no prompt.
 * @param {string} prompt
 */
export function extractUserQuery(prompt) {
  const m = prompt.match(/<user_query>([\s\S]*?)<\/user_query>/i);
  return (m ? m[1] : prompt).trim();
}

/**
 * @param {string} text
 * @param {string[]} knownSlugs
 */
function findKnownSlug(text, knownSlugs) {
  const ordered = [...knownSlugs].sort((a, b) => b.length - a.length);
  for (const slug of ordered) {
    const re = new RegExp(`(?:^|[^a-z0-9-])${slug}(?:[^a-z0-9-]|$)`, "i");
    if (re.test(text)) return slug;
  }
  return null;
}

/**
 * @param {string} prompt
 * @returns {{ isApply: boolean; change: string | null; reason: string }}
 */
export function detectApplyTurn(prompt) {
  if (!prompt || typeof prompt !== "string") {
    return { isApply: false, change: null, reason: "empty" };
  }

  const userText = extractUserQuery(prompt);
  const metricsTag = userText.match(METRICS_TAG) || prompt.match(METRICS_TAG);
  if (metricsTag) {
    return { isApply: true, change: metricsTag[1], reason: "metrics-tag" };
  }

  const isApply = APPLY_PATTERNS.some(
    (re) => re.test(userText) || re.test(prompt)
  );
  if (!isApply) {
    return { isApply: false, change: null, reason: "not-apply" };
  }

  const known = listKnownChangeSlugs();
  const named =
    findKnownSlug(userText, known) || findKnownSlug(prompt, known);
  if (named) {
    return { isApply: true, change: named, reason: "named-known" };
  }

  const active = listActiveChangeSlugs();
  if (active.length === 1) {
    return { isApply: true, change: active[0], reason: "single-active" };
  }

  return { isApply: true, change: null, reason: "ambiguous" };
}