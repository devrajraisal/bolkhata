import { useEffect, useState } from "react";
import { demoEntries, type LedgerEntry } from "../data/sampleData";

const KEY = "bolkhata-entries-v1";

function load(): LedgerEntry[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as LedgerEntry[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // fall through to demo seed
  }
  return demoEntries;
}

// Shared ledger state, persisted on-device. Nothing leaves the browser.
export function useLedger() {
  const [entries, setEntries] = useState<LedgerEntry[]>(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(entries));
    } catch {
      // storage full/blocked: keep working in memory
    }
  }, [entries]);

  const addEntry = (entry: LedgerEntry) =>
    setEntries((prev) => [entry, ...prev]);

  const markPaid = (id: string) =>
    setEntries((prev) =>
      prev.map((e) => (e.id === id ? { ...e, status: "paid" as const } : e)),
    );

  const markCustomerPaid = (customer: string) =>
    setEntries((prev) =>
      prev.map((e) =>
        e.customer.toLowerCase() === customer.toLowerCase() &&
        e.status === "credit"
          ? { ...e, status: "paid" as const }
          : e,
      ),
    );

  const resetDemo = () => setEntries(demoEntries);

  return { entries, addEntry, markPaid, markCustomerPaid, resetDemo };
}

export type CustomerDue = {
  customer: string;
  total: number;
  count: number;
  oldestDays: number;
  latestDetail: string;
  demo: boolean;
};

export function customerDues(entries: LedgerEntry[]): CustomerDue[] {
  const now = Date.now();
  const byCustomer = new Map<string, CustomerDue>();
  for (const e of entries) {
    if (e.status !== "credit") continue;
    const key = e.customer.trim().toLowerCase();
    const days = Math.max(
      0,
      Math.floor((now - new Date(e.createdAt).getTime()) / 86_400_000),
    );
    const existing = byCustomer.get(key);
    if (existing) {
      existing.total += e.amount;
      existing.count += 1;
      existing.oldestDays = Math.max(existing.oldestDays, days);
      existing.demo = existing.demo && Boolean(e.demo);
    } else {
      byCustomer.set(key, {
        customer: e.customer,
        total: e.amount,
        count: 1,
        oldestDays: days,
        latestDetail: e.detail,
        demo: Boolean(e.demo),
      });
    }
  }
  return [...byCustomer.values()];
}
