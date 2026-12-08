import { useState } from "react";

export default function ContactPage() {
  const [f, setF] = useState({ name: "", email: "", message: "" });
  const [sent, setSent] = useState(false);
  const on = (e) => setF({ ...f, [e.target.name]: e.target.value });

  return (
    <>
      <header className="pghead"><div className="wrap"><h1>Contact us</h1><p>Questions about an appointment? Write to the front desk.</p></div></header>
      <section className="sect"><div className="wrap contact-grid">
        <div className="info-box">
          <h3>Front desk</h3>
          <p>Daily, 09:00 to 13:00</p>
          <p>desk@medislot.example</p>
          <p>Emergencies: please go to the nearest hospital or call your local emergency number.</p>
        </div>
        <div className="panel">
          {sent ? (
            <p className="success">Thanks, {f.name}. Your message is noted and the front desk will reply to {f.email}.</p>
          ) : (
            <form className="form" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
              <label>Name<input name="name" value={f.name} onChange={on} required /></label>
              <label>Email<input type="email" name="email" value={f.email} onChange={on} required /></label>
              <label>Message<textarea name="message" rows="5" value={f.message} onChange={on} required /></label>
              <button className="btn">Send message</button>
            </form>
          )}
        </div>
      </div></section>
    </>
  );
}
