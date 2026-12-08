import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, unwrap } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

const STATUS_COLORS = {
  booked: "#2563eb",
  "checked-in": "#0d9488",
  "in-consultation": "#ea580c",
  completed: "#16a34a",
  cancelled: "#6b7280",
};

const ROLE_COLORS = {
  admin: "#7c3aed",
  doctor: "#12696b",
  patient: "#2563eb",
};

function formatDate(value) {
  const d = new Date(value);
  if (isNaN(d)) return "-";
  const dd = String(d.getUTCDate()).padStart(2, "0");
  const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
  return `${dd}/${mm}/${d.getUTCFullYear()}`;
}

export default function AdminPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    let ignore = false;
    (async () => {
      try {
        const json = await api("/admin/overview", { token });
        if (!ignore) setOverview(unwrap(json));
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

  const q = search.trim().toLowerCase();
  const appointments = (overview?.appointments || []).filter((a) => {
    if (!q) return true;
    return (
      a.appointmentNo?.toLowerCase().includes(q) ||
      a.patientId?.name?.toLowerCase().includes(q) ||
      a.doctorId?.name?.toLowerCase().includes(q) ||
      a.status?.toLowerCase().includes(q)
    );
  });

  const doctors = overview?.doctors || [];
  const users = (overview?.users || []).filter((u) => {
    if (!q) return true;
    return (
      u.name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.role?.toLowerCase().includes(q)
    );
  });

  const stats = overview?.stats || {
    totalUsers: 0,
    totalDoctors: 0,
    availableDoctors: 0,
    totalAppointments: 0,
    activeRevenue: 0,
  };

  return (
    <section className="panel">
      <div className="admin-head">
        <div>
          <h1>Admin dashboard</h1>
          <p className="state">Complete overview of users, doctors, and clinic appointments.</p>
        </div>
        <input
          type="search"
          placeholder="Search appointments or users…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search clinic records"
        />
      </div>

      {loading && <p className="state">Loading clinic overview…</p>}
      {error && <p className="error">{error}</p>}

      {!loading && !error && overview && (
        <>
          <div className="admin-stats">
            <div className="stat-box">
              <b>{stats.totalUsers}</b>
              <span>Registered users</span>
            </div>
            <div className="stat-box">
              <b>
                {stats.availableDoctors}/{stats.totalDoctors}
              </b>
              <span>Doctors available</span>
            </div>
            <div className="stat-box">
              <b>{stats.totalAppointments}</b>
              <span>Total appointments</span>
            </div>
            <div className="stat-box">
              <b>₹{stats.activeRevenue}</b>
              <span>Active fee total</span>
            </div>
          </div>

          <h2>All appointments ({appointments.length})</h2>
          {appointments.length === 0 ? (
            <p className="state">No matching appointments found.</p>
          ) : (
            <div className="grid">
              {appointments.map((a) => (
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
                  <h3>
                    {a.patientId?.name || "Patient"}
                    {a.visitType === "video" && <span className="tag-video">VIDEO</span>}
                  </h3>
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
                      <dt>Fee</dt>
                      <dd>₹{a.fee}</dd>
                    </div>
                    <div>
                      <dt>Phone</dt>
                      <dd>{a.patientId?.phone || "-"}</dd>
                    </div>
                    <div>
                      <dt>Visit</dt>
                      <dd>{a.visitType}</dd>
                    </div>
                  </dl>
                </article>
              ))}
            </div>
          )}

          <h2 style={{ marginTop: "32px" }}>All doctors ({doctors.length})</h2>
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
                <p className="state" style={{ marginBottom: 0 }}>
                  {d.specialization} · In-person ₹{d.consultationFee} · Video ₹
                  {Math.round(d.consultationFee * 0.8)}
                </p>
              </article>
            ))}
          </div>

          <h2 style={{ marginTop: "32px" }}>All users ({users.length})</h2>
          {users.length === 0 ? (
            <p className="state">No matching users found.</p>
          ) : (
            <div className="grid">
              {users.map((u) => (
                <article key={u._id} className="card">
                  <div className="card-top">
                    <strong>{u.name}</strong>
                    <span
                      className="pill"
                      style={{ background: ROLE_COLORS[u.role] || "#6b7280" }}
                    >
                      {u.role}
                    </span>
                  </div>
                  <dl className="details" style={{ marginTop: "10px" }}>
                    <div>
                      <dt>Email</dt>
                      <dd style={{ wordBreak: "break-word" }}>{u.email}</dd>
                    </div>
                    <div>
                      <dt>Phone</dt>
                      <dd>{u.phone}</dd>
                    </div>
                  </dl>
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}
