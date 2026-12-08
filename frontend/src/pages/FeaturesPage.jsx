import Reveal from "../components/Reveal.jsx";
import Tilt from "../components/Tilt.jsx";
import { FEATURES } from "../data.js";

export default function FeaturesPage() {
  return (
    <>
      <header className="pghead"><div className="wrap"><h1>Features</h1><p>What patients and doctors get from MediSlot.</p></div></header>
      <section className="sect"><div className="wrap cards3">
        {FEATURES.map((f, i) => (
          <Reveal key={f.title} delay={(i % 3) * 120}>
            <Tilt className="fcard"><span className="ico">{f.icon}</span><h3>{f.title}</h3><p>{f.text}</p></Tilt>
          </Reveal>
        ))}
      </div></section>
    </>
  );
}
