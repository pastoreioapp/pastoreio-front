import fs from "node:fs";
import path from "node:path";
import { getMetricsDir, getTurnsDir, turnFilePath } from "./paths.mjs";

const COLLECTOR_VERSION = 2;

export function ensureMetricsDirs() {
  fs.mkdirSync(getTurnsDir(), { recursive: true });
}

/**
 * @param {object} event — apenas campos permitidos
 */
export function appendTurnEvent(conversationId, generationId, event) {
  ensureMetricsDirs();
  const file = turnFilePath(conversationId, generationId);
  const line =
    JSON.stringify({
      v: COLLECTOR_VERSION,
      at: new Date().toISOString(),
      ...event,
    }) + "\n";
  fs.appendFileSync(file, line, "utf8");
}

function activeTurnsFile() {
  return path.join(getMetricsDir(), "active-turns.json");
}

export function readActiveTurns() {
  ensureMetricsDirs();
  const file = activeTurnsFile();
  if (!fs.existsSync(file)) return {};
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return {};
  }
}

export function writeActiveTurns(map) {
  ensureMetricsDirs();
  fs.writeFileSync(activeTurnsFile(), JSON.stringify(map, null, 2), "utf8");
}

/**
 * @param {string} conversationId
 * @param {string} generationId
 * @returns {{ change: string; generationId: string } | null}
 */
export function getActiveApplyTurn(conversationId, generationId) {
  const map = readActiveTurns();
  const entry = map[conversationId];
  if (!entry) return null;
  if (generationId && entry.generationId && entry.generationId !== generationId) {
    return { ...entry, generationId };
  }
  return entry;
}

export function getConversationApply(conversationId) {
  const map = readActiveTurns();
  return map[conversationId] ?? null;
}

export function setActiveApplyTurn(conversationId, entry) {
  const map = readActiveTurns();
  map[conversationId] = entry;
  writeActiveTurns(map);
}

export function clearActiveApplyTurn(conversationId, generationId) {
  const map = readActiveTurns();
  const entry = map[conversationId];
  if (entry && (!generationId || entry.generationId === generationId)) {
    delete map[conversationId];
    writeActiveTurns(map);
  }
}

export function closeConversationApply(conversationId, extra = {}) {
  const map = readActiveTurns();
  const entry = map[conversationId];
  if (!entry) return null;
  map[conversationId] = {
    ...entry,
    ...extra,
    closed: true,
    closedAt: extra.closedAt ?? new Date().toISOString(),
  };
  writeActiveTurns(map);
  return map[conversationId];
}

export function listTurnFiles() {
  ensureMetricsDirs();
  const turnsDir = getTurnsDir();
  if (!fs.existsSync(turnsDir)) return [];
  return fs
    .readdirSync(turnsDir)
    .filter((f) => f.endsWith(".jsonl"))
    .map((f) => path.join(turnsDir, f));
}

export function readTurnEvents(filePath) {
  const raw = fs.readFileSync(filePath, "utf8");
  const events = [];
  for (const line of raw.split(/\r?\n/)) {
    if (!line.trim()) continue;
    try {
      events.push(JSON.parse(line));
    } catch {
      /* skip corrupt line */
    }
  }
  return events;
}
