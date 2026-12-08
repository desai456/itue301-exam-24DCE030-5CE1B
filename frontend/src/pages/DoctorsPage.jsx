import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, unwrap } from "../api.js";
import { FALLBACK_DOCTORS } from "../data.js";

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const [spec, setSpec] = useState("All");
  const [flipped, setFlipped] = useState(null);

  useEffect(() => {
    api("/doctors")
      .then((j) => setDoctors(unwrap(j)))
      .catch(() => { setDoctors(FALLBACK_DOCTORS); setOffline(true); })
      .finally(() => setLoading(false));
  }, []);

  const specs = ["All", ...new Set(doctors.map((d) => d.specialization))];
  const list = doctors.filter((d) => spec === "All" || d.specialization === spec);

  return (
    <>
      <header className="pghead"><div className="wrap"><h1>Our doctors</h1><p>Tap a card to flip it and see fees.</p></div></header>
      <section className="sect"><div className="wrap">
        {loading && <p className="state">Loading doctors…</p>}
        {offline && <p className="note">Showing sample doctors because the server could not be reached.</p>}
        <div className="chips">
          {specs.map((s) => (
            <button key={s} className={`chip ${s === spec ? "on" : ""}`} onClick={() => setSpec(s)}>{s}</button>
          ))}
        </div>
        <div className="docs">
          {list.map((d) => (
            <button key={d._id} className={`flipcard ${flipped === d._id ? "on" : ""} ${d.isAvailable ? "" : "off"}`}
              onClick={() => setFlipped(flipped === d._id ? null : d._id)}>
              <span className="face front">
                <span className="av">{d.name.replace("Dr. ", "").split(" ").map((w) => w[0]).join("")}</span>
                <strong>{d.name}</strong>
                <em>{d.specialization}</em>
                <small className={d.isAvailable ? "ok" : "no"}>{d.isAvailable ? "Available" : "Unavailable"}</small>
              </span>
              <span className="face back">
                <strong>In person ₹{d.consultationFee}</strong>
                <strong>Video ₹{Math.round(d.consultationFee * 0.8)}</strong>
                {d.isAvailable
                  ? <Link to="/book" className="btn btn-sm btn-light" onClick={(e) => e.stopPropagation()}>Book now</Link>
                  : <small>Not taking appointments</small>}
              </span>
            </button>
          ))}
        </div>
      </div></section>
    </>
  );
}
