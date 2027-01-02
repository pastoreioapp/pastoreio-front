import { listActiveChangeSlugs, listKnownChangeSlugs } from "./tasks.mjs";

const APPLY_PATTERNS = [
  /(?:^|[^a-z0-9-])\/opsx:apply\b/i,
  /(?:^|[^a-z0-9-])\/opsx-apply\b/i,
  /(?:^|[^a-z0-9-])\/openspec-apply-change\b/i,
  /\bopenspec-apply-change\b/i,
  /\bopenspec apply\b/i,
  /\bSkill Name:\s*openspec-apply-change\b/i,
];

const METRICS_TAG = /\[metrics:([a-z0-9][a-z0-9-]*)\]/i;
const METRICS_CORRECTION =
  /\[metrics:([a-z0-9][a-z0-9-]*):correcao\]/i;
const METRICS_END = /\[metrics:(?:end|([a-z0-9][a-z0-9-]*):end)\]/i;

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
 * @returns {{
 *   isApply: boolean;
 *   isCorrection: boolean;
 *   isEnd: boolean;
 *   change: string | null;
 *   phase: "apply" | "correcao" | null;
 *   reason: string;
 * }}
 */
export function detectApplyTurn(prompt) {
  const empty = {
    isApply: false,
    isCorrection: false,
    isEnd: false,
    change: null,
    phase: null,
    reason: "empty",
  };
  if (!prompt || typeof prompt !== "string") return empty;

  const userText = extractUserQuery(prompt);
  const haystacks = [userText, prompt];

  for (const text of haystacks) {
    const end = text.match(METRICS_END);
    if (end) {
      return {
        isApply: false,
        isCorrection: false,
        isEnd: true,
        change: end[1] ?? null,
        phase: null,
        reason: "metrics-end",
      };
    }
  }

  for (const text of haystacks) {
    const correction = text.match(METRICS_CORRECTION);
    if (correction) {
      return {
        isApply: false,
        isCorrection: true,
        isEnd: false,
        change: correction[1],
        phase: "correcao",
        reason: "metrics-correction",
      };
    }
  }

  for (const text of haystacks) {
    const metricsTag = text.match(METRICS_TAG);
    if (metricsTag) {
      return {
        isApply: true,
        isCorrection: false,
        isEnd: false,
        change: metricsTag[1],
        phase: "apply",
        reason: "metrics-tag",
      };
    }
  }

  const isApply = APPLY_PATTERNS.some(
    (re) => re.test(userText) || re.test(prompt)
  );
  if (!isApply) {
    return {
      isApply: false,
      isCorrection: false,
      isEnd: false,
      change: null,
      phase: null,
      reason: "not-apply",
    };
  }

  const known = listKnownChangeSlugs();
  const named =
    findKnownSlug(userText, known) || findKnownSlug(prompt, known);
  if (named) {
    return {
      isApply: true,
      isCorrection: false,
      isEnd: false,
      change: named,
      phase: "apply",
      reason: "named-known",
    };
  }

  const active = listActiveChangeSlugs();
  if (active.length === 1) {
    return {
      isApply: true,
      isCorrection: false,
      isEnd: false,
      change: active[0],
      phase: "apply",
      reason: "single-active",
    };
  }

  return {
    isApply: true,
    isCorrection: false,
    isEnd: false,
    change: null,
    phase: "apply",
    reason: "ambiguous",
  };
}
