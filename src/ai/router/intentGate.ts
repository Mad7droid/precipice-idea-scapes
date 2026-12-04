import type { Decision } from "./decide";
import { CONFIDENT_THRESHOLD, type RouteSuggestion } from "./types";

/** Typed and live requests share the same boundary before any model can edit a canvas. */
export function requiresIntentConfirmation(
  suggestion: RouteSuggestion | null,
  decision: Pick<Decision, "alternative">,
  routingFailed = false,
): boolean {
  return (
    routingFailed ||
    !suggestion?.intent ||
    suggestion.intent.confidence < CONFIDENT_THRESHOLD ||
    !!decision.alternative
  );
}
