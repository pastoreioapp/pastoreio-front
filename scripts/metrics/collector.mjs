#!/usr/bin/env node
import { detectApplyTurn } from "./lib/apply-detect.mjs";
import { modelParamsToRecord } from "./lib/model-params.mjs";
import {
  appendTurnEvent,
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

/**
 * @param {Record<string, unknown>} payload
 */
function handleBeforeSubmitPrompt(payload) {
  const conversationId = String(payload.conversation_id ?? "");
  const generationId = String(payload.generation_id ?? "");
  const prompt = String(payload.prompt ?? "");

  const detection = detectApplyTurn(prompt);
  const previous = getConversationApply(conversationId);

  let change = null;
  let reason = detection.reason;
  if (detection.isApply && detection.change) {
    change = detection.change;
  } else if (previous?.change) {
    change = previous.change;
    reason = "conversation-continue";
  }

  if (!change) return;

  const snapshot = taskSnapshot(change);
  setActiveApplyTurn(conversationId, {
    generationId,
    change,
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
  return { active, logConversationId, generationId };
}

function handleSubagentStart(payload) {
  const { active, logConversationId, generationId } =
    resolveApplyContext(payload);
  if (!active) return;

  appendTurnEvent(logConversationId, generationId, {
    kind: "subagent_start",
    change: active.change,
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
  if (!active) return;

  appendTurnEvent(conversationId, generationId, {
    kind: "pre_compact",
    change: active.change,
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
  if (!active) return;

  appendTurnEvent(conversationId, generationId, {
    kind: "turn_end",
    change: active.change,
    status: payload.status ?? "completed",
    loopCount: payload.loop_count ?? 0,
    tasksAtEnd: taskSnapshot(active.change),
  });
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