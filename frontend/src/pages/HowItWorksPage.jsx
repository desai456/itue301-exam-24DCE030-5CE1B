import { Link } from "react-router-dom";
import Reveal from "../components/Reveal.jsx";
import { STEPS } from "../data.js";

const SLOTS = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30"];

export default function HowItWorksPage() {
  return (
    <>
      <header className="pghead"><div className="wrap"><h1>How it works</h1><p>From first login to completed visit in four steps.</p></div></header>
      <section className="sect"><div className="wrap">
        <ol className="timeline">
          {STEPS.map((s, i) => (
            <Reveal key={s.title} delay={80}>
              <li><span className="num">{i + 1}</span><div><h3>{s.title}</h3><p>{s.text}</p></div></li>
            </Reveal>
          ))}
        </ol>
        <Reveal>
          <div className="info-box">
            <h3>Daily time slots</h3>
            <div className="slot-row">{SLOTS.map((s) => <span key={s} className="slot-chip">{s}</span>)}</div>
            <h3>Fee rule</h3>
            <p>In-person pays the doctor’s consultation fee. Video pays 80%. Example: a ₹500 doctor costs ₹500 in person and ₹400 on video.</p>
          </div>
        </Reveal>
        <p className="center"><Link to="/book" className="btn">Book your first appointment</Link></p>
      </div></section>
    </>
  );
}
