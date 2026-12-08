import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="foot">
      <div className="wrap foot-grid">
        <div>
          <div className="brand light">Medi<span>Slot</span></div>
          <p>Appointments for multi-speciality clinics, without the paper register.</p>
        </div>
        <div>
          <h4>Explore</h4>
          <Link to="/features">Features</Link>
          <Link to="/how-it-works">How it works</Link>
          <Link to="/doctors">Our doctors</Link>
        </div>
        <div>
          <h4>Help</h4>
          <Link to="/faq">FAQ</Link>
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
        </div>
        <div>
          <h4>Clinic hours</h4>
          <p>Every day<br />09:00 to 13:00 slots<br />Video or in-person</p>
        </div>
      </div>
      <p className="copy">© 2026 MediSlot. Built for ITUE301, CHARUSAT.</p>
    </footer>
  );
}
