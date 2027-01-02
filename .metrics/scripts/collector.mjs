#!/usr/bin/env node
import { detectApplyTurn } from "./lib/apply-detect.mjs";
import { captureGitBaseline } from "./lib/codebase-size.mjs";
import { modelParamsToRecord } from "./lib/model-params.mjs";
import {
  appendTurnEvent,
  clearActiveApplyTurn,
  closeConversationApply,
  getConversationApply,
  setActiveApplyTurn,
} from "./lib/storage.mjs";
import { readTasksForChange } from "./lib/tasks.mjs";

/**
 * @param {Record<string, unknown>} payload
 * @returns {Record<string, unknown>}
 */
function hookOutput(payload) {
  const event = payload.hook_event_name;
  switch (event) {
    case "beforeSubmitPrompt":
      return { continue: true };
    case "subagentStart":
      return { permission: "allow" };
    default:
      return {};
  }
}

function taskSnapshot(change) {
  const tasks = readTasksForChange(change);
  return tasks
    ? { total: tasks.total, done: tasks.done, doneIds: tasks.doneIds }
    : null;
}

function tasksComplete(snapshot) {
  return Boolean(
    snapshot && snapshot.total > 0 && snapshot.done === snapshot.total
  );
}

/**
 * @param {Record<string, unknown>} payload
 */
function handleBeforeSubmitPrompt(payload) {
  const conversationId = String(payload.conversation_id ?? "");
  const generationId = String(payload.generation_id ?? "");
  const prompt = String(payload.prompt ?? "");

  const detection = detectApplyTurn(prompt);
  const previous = getConversationApply(conversationId);

  if (detection.isEnd) {
    if (previous?.change) {
      appendTurnEvent(conversationId, generationId, {
        kind: "apply_end",
        change: previous.change,
        phase: previous.phase ?? "apply",
        detectionReason: detection.reason,
      });
      clearActiveApplyTurn(conversationId);
    }
    return;
  }

  let change = null;
  let phase = "apply";
  let reason = detection.reason;

  if (detection.isCorrection && detection.change) {
    change = detection.change;
    phase = "correcao";
  } else if (detection.isApply && detection.change) {
    change = detection.change;
    phase = "apply";
  } else if (previous?.change && !previous.closed) {
    if (previous.phase === "correcao") {
      change = previous.change;
      phase = "correcao";
      reason = "correction-continue";
    } else if (!detection.isApply || detection.reason === "ambiguous") {
      change = previous.change;
      phase = previous.phase ?? "apply";
      reason = "conversation-continue";
    }
  }

  if (!change) return;

  if (phase === "apply") {
    try {
      captureGitBaseline(change);
    } catch {
      /* fail open — tamanho pode ser resolvido depois pela branch */
    }
  }

  const snapshot = taskSnapshot(change);
  setActiveApplyTurn(conversationId, {
    generationId,
    change,
    phase,
    closed: false,
    detectionReason: reason,
    startedAt: new Date().toISOString(),
    model: payload.model ?? null,
    modelId: payload.model_id ?? null,
    modelParams: modelParamsToRecord(payload.model_params),
    tasksAtStart: snapshot,
  });

  appendTurnEvent(conversationId, generationId, {
    kind: "turn_start",
    change,
    phase,
    detectionReason: reason,
    model: payload.model ?? null,
    modelId: payload.model_id ?? null,
    modelParams: modelParamsToRecord(payload.model_params),
    tasksAtStart: snapshot,
  });
}

/**
 * @returns {{ active: { change: string } | null; logConversationId: string; generationId: string }}
 */
function resolveApplyContext(payload) {
  const conversationId = String(payload.conversation_id ?? "");
  const generationId = String(payload.generation_id ?? "");
  const parentId = String(payload.parent_conversation_id ?? "");

  let active = getConversationApply(conversationId);
  let logConversationId = conversationId;
  if (!active && parentId) {
    active = getConversationApply(parentId);
    if (active) logConversationId = parentId;
  }
  if (active?.closed) return { active: null, logConversationId, generationId };
  return { active, logConversationId, generationId };
}

function handleSubagentStart(payload) {
  const { active, logConversationId, generationId } =
    resolveApplyContext(payload);
  if (!active) return;

  appendTurnEvent(logConversationId, generationId, {
    kind: "subagent_start",
    change: active.change,
    phase: active.phase ?? "apply",
    subagentId: payload.subagent_id ?? null,
    subagentType: payload.subagent_type ?? null,
    subagentModel: payload.subagent_model ?? null,
    isParallelWorker: Boolean(payload.is_parallel_worker),
  });
}

function handleSubagentStop(payload) {
  const { active, logConversationId, generationId } =
    resolveApplyContext(payload);
  if (!active) return;

  appendTurnEvent(logConversationId, generationId, {
    kind: "subagent_stop",
    change: active.change,
    phase: active.phase ?? "apply",
    subagentType: payload.subagent_type ?? null,
    status: payload.status ?? null,
    durationMs: payload.duration_ms ?? null,
    toolCallCount: payload.tool_call_count ?? null,
    messageCount: payload.message_count ?? null,
  });
}

function handlePreCompact(payload) {
  const conversationId = String(payload.conversation_id ?? "");
  const generationId = String(payload.generation_id ?? "");
  const active = getConversationApply(conversationId);
  if (!active || active.closed) return;

  appendTurnEvent(conversationId, generationId, {
    kind: "pre_compact",
    change: active.change,
    phase: active.phase ?? "apply",
    trigger: payload.trigger ?? null,
    contextUsagePercent: payload.context_usage_percent ?? null,
    contextTokens: payload.context_tokens ?? null,
    contextWindowSize: payload.context_window_size ?? null,
    messageCount: payload.message_count ?? null,
    messagesToCompact: payload.messages_to_compact ?? null,
    isFirstCompaction: payload.is_first_compaction ?? null,
  });
}

function handleStop(payload) {
  const conversationId = String(payload.conversation_id ?? "");
  const generationId = String(payload.generation_id ?? "");
  const active = getConversationApply(conversationId);
  if (!active || active.closed) return;

  const snapshot = taskSnapshot(active.change);
  appendTurnEvent(conversationId, generationId, {
    kind: "turn_end",
    change: active.change,
    phase: active.phase ?? "apply",
    status: payload.status ?? "completed",
    loopCount: payload.loop_count ?? 0,
    tasksAtEnd: snapshot,
  });

  if ((active.phase ?? "apply") === "apply" && tasksComplete(snapshot)) {
    appendTurnEvent(conversationId, generationId, {
      kind: "apply_end",
      change: active.change,
      phase: "apply",
      detectionReason: "tasks-complete",
    });
    closeConversationApply(conversationId, { generationId });
  }
}

function dispatch(payload) {
  const event = payload.hook_event_name;
  try {
    switch (event) {
      case "beforeSubmitPrompt":
        handleBeforeSubmitPrompt(payload);
        break;
      case "subagentStart":
        handleSubagentStart(payload);
        break;
      case "subagentStop":
        handleSubagentStop(payload);
        break;
      case "preCompact":
        handlePreCompact(payload);
        break;
      case "stop":
        handleStop(payload);
        break;
      default:
        break;
    }
  } catch {
    /* fail open — never block the agent */
  }
}

async function main() {
  const chunks = [];
  for await (const chunk of process.stdin) {
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString("utf8").trim();
  if (!raw) {
    process.stdout.write("{}\n");
    return;
  }

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    process.stdout.write("{}\n");
    return;
  }

  dispatch(payload);
  const out = hookOutput(payload);
  process.stdout.write(JSON.stringify(out) + "\n");
}

main();
