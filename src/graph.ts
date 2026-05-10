
import {
  StateGraph,
  Send,
  START,
  END,
  type LangGraphRunnableConfig,
} from "@langchain/langgraph";
import { HumanMessage, type BaseMessage } from "@langchain/core/messages";
import { z } from "zod";

import { RagState, type LibrarianLaneState } from "./rag-state.js";
import {
  STUB_CONTEXT_SUMMARIZER_SYSTEM,
  STUB_DRAFTER_SYSTEM,
  STUB_INTENT_ROUTER_SYSTEM,
  STUB_LIBRARIAN_AGENT,
  STUB_PRO_LEAD_SYSTEM,
  STUB_SUPERVISOR_SYSTEM,
  STUB_TOOL_RUNNER_WRAP,
} from "./prompt-stubs.js";
import { stubDeterministicAggregateAudit } from "./eval-hooks.js";

// --- Same IDs prod merges into dataManager batch (names are opaque labels here). ---
const CORE_BATCH_TOOL_IDS = [
  "aggregate_metrics_a",
  "aggregate_metrics_b",
  "aggregate_metrics_c",
] as const;

function isRegisteredBatchToolId(id: string): boolean {
  return /^[a-z][a-z0-9_]*$/i.test(id.trim());
}

export function parseCalculationContextClientId(
  config?: LangGraphRunnableConfig
): number | undefined {
  const raw = config?.configurable?.calculationContextClientId;
  if (typeof raw === "number" && Number.isFinite(raw) && raw > 0) return raw;
  if (typeof raw === "string" && /^\d+$/.test(raw.trim())) {
    const n = parseInt(raw.trim(), 10);
    return n > 0 ? n : undefined;
  }
  return undefined;
}

export function displayNameFromConfig(config?: LangGraphRunnableConfig): string {
  const n = config?.configurable?.botDisplayName;
  return typeof n === "string" && n.trim() ? n.trim() : "Agent";
}

async function emitBotStatus(
  _config: LangGraphRunnableConfig | undefined,
  line: string
): Promise<void> {
  console.log(`[status] ${line}`);
}

function lastHumanQuery(messages: BaseMessage[]): string {
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i];
    if (m._getType() === "human") {
      const c = m.content;
      return typeof c === "string" ? c : JSON.stringify(c);
    }
  }
  return "";
}

// =====================================================================
// Nodes
// =====================================================================

export const contextSummarizerNode = async (
  state: typeof RagState.State,
  config?: LangGraphRunnableConfig
) => {
  void STUB_CONTEXT_SUMMARIZER_SYSTEM;
  const who = displayNameFromConfig(config);
  if (state.messages.length <= 1) {
    await emitBotStatus(config, `${who}: single-turn — skip digest`);
    return {
      conversationDigest: "",
      supervisorUsesFullHistory: true,
      dialogFocusHint: "",
    };
  }
  await emitBotStatus(config, `${who}: stub summarizer — would flash-compress thread`);
  console.log(`[contextSummarizer] ${STUB_CONTEXT_SUMMARIZER_SYSTEM.slice(0, 60)}…`);
  return {
    conversationDigest: "[STUB digest of prior turns]",
    supervisorUsesFullHistory: false,
    dialogFocusHint: "general",
  };
};

export const clientContextLoaderNode = async (
  state: typeof RagState.State,
  config?: LangGraphRunnableConfig
) => {
  const telegramChatId = config?.configurable?.telegramChatId as string | undefined;
  if (!telegramChatId) return {};

  await emitBotStatus(
    config,
    `${displayNameFromConfig(config)}: stub — load engine snapshot + tool digests from store`
  );

  return {
    userQuery: state.userQuery || lastHumanQuery(state.messages),
    engineFactFingerprint: state.engineFactFingerprint || "stub-fingerprint-001",
    engineFactDigest:
      state.engineFactDigest ||
      "[STUB engineFactDigest — deterministic truth layer text from last snapshot]",
    toolRunLogDigest:
      state.toolRunLogDigest || "[STUB toolRunLogDigest — recent batch tool excerpts]",
    presetMergeSummary: "[STUB presetMergeSummary — SQLite merge_layer summary]",
    apiArgsSnapshotSummary:
      "[STUB apiArgsSnapshotSummary — frozen api_args per tool for support]",
    temporalOverlayJson: state.temporalOverlayJson || "",
    policyOverlayJson: state.policyOverlayJson || "",
    structuredSummaryJson: state.structuredSummaryJson || "",
    clientCalculationIndex: "[STUB] calc index markdown",
    sessionId:
      state.sessionId ||
      (typeof config?.configurable?.sessionId === "string"
        ? config.configurable.sessionId
        : ""),
    clientsRegistryBrief: "[STUB] CRM brief",
  };
};

