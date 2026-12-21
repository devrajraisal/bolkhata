// Rule-based Roman Urdu / English sale parser (offline-safe, no network).
// Understands counter speech like:
//   "Ali ne 500 ki cheeni li, udhar likh do"
//   "Ahmed 300 rupees chai patti paid"
//   "Fatima ko 2 kilo atta 450 udhar"
// Returns null when no amount or no customer can be found, so the UI can
// ask the shopkeeper to type instead of guessing.
import type { ParsedSale } from "./parser";

const NUMBER_WORDS: Record<string, number> = {
  ek: 1, do: 2, teen: 3, char: 4, paanch: 5, panch: 5, chhe: 6, saat: 7,
  aath: 8, nau: 9, das: 10, bees: 20, tees: 30, chalees: 40, pachaas: 50,
  saath: 60, sattar: 70, assi: 80, nabbe: 90,
};

const PAID_WORDS = [
  "paid", "cash", "naqd", "nagad", "de diye", "de diya", "mil gaye", "mil gaya",
  "diye", "diya", // standalone past tense: "400 diye" = paid 400
  // Repayments are money coming back, not a new credit sale.
  "wapas", "wapis", "ada kar", "ada kiye", "jama kar", "jama kiye",
];

// Words that are grammar, not customer names or items.
const STOPWORDS = new Set([
  "ne", "ko", "ki", "ka", "ke", "li", "liya", "liye", "hai", "hain", "do",
  "likh", "likhdo", "udhar", "udhaar", "credit", "paid", "cash", "naqd",
  "nagad", "rupees", "rupee", "rupay", "rs", "pkr", "aur", "bhi", "mein",
  "par", "se", "wala", "wali", "kilo", "kg", "gram", "liter", "litre",
  "packet", "dozen", "adad", "baad", "baqi", "de", "diye", "diya", "mil",
  "gaye", "gaya", "khaate", "khate", "the", "a", "an", "for", "of",
  // Future-tense and filler words that used to leak into the item detail
  // ("kal dega" -> detail "Kal dega") and a bare "bill" that used to be
  // misread as a customer name.
  "kal", "dega", "degi", "kar", "di", "kiye", "kiya", "wapas", "wapis",
  "ada", "jama", "bill",
]);

function extractAmount(text: string): { amount: number; rest: string } | null {
  // Plain digits: "500", "1,200", "Rs 450". Skip quantities ("2 kilo",
  // "3 packet") — the amount is the money figure, usually the largest
  // remaining number.
  const matches = [...text.matchAll(/(\d[\d,]*)\s*(kilo|kg|gram|liter|litre|packet|dozen|adad)?/g)];
  const money = matches.filter((m) => !m[2]);
  if (money.length > 0) {
    // Partial payment ("1200 ka bill, 400 diye"): two money figures plus a
    // paid word means the smaller figure is what actually changed hands.
    const isPartialPayment =
      money.length >= 2 && PAID_WORDS.some((w) => text.includes(w));
    const best = money.reduce((a, b) => {
      const av = Number(a[1].replace(/,/g, ""));
      const bv = Number(b[1].replace(/,/g, ""));
      return isPartialPayment ? (bv < av ? b : a) : bv > av ? b : a;
    });
    const amount = Number(best[1].replace(/,/g, ""));
    if (amount > 0) {
      // Remove every money figure so a leftover total cannot leak into the
      // customer or detail.
      let rest = text;
      for (const m of money) rest = rest.replace(m[0], " ");
      return { amount, rest };
    }
  }
  // Number words: "panch sau" = 500, "do hazaar" = 2000, "pachaas" = 50.
  const words = text.split(/\s+/);
  let total = 0;
  let found = false;
  const kept: string[] = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const next = words[i + 1];
    if (NUMBER_WORDS[w] !== undefined && (next === "sau" || next === "so")) {
      total += NUMBER_WORDS[w] * 100;
      found = true;
      i++;
    } else if (NUMBER_WORDS[w] !== undefined && (next === "hazaar" || next === "hazar")) {
      total += NUMBER_WORDS[w] * 1000;
      found = true;
      i++;
    } else if (w === "sau" || w === "so") {
      total += 100;
      found = true;
    } else if (w === "hazaar" || w === "hazar") {
      total += 1000;
      found = true;
    } else if (NUMBER_WORDS[w] !== undefined) {
      total += NUMBER_WORDS[w];
      found = true;
    } else {
      kept.push(w);
    }
  }
  if (found && total > 0) return { amount: total, rest: kept.join(" ") };
  return null;
}

export function fallbackParseSale(raw: string): ParsedSale | null {
  const text = raw.trim().toLowerCase().replace(/[.,!?;:]/g, " ");
  if (!text) return null;

  const amountResult = extractAmount(text);
  if (!amountResult) return null;

  const status: "credit" | "paid" = PAID_WORDS.some((w) => text.includes(w))
    ? "paid"
    : "credit"; // default at a khata counter: udhar

  // Customer: token before "ne"/"ko", else first word that is not grammar.
  const words = amountResult.rest.split(/\s+/).filter(Boolean);
  let customer = "";
  const neIdx = words.findIndex((w) => w === "ne" || w === "ko");
  if (neIdx > 0) {
    customer = words[neIdx - 1];
  } else {
    customer = words.find((w) => !STOPWORDS.has(w) && !/^\d+$/.test(w)) ?? "";
  }
  if (!customer) return null;

  // Detail: remaining meaningful words (item words), minus the customer.
  const detailWords = words.filter(
    (w) => w !== customer && !STOPWORDS.has(w) && !/^\d+$/.test(w),
  );
  const detail = detailWords.join(" ").trim() || "Sale";

  const pretty = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  return {
    customer: pretty(customer),
    detail: pretty(detail),
    amount: amountResult.amount,
    status,
  };
}
