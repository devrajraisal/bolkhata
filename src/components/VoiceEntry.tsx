import { useRef, useState } from "react";
import type { LedgerEntry } from "../data/sampleData";
import { parseSale, type ParsedSale } from "../lib/parser";
import { newConversationId, traceParseOutcome } from "../lib/sentry";

// Minimal Web Speech API typing (not in lib.dom for all browsers).
type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: { results: { [i: number]: { [j: number]: { transcript: string } } } }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

function getRecognition(): SpeechRecognitionLike | null {
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  return Ctor ? new Ctor() : null;
}

export function VoiceEntry({ onAdd }: { onAdd: (entry: LedgerEntry) => void }) {
  const [sentence, setSentence] = useState("");
  const [listening, setListening] = useState(false);
  const [lang, setLang] = useState<"ur-PK" | "en-PK">("ur-PK");
  const [pending, setPending] = useState<ParsedSale | null>(null);
  const [error, setError] = useState("");
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const conversationRef = useRef("");
  const originalRef = useRef<ParsedSale | null>(null);
  const speechSupported = typeof window !== "undefined" && getRecognition() !== null;

  function parse(text: string) {
    conversationRef.current = newConversationId();
    const result = parseSale(text, conversationRef.current);
    if (!result) {
      traceParseOutcome(conversationRef.current, "unparsed");
      setPending(null);
      setError(
        "Samajh nahi aaya — customer ka naam aur amount bolo, jaise: \"Ali ne 500 ki cheeni li, udhar\". Ya neeche type kar do.",
      );
      return;
    }
    setError("");
    originalRef.current = result;
    setPending(result);
  }

  function startListening() {
    const recognition = getRecognition();
    if (!recognition) return;
    recognitionRef.current = recognition;
    recognition.lang = lang;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setSentence(transcript);
      parse(transcript);
    };
    recognition.onerror = () => {
      setListening(false);
      setError("Mic se sunai nahi diya — dobara try karo ya type kar do.");
    };
    recognition.onend = () => setListening(false);
    setError("");
    setListening(true);
    recognition.start();
  }

  function confirm() {
    if (!pending) return;
    const original = originalRef.current;
    const editedFields = original
      ? (["customer", "detail", "amount", "status"] as const).filter(
          (field) => pending[field] !== original[field],
        )
      : [];
    traceParseOutcome(
      conversationRef.current,
      editedFields.length > 0 ? "edited" : "accepted",
      [...editedFields],
    );
    onAdd({
      id: `e-${Date.now()}`,
      customer: pending.customer.trim(),
      detail: pending.detail.trim() || "Sale",
      amount: pending.amount,
      status: pending.status,
      createdAt: new Date().toISOString(),
    });
    setPending(null);
    setSentence("");
  }

  return (
    <section className="card" aria-label="Bol ke likho (voice entry)">
      <h2>Bol ke likho</h2>
      <p className="muted small">
        Bolo: "Ali ne 500 ki cheeni li, udhar likh do" — BolKhata khud likh dega.
        Save se pehle confirm screen aayegi; galat ho to wahin theek kar lo.
      </p>
      <div className="row" role="group" aria-label="Voice language">
        <button
          type="button"
          className={lang === "ur-PK" ? "chip active" : "chip"}
          onClick={() => setLang("ur-PK")}
        >
          Urdu
        </button>
        <button
          type="button"
          className={lang === "en-PK" ? "chip active" : "chip"}
          onClick={() => setLang("en-PK")}
        >
          English
        </button>
      </div>
      {speechSupported ? (
        <button
          type="button"
          className="primary"
          onClick={listening ? () => recognitionRef.current?.stop() : startListening}
        >
          {listening ? "Sun raha hoon… rokne ke liye tap karo" : "Mic dabao aur bolo"}
        </button>
      ) : (
        <p className="muted small">
          Is browser mein mic support nahi — neeche bol ke likhne wala sentence type kar do, wohi kaam hoga.
        </p>
      )}
      <label>
        Ya sentence type karo
        <input
          value={sentence}
          onChange={(e) => setSentence(e.target.value)}
          placeholder="Ali ne 500 ki cheeni li, udhar"
          autoComplete="off"
        />
      </label>
      <button type="button" className="primary" onClick={() => parse(sentence)}>
        Ledger mein likho
      </button>
      {error && (
        <p className="small" role="alert">
          {error}
        </p>
      )}
      {pending && (
        <div className="confirm" aria-label="Confirm entry">
          <h3>Confirm karo — ye likhoon?</h3>
          <label>
            Customer
            <input
              value={pending.customer}
              onChange={(e) => setPending({ ...pending, customer: e.target.value })}
            />
          </label>
          <label>
            Item
            <input
              value={pending.detail}
              onChange={(e) => setPending({ ...pending, detail: e.target.value })}
            />
          </label>
          <label>
            Amount (Rs)
            <input
              value={String(pending.amount)}
              inputMode="numeric"
              onChange={(e) =>
                setPending({ ...pending, amount: Number(e.target.value.replace(/[^\d]/g, "")) || 0 })
              }
            />
          </label>
          <div className="row" role="group" aria-label="Paid or credit">
            <button
              type="button"
              className={pending.status === "credit" ? "chip active" : "chip"}
              onClick={() => setPending({ ...pending, status: "credit" })}
            >
              Udhar (credit)
            </button>
            <button
              type="button"
              className={pending.status === "paid" ? "chip active" : "chip"}
              onClick={() => setPending({ ...pending, status: "paid" })}
            >
              Paid
            </button>
          </div>
          <div className="row">
            <button type="button" className="primary" onClick={confirm}>
              Save karo
            </button>
            <button
              type="button"
              className="chip"
              onClick={() => {
                traceParseOutcome(conversationRef.current, "rejected");
                setPending(null);
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