export const memoryLoaderNode = async (
  state: typeof RagState.State,
  config?: LangGraphRunnableConfig
) => {
  await emitBotStatus(
    config,
    `${displayNameFromConfig(config)}: stub memory — pgvector history + optional CRM vectors`
  );
  if (!state.userQuery.trim()) return {};
  return {
    memoryRecall: `[STUB memoryRecall for query: ${state.userQuery.slice(0, 80)}…]`,
  };
};

export const intentRouterNode = async (
  state: typeof RagState.State,
  config?: LangGraphRunnableConfig
) => {
  void STUB_INTENT_ROUTER_SYSTEM;
  await emitBotStatus(
    config,
    `${displayNameFromConfig(config)}: stub router — scenario tag for supervisor`
  );
  return { routerScenario: "general_query", isChartRequest: /\b(build|snapshot|chart)\b/i.test(state.userQuery) };
};

const SupervisorSchema = z.object({
  nextAction: z.enum(["CHAT", "CLARIFY", "POLISH", "CHART", "TOOL_RUN", "BOOK_TEXT", "RAG"]),
  leaderComment: z.string(),
  searchTheses: z.array(z.string()),
  toolsNeeded: z.array(z.string()),
  toolRunTarget: z.string().optional(),
  toolRunArgs: z.record(z.unknown()).optional(),
});

export const supervisorNode = async (
  state: typeof RagState.State,
  config?: LangGraphRunnableConfig
) => {
  console.log(`\n[supervisor] ${STUB_SUPERVISOR_SYSTEM.slice(0, 80)}…`);
  void config;

  const parsed = SupervisorSchema.parse({
    nextAction: state.isChartRequest ? "CHART" : "RAG",
    leaderComment: "[STUB supervisor routing comment — no domain prose]",
    searchTheses: state.userQuery
      ? [`Evidence task: ${state.userQuery.slice(0, 120)}`]
      : ["fallback thesis for RAG lane"],
    toolsNeeded: ["optional_tool_from_catalog"],
    toolRunTarget: "",
    toolRunArgs: {},
  });

  return {
    nextAction: parsed.nextAction,
    leaderComment: parsed.leaderComment,
    searchTheses: parsed.searchTheses,
    toolsNeeded: parsed.toolsNeeded,
    toolRunTarget: parsed.toolRunTarget ?? "",
    toolRunArgs: parsed.toolRunArgs ?? {},
  };
};

export const toolRunnerNode = async (state: typeof RagState.State) => {
  const id = state.toolRunTarget || "unknown_tool";
  console.log(STUB_TOOL_RUNNER_WRAP(id));
  return {
    rawMaterial: [`[STUB tool output for ${id}]`],
    toolsNeeded: [],
    toolRunTarget: "",
    toolRunArgs: {},
  };
};

export const bookExportNode = async (state: typeof RagState.State) => {
  console.log(`[bookExport] stub export bookId=${state.bookExportBookId}`);
  return {
    rawMaterial: [`[STUB book text path=${state.bookExportPath}]`],
    bookExportPath: "",
    bookExportFileName: "",
    bookExportBookId: "",
  };
};

/**
 * Prod `chartMakerNode`: geocode + deterministic engine + image path.
 * Here: fills subject bundle snapshot + optional eval markdown.
 */
