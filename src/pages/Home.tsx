import { useMemo } from "react";
import { Link } from "react-router-dom";
import { EntryForm } from "../components/EntryForm";
import { LedgerList } from "../components/LedgerList";
import { VoiceEntry } from "../components/VoiceEntry";
import { customerDues, useLedger } from "../lib/ledgerStore";
import { rankDues } from "../lib/scoring";

export function Home() {
  const { entries, addEntry, markPaid, resetDemo } = useLedger();
  const totalDue = useMemo(
    () =>
      entries
        .filter((e) => e.status === "credit")
        .reduce((sum, e) => sum + e.amount, 0),
    [entries],
  );
  const topDues = useMemo(
    () => rankDues(customerDues(entries)).slice(0, 3),
    [entries],
  );

  return (
    <main>
      <VoiceEntry onAdd={addEntry} />
      <EntryForm onAdd={addEntry} />
      {topDues.length > 0 ? (
        <section className="card" aria-label="Top dues">
          <div className="row between">
            <h2>Sab se pehle yaad dilayen</h2>
            <Link to="/follow-ups">Poori list</Link>
          </div>
          <ul className="ledger">
            {topDues.map((due) => (
              <li key={due.customer} className="ledger-row">
                <div>
                  <strong>{due.customer}</strong>
                  {due.demo ? <span className="badge">DEMO</span> : null}
                  <div className="muted small">
                    {due.oldestDays >= 1
                      ? `${due.oldestDays} din se baqi`
                      : "Aaj ka udhar"}
                  </div>
                </div>
                <div className="amount">
                  Rs {due.total.toLocaleString("en-PK")}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <section className="card" aria-label="Ledger">
        <div className="row between">
          <h2>Ledger</h2>
          <div className="total">
            Total udhar: Rs {totalDue.toLocaleString("en-PK")}
          </div>
        </div>
        <LedgerList entries={entries} onMarkPaid={markPaid} />
        <button type="button" className="chip" onClick={resetDemo}>
          Demo data dobara load karein
        </button>
      </section>
    </main>
  );
}
