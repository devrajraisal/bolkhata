import { useMemo, useState } from "react";
import { demoEntries, type LedgerEntry } from "../data/sampleData";
import { EntryForm } from "../components/EntryForm";
import { LedgerList } from "../components/LedgerList";
import { VoiceEntry } from "../components/VoiceEntry";

export function Home() {
  const [entries, setEntries] = useState<LedgerEntry[]>(demoEntries);
  const totalDue = useMemo(
    () =>
      entries
        .filter((e) => e.status === "credit")
        .reduce((sum, e) => sum + e.amount, 0),
    [entries],
  );

  return (
    <main>
      <VoiceEntry onAdd={(entry) => setEntries((prev) => [entry, ...prev])} />
      <EntryForm onAdd={(entry) => setEntries((prev) => [entry, ...prev])} />
      <section className="card" aria-label="Ledger">
        <div className="row between">
          <h2>Ledger</h2>
          <div className="total">
            Total udhar: Rs {totalDue.toLocaleString("en-PK")}
          </div>
        </div>
        <LedgerList entries={entries} />
      </section>
    </main>
  );
}
