import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, unwrap } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import AppointmentCard from "../components/AppointmentCard.jsx";

const STATUSES = ["All", "booked", "checked-in", "in-consultation", "completed", "cancelled"];
const TYPES = ["All", "in-person", "video"];

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [status, setStatus] = useState("All");
  const [type, setType] = useState("All");

  useEffect(() => {
    let ignore = false;
    (async () => {
      try {
        const json = await api("/appointments/my", { token });
        if (!ignore) setAppointments(unwrap(json) || []);
      } catch (err) {
        if (err.status === 401) {
          logout();
          navigate("/");
          return;
        }
        if (!ignore) setError("Unable to load your appointments. Please try again.");
      } finally {
        if (!ignore) setLoading(false);
      }
    })();
    return () => {
      ignore = true;
    };
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleCancel = async (appointmentNo) => {
    const appt = appointments.find((a) => a.appointmentNo === appointmentNo);
    if (!appt) return;
    setActionError("");
    try {
      const json = await api(`/appointments/${appt._id}/cancel`, { method: "PATCH", token });
      const updated = unwrap(json);
      // Update just this appointment from the response (no re-fetch);
      // keep the populated doctor object since the response may not populate it.
      setAppointments((prev) =>
        prev.map((a) =>
          a._id === appt._id
            ? { ...a, ...updated, doctorId: typeof updated.doctorId === "object" ? updated.doctorId : a.doctorId }
            : a
        )
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate("/");
        return;
      }
      setActionError(err.message);
    }
  };

  // Both filters combine on the already-fetched array (no new request)
  const visible = appointments.filter(
    (a) => (status === "All" || a.status === status) && (type === "All" || a.visitType === type)
  );

  return (
    <section>
      <h1>My appointments</h1>

      <div className="filters">
        <label>
          Status
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            {STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label>
          Visit type
          <select value={type} onChange={(e) => setType(e.target.value)}>
            {TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
      </div>

      {actionError && <p className="error">{actionError}</p>}
      {loading && <p className="state">Loading your appointments…</p>}
      {!loading && error && <p className="error">{error}</p>}
      {!loading && !error && visible.length === 0 && (
        <p className="state">No appointments match. Try changing the filters or book a new one.</p>
      )}

      <div className="grid">
        {visible.map((a) => (
          <AppointmentCard
            key={a._id}
            appointmentNo={a.appointmentNo}
            doctorName={a.doctorId?.name || "Doctor"}
            date={a.date}
            timeSlot={a.timeSlot}
            visitType={a.visitType}
            status={a.status}
            fee={a.fee}
            onCancel={handleCancel}
          />
        ))}
      </div>
    </section>
  );
}
