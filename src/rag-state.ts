import { Annotation } from "@langchain/langgraph";
import type { BaseMessage } from "@langchain/core/messages";

export const RagState = Annotation.Root({
  userQuery: Annotation<string>({ reducer: (_x, y) => y, default: () => "" }),
  messages: Annotation<BaseMessage[]>({ reducer: (x, y) => x.concat(y), default: () => [] }),
  extractedTerms: Annotation<string[]>({ reducer: (_x, y) => y, default: () => [] }),
  searchTheses: Annotation<string[]>({ reducer: (_x, y) => y, default: () => [] }),
  toolsNeeded: Annotation<string[]>({ reducer: (_x, y) => y, default: () => [] }),
  libraryQuotes: Annotation<string[]>({ reducer: (x, y) => x.concat(y), default: () => [] }),
  sortedData: Annotation<string>({ reducer: (_x, y) => y, default: () => "" }),
  draft: Annotation<string>({ reducer: (_x, y) => y, default: () => "" }),
  needsMoreInfo: Annotation<boolean>({ reducer: (_x, y) => y, default: () => false }),
  loopCounter: Annotation<number>({ reducer: (x, y) => x + y, default: () => 0 }),
  isChartRequest: Annotation<boolean>({ reducer: (_x, y) => y, default: () => false }),
  /** Arbitrary serializable subject inputs (prod: birth/time/place bundle). */
  subjectBundle: Annotation<Record<string, unknown> | null>({
    reducer: (_x, y) => y,
    default: () => null,
  }),
  artifactImagePath: Annotation<string>({ reducer: (_x, y) => y, default: () => "" }),
  nextAction: Annotation<string>({ reducer: (_x, y) => y, default: () => "CHAT" }),
  leaderComment: Annotation<string>({ reducer: (_x, y) => y, default: () => "" }),

  stagingStandDiscrepanciesMd: Annotation<string>({
    reducer: (_x, y) => y,
    default: () => "",
  }),
  stagingPassportTruthMd: Annotation<string>({
    reducer: (_x, y) => y,
    default: () => "",
  }),
  stagingPassportTruthOk: Annotation<boolean>({
    reducer: (_x, y) => y,
    default: () => true,
  }),

  conversationDigest: Annotation<string>({ reducer: (_x, y) => y, default: () => "" }),
  dialogFocusHint: Annotation<string>({ reducer: (_x, y) => y, default: () => "" }),
  supervisorUsesFullHistory: Annotation<boolean>({
    reducer: (_x, y) => y,
    default: () => true,
  }),

  engineFactDigest: Annotation<string>({ reducer: (_x, y) => y, default: () => "" }),
  engineFactFingerprint: Annotation<string>({ reducer: (_x, y) => y, default: () => "" }),
  toolRunLogDigest: Annotation<string>({ reducer: (_x, y) => y, default: () => "" }),
  presetMergeSummary: Annotation<string>({ reducer: (_x, y) => y, default: () => "" }),
  apiArgsSnapshotSummary: Annotation<string>({ reducer: (_x, y) => y, default: () => "" }),

  routerScenario: Annotation<string>({ reducer: (_x, y) => y, default: () => "" }),
  toolRunTarget: Annotation<string>({ reducer: (_x, y) => y, default: () => "" }),
  toolRunArgs: Annotation<Record<string, unknown>>({
    reducer: (_x, y) => y,
    default: () => ({}),
  }),

  bookExportBookId: Annotation<string>({ reducer: (_x, y) => y, default: () => "" }),
  bookExportTitleQuery: Annotation<string>({ reducer: (_x, y) => y, default: () => "" }),
  bookExportPath: Annotation<string>({ reducer: (_x, y) => y, default: () => "" }),
  bookExportFileName: Annotation<string>({ reducer: (_x, y) => y, default: () => "" }),

  clientCalculationIndex: Annotation<string>({ reducer: (_x, y) => y, default: () => "" }),
  recallPastCalculationIds: Annotation<string[]>({
    reducer: (_x, y) => y,
    default: () => [],
  }),
  rawMaterial: Annotation<string[]>({ reducer: (x, y) => x.concat(y), default: () => [] }),
  memoryRecall: Annotation<string>({ reducer: (_x, y) => y, default: () => "" }),

  structuredSummaryJson: Annotation<string>({ reducer: (_x, y) => y, default: () => "" }),
  temporalOverlayJson: Annotation<string>({ reducer: (_x, y) => y, default: () => "" }),
  policyOverlayJson: Annotation<string>({ reducer: (_x, y) => y, default: () => "" }),
  clientsRegistryBrief: Annotation<string>({ reducer: (_x, y) => y, default: () => "" }),
  sessionId: Annotation<string>({ reducer: (_x, y) => y, default: () => "" }),
});

export type RagStateType = typeof RagState.State;

/** Extra fields LangGraph `Send` merges into the librarian node. */
export type LibrarianLaneState = RagStateType & {
  thesis?: string;
  lane?: number;
  total?: number;
};
