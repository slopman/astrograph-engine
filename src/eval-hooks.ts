export type DeterministicAuditResult = { ok: boolean; markdown: string };

/** Replace with: structural JSON vs engine snapshot + scoped prose heuristics. */
export function stubDeterministicAggregateAudit(_input: {
  structuredSummaryJson: string;
  engineFactDigest: string;
}): DeterministicAuditResult {
  return {
    ok: true,
    markdown:
      "## Stub deterministic audit\n*Replace with passport ↔ engine alignment + radix-only prose rules.*\n\n**STATUS:** OK",
  };
}
