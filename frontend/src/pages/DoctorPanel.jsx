import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, unwrap } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

const NEXT_STATUS = {
  booked: "checked-in",
  "checked-in": "in-consultation",
  "in-consultation": "completed",
};

const STATUS_COLORS = {
  booked: "#2563eb",
  "checked-in": "#0d9488",
  "in-consultation": "#ea580c",
  completed: "#16a34a",
  cancelled: "#6b7280",
};

function formatDate(value) {
  const d = new Date(value);
  if (isNaN(d)) return "-";
  const dd = String(d.getUTCDate()).padStart(2, "0");
  const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
  return `${dd}/${mm}/${d.getUTCFullYear()}`;
}

// Lazy-loaded page (default export required by React.lazy)
export default function DoctorPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let ignore = false;
    (async () => {
      try {
        const [docRes, apptRes] = await Promise.all([
          api("/doctors"),
          api("/appointments", { token }),
        ]);
        if (!ignore) {
          setDoctors(unwrap(docRes) || []);
          setAppointments(unwrap(apptRes) || []);
        }
      } catch (err) {
        if (err.status === 401) {
          logout();
          navigate("/");
          return;
        }
        if (!ignore) setError(err.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    })();
    return () => {
      ignore = true;
    };
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleToggleAvailability = async (doctor) => {
    setError("");
    setMessage("");
    try {
      const json = await api(`/doctors/${doctor._id}`, {
        method: "PATCH",
        token,
        body: { isAvailable: !doctor.isAvailable },
      });
      const updated = unwrap(json);
      setDoctors((prev) => prev.map((d) => (d._id === doctor._id ? updated : d)));
      setMessage(
        `${updated.name} is now ${updated.isAvailable ? "available" : "unavailable"} (doctor cache invalidated).`
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate("/");
        return;
      }
      setError(err.message);
    }
  };

  const handleAdvanceStatus = async (appt) => {
    const nextStatus = NEXT_STATUS[appt.status];
    if (!nextStatus) return;
    setError("");
    setMessage("");
    try {
      const json = await api(`/appointments/${appt._id}/status`, {
        method: "PATCH",
        token,
        body: { status: nextStatus },
      });
      const updated = unwrap(json);
      setAppointments((prev) =>
        prev.map((a) =>
          a._id === appt._id
            ? {
                ...a,
                ...updated,
                doctorId: typeof updated.doctorId === "object" ? updated.doctorId : a.doctorId,
                patientId: typeof updated.patientId === "object" ? updated.patientId : a.patientId,
              }
            : a
        )
      );
      setMessage(`Appointment ${appt.appointmentNo} moved to "${updated.status}".`);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate("/");
        return;
      }
      setError(err.message);
    }
  };

  return (
    <section className="panel">
      <h1>Doctor panel</h1>
      <p className="state">
        Manage doctor availability and move patient appointments forward: booked → checked-in →
        in-consultation → completed.
      </p>

      {error && <p className="error">{error}</p>}
      {message && <p className="success">{message}</p>}
      {loading && <p className="state">Loading doctor tools…</p>}

      {!loading && (
        <>
          <h2>Doctor availability</h2>
          <div className="grid">
            {doctors.map((d) => (
              <article key={d._id} className="card">
                <div className="card-top">
                  <strong>{d.name}</strong>
                  <span
                    className="pill"
                    style={{ background: d.isAvailable ? "#16a34a" : "#6b7280" }}
                  >
                    {d.isAvailable ? "Available" : "Unavailable"}
                  </span>
                </div>
                <p className="state">
                  {d.specialization} · ₹{d.consultationFee}
                </p>
                <button
                  className="btn btn-sm"
                  onClick={() => handleToggleAvailability(d)}
                >
                  Mark {d.isAvailable ? "Unavailable" : "Available"}
                </button>
              </article>
            ))}
          </div>

          <h2 style={{ marginTop: "28px" }}>Patient queue</h2>
          {appointments.length === 0 ? (
            <p className="state">No appointments scheduled yet.</p>
          ) : (
            <div className="grid">
              {appointments.map((a) => {
                const nextStatus = NEXT_STATUS[a.status];
                return (
                  <article key={a._id} className="card">
                    <div className="card-top">
                      <strong className="appt-no">{a.appointmentNo}</strong>
                      <span
                        className="pill"
                        style={{ background: STATUS_COLORS[a.status] || "#6b7280" }}
                      >
                        {a.status}
                      </span>
                    </div>
                    <h3>{a.patientId?.name || "Patient"}</h3>
                    <dl className="details">
                      <div>
                        <dt>Doctor</dt>
                        <dd>{a.doctorId?.name || "Doctor"}</dd>
                      </div>
                      <div>
                        <dt>Date</dt>
                        <dd>{formatDate(a.date)}</dd>
                      </div>
                      <div>
                        <dt>Slot</dt>
                        <dd>{a.timeSlot}</dd>
                      </div>
                      <div>
                        <dt>Type</dt>
                        <dd>{a.visitType}</dd>
                      </div>
                    </dl>
                    {nextStatus && (
                      <button
                        className="btn btn-sm"
                        style={{ marginTop: "12px" }}
                        onClick={() => handleAdvanceStatus(a)}
                      >
                        Move to {nextStatus}
                      </button>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </section>
  );
}
