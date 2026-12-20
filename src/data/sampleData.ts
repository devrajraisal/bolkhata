export type LedgerEntry = {
  id: string;
  customer: string;
  detail: string;
  amount: number; // PKR, positive = customer owes the shop
  status: "credit" | "paid";
  createdAt: string;
  demo?: boolean;
};

// DEMO rows only — clearly labelled in the UI. Real entries are added by the shopkeeper.
export const demoEntries: LedgerEntry[] = [
  {
    id: "demo-1",
    customer: "Ahmed",
    detail: "2 kilo cheeni",
    amount: 300,
    status: "credit",
    createdAt: "2026-12-20T22:00:00+05:00",
    demo: true,
  },
  {
    id: "demo-2",
    customer: "Ali",
    detail: "500 ki cheeni",
    amount: 500,
    status: "credit",
    createdAt: "2026-12-20T22:00:00+05:00",
    demo: true,
  },
  {
    id: "demo-3",
    customer: "Fatima",
    detail: "chai patti",
    amount: 250,
    status: "paid",
    createdAt: "2026-12-20T22:00:00+05:00",
    demo: true,
  },
];