export const snapshotBuilderNode = async (
  state: typeof RagState.State,
  config?: LangGraphRunnableConfig
) => {
  await emitBotStatus(config, `${displayNameFromConfig(config)}: stub snapshot builder`);
  const bundle = state.subjectBundle ?? {
    name: "stub-subject",
    date: "2000-01-01T12:00:00",
    city: "stub-city",
  };
  const structured = JSON.stringify({ stubRadial: true, source: "snapshotBuilderNode" });
  const audit = stubDeterministicAggregateAudit({
    structuredSummaryJson: structured,
    engineFactDigest: state.engineFactDigest || "",
  });
  const collectTrace = Boolean(config?.configurable?.stagingCollectTrace);
  return {
    subjectBundle: bundle,
    artifactImagePath: "/tmp/stub-artifact.png",
    rawMaterial: ["[STUB] snapshot built"],
    structuredSummaryJson: structured,
    stagingPassportTruthMd: collectTrace ? audit.markdown : "",
    stagingPassportTruthOk: collectTrace ? audit.ok : true,
  };
};

/**
 * Self-healing + synchronous batch tools + structured aggregate regeneration.
 * Prod wires SQLite, ephemeris cache, handyman runner, passport generator.
 */
export const dataManagerNode = async (
  state: typeof RagState.State,
  config?: LangGraphRunnableConfig
) => {
  const telegramChatId = config?.configurable?.telegramChatId as string | undefined;
  if (!telegramChatId) return {};

  let fingerprint = state.engineFactFingerprint;
  let digest = state.engineFactDigest;

  // (1) Self-healing: if fingerprint missing but subject bundle complete → replay ingestion pipeline
  if (
    !fingerprint &&
    state.subjectBundle &&
    typeof state.subjectBundle === "object" &&
    state.subjectBundle.name &&
    state.subjectBundle.date &&
    state.subjectBundle.city
  ) {
    console.log(
      `[dataManager] SELF-HEAL: replay ingest for subject=${String(state.subjectBundle.name)}`
    );
    fingerprint = "healed-fingerprint-002";
    digest = "[STUB healed engineFactDigest]";
  }

  const requested = (state.toolsNeeded || []).filter(isRegisteredBatchToolId);
  const toRun = [...new Set([...requested, ...CORE_BATCH_TOOL_IDS])];

  if (toRun.length > 0 && fingerprint) {
    const cid = parseCalculationContextClientId(config);
    console.log(
      `[dataManager] sync batch: ${toRun.length} tools (CRM preset layer clientId=${cid ?? "none"})`
    );
    await emitBotStatus(
      config,
      `${displayNameFromConfig(config)}: stub — run batch under snapshot cache`
    );
  }

  if (fingerprint) {
    console.log(`[dataManager] REGENERATE structured aggregate (stub) fingerprint=${fingerprint}`);
  }

  let recalled: string[] = [];
  if (state.recallPastCalculationIds.length > 0) {
    recalled = state.recallPastCalculationIds.map((id) => `[STUB recalled calc ${id}]`);
  }

  return {
    toolsNeeded: [],
    recallPastCalculationIds: [],
    engineFactFingerprint: fingerprint,
    engineFactDigest: digest,
    rawMaterial: recalled,
    structuredSummaryJson: fingerprint
      ? JSON.stringify({ regenerated: true, fingerprint })
      : state.structuredSummaryJson,
  };
};

export const librarianExecutor = async (state: LibrarianLaneState) => {
  const thesis = state.thesis?.trim() || state.userQuery || "fallback";
  const lane = state.lane ?? 1;
  const total = state.total ?? 1;
  console.log(STUB_LIBRARIAN_AGENT(thesis));
  return {
    libraryQuotes: [`[STUB librarian lane ${lane}/${total}]\nEvidence card for:\n${thesis}`],
  };
};

