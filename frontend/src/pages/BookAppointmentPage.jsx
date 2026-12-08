import { useEffect, useState } from "react";
import { api, unwrap } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useNavigate } from "react-router-dom";

const SLOTS = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30"];

export default function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState("");
  const [timeSlot, setTimeSlot] = useState(SLOTS[0]);
  const [visitType, setVisitType] = useState("in-person");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [bookedNo, setBookedNo] = useState("");

  useEffect(() => {
    api("/doctors")
      .then((json) => setDoctors(unwrap(json)))
      .catch((err) => setError(err.message))
      .finally(() => setLoadingDoctors(false));
  }, []);

  // Derived during render (NOT stored in state)
  const selectedDoctor = doctors.find((d) => d._id === doctorId);
  const payableFee = selectedDoctor
    ? Math.round(
        visitType === "video" ? selectedDoctor.consultationFee * 0.8 : selectedDoctor.consultationFee
      )
    : 0;

  const today = new Date().toISOString().split("T")[0];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBookedNo("");
    setSubmitting(true);
    try {
      const json = await api("/appointments", {
        method: "POST",
        token,
        body: { doctorId, date, timeSlot, visitType },
      });
      const data = unwrap(json);
      setBookedNo(data.appointmentNo);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate("/");
        return;
      }
      setError(err.message); // e.g. 409 "slot already taken"
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="panel narrow">
      <h1>Book an appointment</h1>
      {loadingDoctors ? (
        <p className="state">Loading doctors…</p>
      ) : (
        <form onSubmit={handleSubmit} className="form">
          <label>
            Doctor
            <select value={doctorId} onChange={(e) => setDoctorId(e.target.value)} required>
              <option value="">Select a doctor</option>
              {doctors.map((d) => (
                <option key={d._id} value={d._id} disabled={!d.isAvailable}>
                  {d.name} · {d.specialization} · ₹{d.consultationFee}
                  {!d.isAvailable ? " (unavailable)" : ""}
                </option>
              ))}
            </select>
          </label>

          <label>
            Date
            <input
              type="date"
              min={today}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </label>

          <label>
            Time slot
            <select value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)}>
              {SLOTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>

          <fieldset>
            <legend>Visit type</legend>
            {["in-person", "video"].map((t) => (
              <label key={t} className="radio">
                <input
                  type="radio"
                  name="visitType"
                  value={t}
                  checked={visitType === t}
                  onChange={(e) => setVisitType(e.target.value)}
                />
                {t}
              </label>
            ))}
          </fieldset>

          <p className="fee">Payable fee: ₹{selectedDoctor ? payableFee : "___"}</p>

          {error && <p className="error">{error}</p>}
          {bookedNo && (
            <p className="success">
              Appointment booked. Your appointment number is <strong>{bookedNo}</strong>.
            </p>
          )}

          <button className="btn" disabled={submitting || !doctorId}>
            {submitting ? "Booking…" : "Book appointment"}
          </button>
        </form>
      )}
    </section>
  );
}
