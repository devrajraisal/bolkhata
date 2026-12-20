// Day 2 (22 Dec): Roman Urdu / English parsing (LLM structured extraction).
// Hour 1 intentionally ships typed entry only — no parser work tonight.
export type ParsedSale = {
  customer: string;
  detail: string;
  amount: number;
  status: "credit" | "paid";
};

export function parseSale(_text: string): ParsedSale | null {
  return null;
}
