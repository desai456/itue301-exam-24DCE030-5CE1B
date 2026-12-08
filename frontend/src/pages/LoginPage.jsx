import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import Tilt from "../components/Tilt.jsx";
import Reveal from "../components/Reveal.jsx";
import Counter from "../components/Counter.jsx";
import ChatDemo from "../components/ChatDemo.jsx";
import { FEATURES } from "../data.js";

export default function LoginPage() {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (mode === "register") await api("/auth/register", { method: "POST", body: form });
      const json = await api("/auth/login", {
        method: "POST",
        body: { email: form.email, password: form.password },
      });
      const data = json.data || json;
      login(data.token, data.user);
      const userRole = data.user?.role;
      navigate(userRole === "doctor" ? "/doctor" : userRole === "admin" ? "/admin" : "/my-appointments");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <section className="hero">
        <div className="orb o1" /><div className="orb o2" />
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <p className="kicker">For multi-speciality clinics</p>
            <h1>Book the doctor. Keep the slot. Skip the register.</h1>
            <p className="lead">
              MediSlot gives every patient a clear booking, a tracked visit and a fair fee, and gives doctors a
              queue that moves in the right order.
            </p>
            <div className="cta-row">
              <Link to="/how-it-works" className="btn btn-sm btn-light">See how it works</Link>
              <Link to="/doctors" className="link-light">Meet the doctors</Link>
            </div>
            <ChatDemo />
          </div>

          <Tilt className="auth-tilt">
            <div className="auth">
              {token ? (
                <>
                  <h2>You’re logged in</h2>
                  <p className="state">Pick up where you left off.</p>
                  {role === "admin" ? (
                    <Link to="/admin" className="btn">Open admin dashboard</Link>
                  ) : role === "doctor" ? (
                    <Link to="/doctor" className="btn">Open doctor panel</Link>
                  ) : (
                    <>
                      <Link to="/book" className="btn">Book an appointment</Link>
                      <Link to="/my-appointments" className="link-btn">View my appointments</Link>
                    </>
                  )}
                </>
              ) : (
                <>
                  <h2>{mode === "login" ? "Welcome back" : "Create your account"}</h2>
                  <form onSubmit={handleSubmit} className="form">
                    {mode === "register" && (
                      <>
                        <label>Full name<input name="name" value={form.name} onChange={onChange} required /></label>
                        <label>Phone (10 digits)<input name="phone" value={form.phone} onChange={onChange} pattern="[0-9]{10}" required /></label>
                      </>
                    )}
                    <label>Email<input type="email" name="email" value={form.email} onChange={onChange} required /></label>
                    <label>Password<input type="password" name="password" value={form.password} onChange={onChange} minLength={6} required /></label>
                    {error && <p className="error">{error}</p>}
                    <button type="submit" className="btn" disabled={loading}>
                      {loading ? "Please wait…" : mode === "login" ? "Log in" : "Register and log in"}
                    </button>
                  </form>
                  <button type="button" className="link-btn" onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}>
                    {mode === "login" ? "New patient? Create an account" : "Already registered? Log in"}
                  </button>
                </>
              )}
            </div>
          </Tilt>
        </div>
      </section>

      <section className="stats">
        <div className="wrap stats-grid">
          <div><b><Counter to={8} /></b><span>slots every day</span></div>
          <div><b><Counter to={80} suffix="%" /></b><span>fee for video visits</span></div>
          <div><b><Counter to={60} suffix="s" /></b><span>doctor list cache</span></div>
          <div><b><Counter to={0} /></b><span>double-bookings allowed</span></div>
        </div>
      </section>

      <section className="sect">
        <div className="wrap">
          <h2 className="sect-title">Everything the front desk used to do by hand</h2>
          <div className="cards3">
            {FEATURES.slice(0, 3).map((f, i) => (
              <Reveal key={f.title} delay={i * 120}>
                <Tilt className="fcard"><span className="ico">{f.icon}</span><h3>{f.title}</h3><p>{f.text}</p></Tilt>
              </Reveal>
            ))}
          </div>
          <p className="center"><Link to="/features" className="btn btn-sm">All features</Link></p>
        </div>
      </section>
    </>
  );
}
