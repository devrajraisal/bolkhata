// Sale parsing entry point.
// Shipped path: the offline rule-based parser (fallbackParser) — it runs
// entirely on the shopkeeper's phone, needs no network and no API key.
// An LLM structured-extraction path can slot in ahead of it later; the
// confirm screen always shows the parsed result before anything saves,
// so a wrong parse can never silently enter the ledger.
import { fallbackParseSale } from "./fallbackParser";

export type ParsedSale = {
  customer: string;
  detail: string;
  amount: number;
  status: "credit" | "paid";
};

export function parseSale(text: string): ParsedSale | null {
  return fallbackParseSale(text);
}
