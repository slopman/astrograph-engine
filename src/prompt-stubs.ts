export const STUB_CONTEXT_SUMMARIZER_SYSTEM = "[STUB: context summarizer — compress thread for supervisor token budget]";

export const STUB_INTENT_ROUTER_SYSTEM = "[STUB: intent router — classify scenario / dialog focus]";

export const STUB_SUPERVISOR_SYSTEM = `[STUB: supervisor — structured output selects nextAction, toolsNeeded[], searchTheses[], leaderComment…]`;

export const STUB_LIBRARIAN_AGENT = (thesis: string) =>
  `[STUB: librarian ReAct — retrieve evidence for thesis]\nTHESIS:\n${thesis}`;

export const STUB_DRAFTER_SYSTEM = "[STUB: drafter — merge quotes + domain summary into user-facing draft]";

export const STUB_PRO_LEAD_SYSTEM = "[STUB: pro lead — final voice / policy / formatting]";

export const STUB_TOOL_RUNNER_WRAP = (toolId: string) =>
  `[STUB: single-tool runner wrapper]\ntool=${toolId}`;
