import type { LedgerEntry } from "../data/sampleData";

export function LedgerList({ entries }: { entries: LedgerEntry[] }) {
  if (entries.length === 0) {
    return (
      <div className="empty">
        <p>No entries yet.</p>
        <p className="muted">Add your first sale above. It takes five seconds.</p>
      </div>
    );
  }
  return (
    <ul className="ledger">
      {entries.map((e) => (
        <li key={e.id} className="ledger-row">
          <div>
            <strong>{e.customer}</strong>
            {e.demo ? <span className="badge">DEMO</span> : null}
            <div className="muted">{e.detail}</div>
          </div>
          <div className="amount">
            <div>Rs {e.amount.toLocaleString("en-PK")}</div>
            <div className={e.status === "credit" ? "credit" : "paid"}>
              {e.status === "credit" ? "Udhar" : "Paid"}
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
