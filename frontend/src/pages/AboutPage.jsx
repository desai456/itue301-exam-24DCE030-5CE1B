import Reveal from "../components/Reveal.jsx";
import Tilt from "../components/Tilt.jsx";

const VALUES = [
  ["Fair", "One doctor, one slot, one patient. Nobody is turned away at the door because of a clash."],
  ["Clear", "Plain statuses, plain fees and plain error messages, so patients always know what happens next."],
  ["Quick", "Frequently read data is served from memory, and slow work happens in the background."],
];

export default function AboutPage() {
  return (
    <>
      <header className="pghead"><div className="wrap"><h1>About MediSlot</h1><p>Why we replaced the phone and the paper register.</p></div></header>
      <section className="sect"><div className="wrap narrow-text">
        <Reveal>
          <p className="big">
            MediSlot began with a simple problem: a busy clinic took bookings by phone, wrote them in a register,
            and sometimes gave two patients the same doctor and time. Patients could not check their own bookings,
            and the doctor list crawled during the morning rush.
          </p>
        </Reveal>
        <Reveal><p>So we built a web platform where patients book and track appointments, doctors move patients through the visit, and the busiest pages stay fast.</p></Reveal>
        <div className="cards3 vals">
          {VALUES.map(([t, p], i) => (
            <Reveal key={t} delay={i * 120}><Tilt className="fcard"><h3>{t}</h3><p>{p}</p></Tilt></Reveal>
          ))}
        </div>
        <Reveal>
          <div className="info-box">
            <h3>Under the hood</h3>
            <p>React with Vite on the front, Express and MongoDB on the back. Passwords are hashed with bcrypt, sessions use short-lived JWTs, and role checks protect every sensitive route.</p>
          </div>
        </Reveal>
      </div></section>
    </>
  );
}
