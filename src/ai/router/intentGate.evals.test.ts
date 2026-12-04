import { expect, it } from "vitest";
import { decide } from "./decide";
import { requiresIntentConfirmation } from "./intentGate";
import type { RouteIntent, RouteSuggestion } from "./types";

// Synthetic release evals: confidence behavior is deterministic. These are not claims
// about a live model's accuracy. The live corpus is evaluated separately by eval-routing.mjs.
const cases: Array<{
  id: string;
  intent?: RouteIntent;
  confidence?: number;
  failed?: boolean;
  alternate?: "ask" | "edit";
  confirm: boolean;
}> = [
  { id: "missing classification", confirm: true },
  { id: "low confidence edit", intent: "edit", confidence: 0.4, confirm: true },
  { id: "low confidence answer", intent: "ask", confidence: 0.4, confirm: true },
  { id: "below boundary", intent: "edit", confidence: 0.849, confirm: true },
  { id: "boundary edit", intent: "edit", confidence: 0.85, confirm: false },
  { id: "boundary answer", intent: "ask", confidence: 0.85, confirm: false },
  { id: "confident edit", intent: "edit", confidence: 0.99, confirm: false },
  { id: "confident answer", intent: "ask", confidence: 0.99, confirm: false },
  { id: "confident connections", intent: "connect", confidence: 0.99, confirm: false },
  {
    id: "ambiguous connections",
    intent: "connect",
    confidence: 0.75,
    alternate: "edit",
    confirm: true,
  },
  { id: "router unavailable", intent: "edit", confidence: 0.99, failed: true, confirm: true },
  { id: "answer alternative", intent: "edit", confidence: 0.75, alternate: "ask", confirm: true },
];

it.each(cases)("intent eval: $id", (row) => {
  const suggestion: RouteSuggestion = {
    source: "jev",
    ms: 1,
    ...(row.intent ? { intent: { value: row.intent, confidence: row.confidence! } } : {}),
    ...(row.alternate ? { alternative: row.alternate } : {}),
  };
  const decision = decide(
    {
      intent: "edit",
      scope: "scape",
      types: [],
      modelId: "chatgpt/test",
      webSearch: true,
      selectionCount: 0,
    },
    suggestion,
    new Set(),
  );
  expect(requiresIntentConfirmation(suggestion, decision, row.failed)).toBe(row.confirm);
  expect(decision.route.modelId).toBe("chatgpt/test");
  if (decision.route.intent !== "ask") expect(decision.route.webSearch).toBe(false);
});
