import fs from "node:fs";
import path from "node:path";
import { REPO_ROOT } from "./paths.mjs";

const TASK_LINE =
  /^\s*-\s*\[([ xX])\]\s*(\d+\.\d+)\b/;

/**
 * @param {string} tasksMd
 * @returns {{ total: number; done: number; pending: number; doneIds: string[] }}
 */
export function parseTasksMarkdown(tasksMd) {
  let inFollowUp = false;
  const doneIds = [];
  let total = 0;
  let done = 0;

  for (const line of tasksMd.split(/\r?\n/)) {
    if (/^##\s+Workflow follow-up/i.test(line)) {
      inFollowUp = true;
      continue;
    }
    if (inFollowUp) continue;

    const m = line.match(TASK_LINE);
    if (!m) continue;
    total += 1;
    const checked = m[1].toLowerCase() === "x";
    if (checked) {
      done += 1;
      doneIds.push(m[2]);
    }
  }

  return {
    total,
    done,
    pending: total - done,
    doneIds: doneIds.sort(),
  };
}

/**
 * @param {string} changeSlug — nome do change (sem prefixo de data)
 * @returns {string | null} caminho absoluto da pasta do change
 */
export function resolveChangeRoot(changeSlug) {
  const changesRoot = path.join(REPO_ROOT, "openspec", "changes");
  const active = path.join(changesRoot, changeSlug);
  if (fs.existsSync(path.join(active, "tasks.md"))) {
    return active;
  }

  const archiveRoot = path.join(changesRoot, "archive");
  if (!fs.existsSync(archiveRoot)) return null;

  const dated = fs
    .readdirSync(archiveRoot, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name.endsWith(`-${changeSlug}`))
    .map((d) => d.name)
    .sort();

  if (dated.length === 1) {
    return path.join(archiveRoot, dated[0]);
  }
  if (dated.length > 1) {
    const exact = dated.filter((n) => n === changeSlug);
    if (exact.length === 1) return path.join(archiveRoot, exact[0]);
    return null;
  }

  return null;
}

/**
 * @returns {string[]} slugs de changes ativos (pastas diretas em openspec/changes, exceto archive)
 */
export function listActiveChangeSlugs() {
  const changesRoot = path.join(REPO_ROOT, "openspec", "changes");
  if (!fs.existsSync(changesRoot)) return [];

  return fs
    .readdirSync(changesRoot, { withFileTypes: true })
    .filter(
      (d) =>
        d.isDirectory() &&
        d.name !== "archive" &&
        fs.existsSync(path.join(changesRoot, d.name, "tasks.md"))
    )
    .map((d) => d.name);
}

/**
 * Slugs ativos e arquivados (sem prefixo de data).
 * @returns {string[]}
 */
export function listKnownChangeSlugs() {
  const slugs = new Set(listActiveChangeSlugs());
  const archiveRoot = path.join(REPO_ROOT, "openspec", "changes", "archive");
  if (!fs.existsSync(archiveRoot)) return [...slugs];

  for (const d of fs.readdirSync(archiveRoot, { withFileTypes: true })) {
    if (!d.isDirectory()) continue;
    const dated = d.name.match(/^\d{4}-\d{2}-\d{2}-(.+)$/);
    slugs.add(dated ? dated[1] : d.name);
  }
  return [...slugs];
}

export function readTasksForChange(changeSlug) {
  const root = resolveChangeRoot(changeSlug);
  if (!root) return null;
  const tasksPath = path.join(root, "tasks.md");
  const md = fs.readFileSync(tasksPath, "utf8");
  return { root, tasksPath, ...parseTasksMarkdown(md) };
}