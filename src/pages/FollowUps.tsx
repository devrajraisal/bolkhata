import { useMemo, useState } from "react";
import { customerDues, useLedger } from "../lib/ledgerStore";
import {
  followUpReason,
  rankDues,
  reminderMessage,
  whatsappShareUrl,
} from "../lib/scoring";

export function FollowUps() {
  const { entries, markCustomerPaid } = useLedger();
  const [copied, setCopied] = useState<string | null>(null);
  const dues = useMemo(
    () => rankDues(customerDues(entries)),
    [entries],
  );
  const total = dues.reduce((sum, d) => sum + d.total, 0);

  async function copyMessage(customer: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(customer);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      setCopied(null);
    }
  }

  return (
    <main>
      <section className="card" aria-label="Follow-ups">
        <div className="row between">
          <h2>Follow-ups — kis ko pehle yaad dilayen?</h2>
          <div className="total">
            Kul udhar: Rs {total.toLocaleString("en-PK")}
          </div>
        </div>
        <p className="muted small">
          Tartib (ranking) saaf hai: purana udhar pehle, phir bari raqam, phir
          zyada khuli entries. Har naam ke saath wajah likhi hai. WhatsApp
          button sirf message tayyar karta hai — bhejna aap ke tap par hai,
          khud kuch nahi jata.
        </p>
        {dues.length === 0 ? (
          <div className="empty">
            <p>Koi udhar baqi nahi. Sab hisaab saaf hai.</p>
            <p className="muted">
              Ledger mein udhar add karein, yahan reminder list ban jayegi.
            </p>
          </div>
        ) : (
          <ul className="ledger">
            {dues.map((due, i) => (
              <li key={due.customer} className="due-row">
                <div className="row between">
                  <strong>
                    {i + 1}. {due.customer}
                    {due.demo ? <span className="badge">DEMO</span> : null}
                  </strong>
                  <div className="amount">
                    Rs {due.total.toLocaleString("en-PK")}
                  </div>
                </div>
                <div className="muted small">{followUpReason(due)}</div>
                <p className="reminder">{reminderMessage(due)}</p>
                <div className="row">
                  <a
                    className="primary wa"
                    href={whatsappShareUrl(due)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    WhatsApp par bhejein
                  </a>
                  <button
                    type="button"
                    className="chip"
                    onClick={() =>
                      copyMessage(due.customer, reminderMessage(due))
                    }
                  >
                    {copied === due.customer ? "Copy ho gaya" : "Message copy"}
                  </button>
                  <button
                    type="button"
                    className="chip"
                    onClick={() => markCustomerPaid(due.customer)}
                  >
                    Ada ho gaya
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
