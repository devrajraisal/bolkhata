# BolKhata — Speak the sale, BolKhata writes the ledger

A voice-first bookkeeping assistant for small shops in Pakistan. The shopkeeper speaks
or types a sale in Roman Urdu or English; BolKhata parses it into customer, items,
amount and paid/credit status, shows a one-tap confirm screen, and saves only after
confirmation. It tracks dues per customer and ranks follow-ups with a transparent
score plus a ready WhatsApp reminder draft.

**Live demo:** https://bolkhata-blue.vercel.app
**Devpost:** https://devpost.com/software/bolkhata-ew0sn2
**Built at:** ForgeHacks December 2026 (AI for Social Good track), solo by Devraj Raisal.
Build window: 20 Dec 2026 22:00 PKT to 27 Dec 2026 22:00 PKT. Hour 1 (20 Dec) ships the ledger skeleton; the same night adds voice entry (below).

## Try it in 30 seconds
1. Open the live demo (sample data loads automatically, labelled DEMO).
2. Type a sale: customer name + amount, choose Udhar or Paid, tap Add to ledger.
3. Tap the mic (or type the sentence) and say "Ali ne 500 ki cheeni li, udhar likh do", check the confirm card, save.
4. Open Follow-ups: dues are ranked (oldest udhar first) with a plain-words reason and a ready WhatsApp reminder. Tap WhatsApp, pick the customer, send. Tap "Ada ho gaya" when paid.

## How it works
- Speech: Web Speech API (Urdu/English toggle) with a typed-sentence fallback on the same screen.
- Parsing: offline rule-based Roman Urdu/English parser (customer, item, amount incl. number words like "panch sau", udhar/paid) — runs on-device, no network or API key needed.
- Trust: nothing saves without human confirmation; every field is one-tap editable.
- Follow-up score: overdue days ×10 + amount/100 + open entries ×5, shown in plain words next to every name. Entries persist on-device (localStorage); nothing leaves the browser.

## The problem
Millions of small shops in Pakistan and similar markets run customer credit on paper notebooks. Entries get lost, totals are wrong, and chasing dues is awkward and slow. Existing accounting apps assume English fluency, typing speed, and accounting vocabulary — exactly what a busy shopkeeper does not have at the counter.

## What was built during ForgeHacks
20 Dec 2026: React + TypeScript + Vite shell, ledger list with DEMO rows, typed sale entry, routing, public repo and live deploy (Hour 1), then voice entry the same night — Web Speech API mic with Urdu/English toggle, offline Roman Urdu parser, and a confirm-before-save card. 21 Dec 2026: per-customer dues with transparent ranking, WhatsApp reminder drafts, mark-as-paid, and on-device persistence. The underlying ledger data model and scoring approach were adapted from Khata Agent, an earlier demo by the same author; the voice-first entry flow, dues view and WhatsApp share in this repo are new this week. The commit history shows the build day by day.

## Week plan
- 20 Dec: repo + ledger skeleton + typed entry (Hour 1, hard stop 23:30 PKT)
- 21 Dec: MUET trip day — parser evening only if energy allows
- 22 Dec: voice entry (Web Speech API) + Roman Urdu input handling
- 23 Dec: dues view + WhatsApp share
- 24 Dec: polish + demo data + screenshots
- 25 Dec: demo video (≤3 min) + Devpost story
- 27 Dec: submit by 20:00 PKT

## Tomorrow (21 Dec) — 3 tasks
1. MUET trip first (6:30 AM bus): MOI, transcripts, referees. Send photos of stamped papers the same day.
2. Evening only, if energy allows: 30-min ledger logic (per-customer balances from entries).
3. No parser marathon tonight after the bus day. Parser pass bar (12/15 sentences) moves to 22 Dec with voice.

## Run locally
npm install && npm run dev

## Tech
React + TypeScript (Vite) + react-router-dom. Runs in the browser; demo data is labelled DEMO. No customer data leaves the device in this hackathon build.

## About the builder
Devraj Raisal — final-year Software Engineering student, MUET SZAB Khairpur, Pakistan. I build software for shops that still run on paper. Portfolio: https://devrajraisal.dev · GitHub: https://github.com/devrajraisal

## License
MIT