export const mapLibrarians = (state: typeof RagState.State) => {
  const theses = state.searchTheses.map((t) => t.trim()).filter(Boolean);
  if (theses.length > 0) {
    console.log(`[mapLibrarians] fan-out ${theses.length} parallel RAG branches`);
    return theses.map((thesis, i) => new Send("librarian", { thesis, lane: i + 1, total: theses.length }));
  }
  const fallback = state.userQuery.trim() || "generic retrieval fallback thesis";
  console.warn("[mapLibrarians] empty searchTheses — emergency single lane");
  return [new Send("librarian", { thesis: fallback, lane: 1, total: 1 })];
};

export const sorterNode = async (state: typeof RagState.State, config?: LangGraphRunnableConfig) => {
  await emitBotStatus(config, `${displayNameFromConfig(config)}: stub sorter`);
  const sorted = state.libraryQuotes.join("\n\n---\n\n");
  console.log(`[sorter] merged ${state.libraryQuotes.length} librarian quote(s)`);
  return { sortedData: sorted, libraryQuotes: [] };
};

export const drafterNode = async (state: typeof RagState.State, config?: LangGraphRunnableConfig) => {
  void STUB_DRAFTER_SYSTEM;
  console.log(
    `[drafter] ${STUB_DRAFTER_SYSTEM.slice(0, 60)}… sortedDataChars=${state.sortedData.length}`
  );
  await emitBotStatus(config, `${displayNameFromConfig(config)}: stub drafter`);
  return {
    draft: `[STUB DRAFT]\n${state.sortedData.slice(0, 500)}`,
  };
};

export const proLeadNode = async (state: typeof RagState.State, config?: LangGraphRunnableConfig) => {
  void STUB_PRO_LEAD_SYSTEM;
  await emitBotStatus(config, `${displayNameFromConfig(config)}: stub pro lead — final channel`);
  const text =
    state.draft ||
    state.leaderComment ||
    state.rawMaterial.join("\n") ||
    "[STUB empty channel]";
  const merged = new HumanMessage({ content: text });
  return {
    messages: [merged],
    draft: "",
    rawMaterial: [],
  };
};

// =====================================================================
// Compile — edges match production graph
// =====================================================================

const retryOptions = {
  retryPolicy: { maxRetries: 2, initialInterval: 2000, backoffFactor: 2 },
} as const;

const workflow = new StateGraph(RagState)
  .addNode("contextSummarizer", contextSummarizerNode)
  .addNode("clientContextLoader", clientContextLoaderNode)
  .addNode("memoryLoader", memoryLoaderNode)
  .addNode("intentRouter", intentRouterNode, retryOptions)
  .addNode("supervisor", supervisorNode, retryOptions)
  .addNode("toolRunner", toolRunnerNode)
  .addNode("dataManager", dataManagerNode)
  .addNode("bookExport", bookExportNode)
  .addNode("chartMaker", snapshotBuilderNode)
  .addNode("librarian", librarianExecutor, retryOptions)
  .addNode("sorter", sorterNode)
  .addNode("drafter", drafterNode, retryOptions)
  .addNode("proLead", proLeadNode, retryOptions)

  .addEdge(START, "contextSummarizer")
  .addEdge("contextSummarizer", "clientContextLoader")
  .addEdge("clientContextLoader", "memoryLoader")
  .addEdge("memoryLoader", "intentRouter")
  .addEdge("intentRouter", "supervisor")

  .addConditionalEdges("supervisor", (state) => {
    if (state.nextAction === "CHAT" || state.nextAction === "CLARIFY" || state.nextAction === "POLISH")
      return "proLead";
    if (state.nextAction === "CHART") return "chartMaker";
    if (state.nextAction === "TOOL_RUN") return "toolRunner";
    if (state.nextAction === "BOOK_TEXT") return "bookExport";
    return "dataManager";
  })

  .addEdge("toolRunner", "proLead")
  .addEdge("bookExport", "proLead")
  .addEdge("chartMaker", "proLead")

  .addConditionalEdges("dataManager", mapLibrarians)
  .addEdge("librarian", "sorter")
  .addEdge("sorter", "drafter")
  .addEdge("drafter", "proLead")
  .addEdge("proLead", END);

export const appGraph = workflow.compile();
