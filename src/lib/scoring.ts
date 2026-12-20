// Day 3 (23 Dec): transparent follow-up ranking.
// Score = overdue days + amount + payment behaviour, shown in plain words.
export function followUpReason(overdueDays: number, amount: number): string {
  if (overdueDays >= 7) return `Overdue ${overdueDays} days — remind first`;
  if (amount >= 1000) return "Large amount due";
  return "Recent entry";
}
