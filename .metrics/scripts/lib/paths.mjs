import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(__dirname, "../../..");

export function getMetricsDir() {
  return process.env.METRICS_DIR ?? path.join(REPO_ROOT, ".metrics");
}

export function getTurnsDir() {
  return path.join(getMetricsDir(), "turns");
}

export function getSummariesDir() {
  return path.join(getMetricsDir(), "summaries");
}

export function getHistoryFile() {
  return path.join(getMetricsDir(), "history.json");
}

export function getDistDir() {
  return path.join(getMetricsDir(), "dist");
}

export function getChangesRoot() {
  return (
    process.env.OPENSPEC_CHANGES_DIR ??
    path.join(REPO_ROOT, "openspec", "changes")
  );
}

export function turnFileName(conversationId, generationId) {
  const safe = (s) => String(s).replace(/[^a-zA-Z0-9._-]/g, "_");
  return `${safe(conversationId)}__${safe(generationId)}.jsonl`;
}

export function turnFilePath(conversationId, generationId) {
  return path.join(getTurnsDir(), turnFileName(conversationId, generationId));
}
