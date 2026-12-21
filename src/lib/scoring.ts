// Transparent follow-up ranking: overdue days matter most, then amount,
// then how many separate udhar entries are open. The reason is shown in
// plain words next to every name — no black box.
import type { CustomerDue } from "./ledgerStore";

export function dueScore(due: CustomerDue): number {
  return due.oldestDays * 10 + due.total / 100 + due.count * 5;
}

export function rankDues(dues: CustomerDue[]): CustomerDue[] {
  return [...dues].sort((a, b) => dueScore(b) - dueScore(a));
}

export function followUpReason(due: CustomerDue): string {
  const parts: string[] = [];
  if (due.oldestDays >= 7)
    parts.push(`${due.oldestDays} din purana udhar — pehle yaad dilao`);
  else if (due.oldestDays >= 1)
    parts.push(`${due.oldestDays} din se baqi hai`);
  else parts.push("Aaj ka udhar hai");
  if (due.total >= 1000) parts.push("raqam bari hai");
  if (due.count > 1) parts.push(`${due.count} entries khuli hain`);
  return parts.join(" · ");
}

export function reminderMessage(due: CustomerDue): string {
  return (
    `Assalam-o-Alaikum ${due.customer} bhai, umeed hai aap khairiyat se hain. ` +
    `Hamari dukaan par aap ke Rs ${due.total.toLocaleString("en-PK")} udhar baqi hain` +
    (due.oldestDays >= 1 ? ` (${due.oldestDays} din se)` : "") +
    `. Jab sahulat ho, ada kar dijiye ga. Shukriya!`
  );
}

export function whatsappShareUrl(due: CustomerDue): string {
  return `https://wa.me/?text=${encodeURIComponent(reminderMessage(due))}`;
}
