import { BrowserRouter, NavLink, Route, Routes } from "react-router-dom";
import { Home } from "./pages/Home";
import { FollowUps } from "./pages/FollowUps";

export default function App() {
  return (
    <BrowserRouter>
      <div className="shell">
        <header className="top">
          <div className="brand">BolKhata</div>
          <p className="tagline">Speak the sale, BolKhata writes the ledger.</p>
          <nav className="tabs" aria-label="Main">
            <NavLink to="/" end>
              Ledger
            </NavLink>
            <NavLink to="/follow-ups">Follow-ups</NavLink>
          </nav>
        </header>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/follow-ups" element={<FollowUps />} />
        </Routes>
        <footer className="foot">
          ForgeHacks Dec 2026 · AI for Social Good · Voice entry + dues ranking
          + WhatsApp reminders live. Demo rows are labelled DEMO.
        </footer>
      </div>
    </BrowserRouter>
  );
}
