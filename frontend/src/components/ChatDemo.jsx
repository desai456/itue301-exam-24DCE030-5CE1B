import { useEffect, useState } from "react";

const MSGS = [
  { me: true, t: "Hi! Book Dr. Mehta tomorrow at 10:00" },
  { t: "That slot is free ✅ In-person ₹800 or video ₹640?" },
  { me: true, t: "Video please" },
  { t: "Booked! Your number is MS1733650012345. A reminder is on its way 🔔" },
];

// Looping sample conversation showing the booking flow
export default function ChatDemo() {
  const [n, setN] = useState(0);
  useEffect(() => {
    const id = setTimeout(() => setN((c) => (c >= MSGS.length ? 0 : c + 1)), n >= MSGS.length ? 3200 : 1500);
    return () => clearTimeout(id);
  }, [n]);
  return (
    <div className="phone" aria-label="Sample booking conversation">
      <div className="phone-top"><span className="live" /> MediSlot assistant <small>sample flow</small></div>
      <div className="chat">
        {MSGS.slice(0, n).map((m, i) => (
          <p key={i} className={`bub ${m.me ? "me" : "bot"}`}>{m.t}</p>
        ))}
        {n < MSGS.length && (
          <p className="bub bot typing"><i /><i /><i /></p>
        )}
      </div>
    </div>
  );
}
