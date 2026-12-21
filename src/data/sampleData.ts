export type LedgerEntry = {
  id: string;
  customer: string;
  detail: string;
  amount: number; // PKR, positive = customer owes the shop
  status: "credit" | "paid";
  createdAt: string;
  demo?: boolean;
};

function daysAgo(days: number): string {
  return new Date(Date.now() - days * 86_400_000).toISOString();
}

// DEMO rows only — clearly labelled in the UI. Dates are relative so the
// follow-up ranking (oldest udhar first) is visible on any day.
export const demoEntries: LedgerEntry[] = [
  {
    id: "demo-1",
    customer: "Ahmed",
    detail: "2 kilo cheeni",
    amount: 300,
    status: "credit",
    createdAt: daysAgo(9),
    demo: true,
  },
  {
    id: "demo-2",
    customer: "Ali",
    detail: "500 ki cheeni",
    amount: 500,
    status: "credit",
    createdAt: daysAgo(3),
    demo: true,
  },
  {
    id: "demo-3",
    customer: "Ali",
    detail: "atta 5 kilo",
    amount: 650,
    status: "credit",
    createdAt: daysAgo(1),
    demo: true,
  },
  {
    id: "demo-4",
    customer: "Fatima",
    detail: "chai patti",
    amount: 250,
    status: "paid",
    createdAt: daysAgo(2),
    demo: true,
  },
];
