import { useState } from "react";
import type { LedgerEntry } from "../data/sampleData";

export function EntryForm({
  onAdd,
}: {
  onAdd: (entry: LedgerEntry) => void;
}) {
  const [customer, setCustomer] = useState("");
  const [detail, setDetail] = useState("");
  const [amount, setAmount] = useState("");
  const [status, setStatus] = useState<"credit" | "paid">("credit");

  function submit() {
    const value = Number(amount);
    if (!customer.trim() || !Number.isFinite(value) || value <= 0) return;
    onAdd({
      id: `e-${Date.now()}`,
      customer: customer.trim(),
      detail: detail.trim() || "Sale",
      amount: value,
      status,
      createdAt: new Date().toISOString(),
    });
    setCustomer("");
    setDetail("");
    setAmount("");
    setStatus("credit");
  }

  return (
    <section className="card" aria-label="Add a sale">
      <h2>Add a sale</h2>
      <label>
        Customer name
        <input
          value={customer}
          onChange={(e) => setCustomer(e.target.value)}
          placeholder="e.g. Ahmed"
          autoComplete="off"
        />
      </label>
      <label>
        Item (optional)
        <input
          value={detail}
          onChange={(e) => setDetail(e.target.value)}
          placeholder="e.g. 2 kilo cheeni"
          autoComplete="off"
        />
      </label>
      <label>
        Amount (Rs)
        <input
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="e.g. 300"
          inputMode="numeric"
        />
      </label>
      <div className="row" role="group" aria-label="Paid or credit">
        <button
          type="button"
          className={status === "credit" ? "chip active" : "chip"}
          onClick={() => setStatus("credit")}
        >
          Udhar (credit)
        </button>
        <button
          type="button"
          className={status === "paid" ? "chip active" : "chip"}
          onClick={() => setStatus("paid")}
        >
          Paid
        </button>
      </div>
      <button type="button" className="primary" onClick={submit}>
        Add to ledger
      </button>
      <p className="muted small">
        Ye manual form hai — upar "Bol ke likho" se bol kar bhi entry ho sakti hai.
      </p>
    </section>
  );
}
