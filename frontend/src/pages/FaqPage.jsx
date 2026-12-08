import { useState } from "react";
import { Link } from "react-router-dom";
import { FAQS } from "../data.js";

export default function FaqPage() {
  const [open, setOpen] = useState(0);
  return (
    <>
      <header className="pghead"><div className="wrap"><h1>Frequently asked questions</h1><p>Quick answers about booking, fees and visits.</p></div></header>
      <section className="sect"><div className="wrap narrow-text">
        {FAQS.map(([q, a], i) => (
          <div key={q} className={`faq ${open === i ? "open" : ""}`}>
            <button aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
              {q}<span className="plus" />
            </button>
            <div className="faq-a"><div><p>{a}</p></div></div>
          </div>
        ))}
        <p className="center">Still stuck? <Link to="/contact">Contact us</Link></p>
      </div></section>
    </>
  );
}
