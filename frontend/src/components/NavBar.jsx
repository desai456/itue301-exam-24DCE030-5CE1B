import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const INFO = [
  ["/features", "Features"],
  ["/how-it-works", "How it works"],
  ["/doctors", "Doctors"],
  ["/about", "About"],
  ["/faq", "FAQ"],
  ["/contact", "Contact"],
];

export default function NavBar() {
  const { token, role, user, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const cls = (p) => (pathname === p ? "active" : "");
  const displayName = user?.name || role || "User";
  const initial = displayName.replace(/^Dr\.\s*/i, "").charAt(0).toUpperCase() || "U";

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate("/");
  };

  return (
    <header className="nav">
      <div className="nav-in">
        <Link to="/" className="brand" onClick={() => setOpen(false)}>
          <span className="brand-dot" aria-hidden="true" />
          <span className="brand-word">Medi<span>Slot</span></span>
        </Link>
        <button
          className={`burger ${open ? "open" : ""}`}
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <i /><i /><i />
        </button>
        <nav className={open ? "open" : ""} onClick={() => setOpen(false)}>
          {INFO.map(([to, label]) => (
            <Link key={to} to={to} className={cls(to)}>{label}</Link>
          ))}
          <span className="sep" />
          {token ? (
            <>
              <Link to="/book" className={cls("/book")}>Book</Link>
              <Link to="/my-appointments" className={cls("/my-appointments")}>My appointments</Link>
              {role === "doctor" && <Link to="/doctor" className={cls("/doctor")}>Doctor panel</Link>}
              {role === "admin" && <Link to="/admin" className={cls("/admin")}>Admin panel</Link>}
              <span className="who" title={displayName}>
                <span className="who-av" aria-hidden="true">{initial}</span>
                <span className="who-name">{displayName}</span>
              </span>
              <button type="button" className="btn btn-ghost btn-pill" onClick={handleLogout}>Log out</button>
            </>
          ) : (
            <Link to="/" className="btn btn-sm btn-pill">Log in</Link>
          )}
        </nav>
      </div>
    </header>
  );
}
