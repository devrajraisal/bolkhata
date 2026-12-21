import type { LedgerEntry } from "../data/sampleData";

function ageLabel(createdAt: string): string {
  const days = Math.floor(
    (Date.now() - new Date(createdAt).getTime()) / 86_400_000,
  );
  if (days <= 0) return "aaj";
  if (days === 1) return "kal";
  return `${days} din pehle`;
}

export function LedgerList({
  entries,
  onMarkPaid,
}: {
  entries: LedgerEntry[];
  onMarkPaid?: (id: string) => void;
}) {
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
            <div className="muted">
              {e.detail} · {ageLabel(e.createdAt)}
            </div>
            {e.status === "credit" && onMarkPaid ? (
              <button
                type="button"
                className="chip small-chip"
                onClick={() => onMarkPaid(e.id)}
              >
                Ada ho gaya
              </button>
            ) : null}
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
