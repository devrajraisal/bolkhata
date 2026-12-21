// Sentry agent tracing for the BolKhata parser (DEV Sentry Challenge).
// The DSN comes from the environment only (VITE_SENTRY_DSN) — no keys in
// the repo. Without a DSN every helper is a no-op, so the offline ledger
// keeps working exactly as before.
import * as Sentry from "@sentry/react";
import type { ParsedSale } from "./parser";

const dsn = import.meta.env.VITE_SENTRY_DSN as string | undefined;

export function initSentry() {
  if (!dsn) return;
  Sentry.init({
    dsn,
    tracesSampleRate: 1.0,
    // Agent tracing reads gen_ai spans; keep default integrations lean.
    integrations: [Sentry.browserTracingIntegration()],
    environment: import.meta.env.MODE,
  });
}

export type ParseOutcome = "accepted" | "edited" | "rejected" | "unparsed";

// One conversation id per spoken sentence, so the parse span and the
// shopkeeper's confirm-screen decision land in the same Sentry trace story.
export function newConversationId(): string {
  return `bk-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function traceParse(
  text: string,
  conversationId: string,
  run: () => ParsedSale | null,
): ParsedSale | null {
  if (!dsn) return run();
  return Sentry.startSpan(
    {
      name: "bolkhata.parse_sale",
      op: "gen_ai.invoke_agent",
      attributes: {
        "gen_ai.system": "bolkhata-rule-parser",
        "gen_ai.operation.name": "invoke_agent",
        "gen_ai.conversation.id": conversationId,
        "gen_ai.agent.name": "BolKhata Roman Urdu Parser",
        "bolkhata.input.chars": text.length,
        "bolkhata.input.words": text.trim().split(/\s+/).filter(Boolean).length,
      },
    },
    (span) => {
      const started = performance.now();
      const result = run();
      span.setAttribute("bolkhata.parse.ms", Math.round(performance.now() - started));
      span.setAttribute("bolkhata.parse.matched", result !== null);
      if (result) {
        span.setAttribute("bolkhata.parse.status", result.status);
        span.setAttribute("bolkhata.parse.amount", result.amount);
      }
      return result;
    },
  );
}

export function traceParseOutcome(
  conversationId: string,
  outcome: ParseOutcome,
  editedFields: string[] = [],
) {
  if (!dsn) return;
  Sentry.startSpan(
    {
      name: "bolkhata.parse_outcome",
      op: "gen_ai.execute_tool",
      attributes: {
        "gen_ai.conversation.id": conversationId,
        "gen_ai.tool.name": "confirm_screen",
        "bolkhata.outcome": outcome,
        "bolkhata.edited_fields": editedFields.join(","),
      },
    },
    () => undefined,
  );
}
