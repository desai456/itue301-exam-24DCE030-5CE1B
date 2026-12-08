// Presentational only: receives data + onCancel, never calls the API.
const STATUS_COLORS = {
  booked: "#2563eb",
  "checked-in": "#0d9488",
  "in-consultation": "#ea580c",
  completed: "#16a34a",
  cancelled: "#6b7280",
};

// Dates are stored at midnight UTC, so format using UTC parts
function formatDate(value) {
  const d = new Date(value);
  if (isNaN(d)) return "-";
  const dd = String(d.getUTCDate()).padStart(2, "0");
  const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
  return `${dd}/${mm}/${d.getUTCFullYear()}`;
}

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  return (
    <article className="card">
      <div className="card-top">
        <strong className="appt-no">{appointmentNo}</strong>
        <span className="pill" style={{ background: STATUS_COLORS[status] || "#6b7280" }}>
          {status}
        </span>
      </div>

      <h3>
        {doctorName}
        {visitType === "video" && <span className="tag-video">VIDEO</span>}
      </h3>

      <dl className="details">
        <div>
          <dt>Date</dt>
          <dd>{formatDate(date)}</dd>
        </div>
        <div>
          <dt>Time</dt>
          <dd>{timeSlot}</dd>
        </div>
        <div>
          <dt>Visit</dt>
          <dd>{visitType}</dd>
        </div>
        <div>
          <dt>Fee</dt>
          <dd>₹{fee}</dd>
        </div>
      </dl>

      {status === "booked" && (
        <button className="btn btn-danger" onClick={() => onCancel(appointmentNo)}>
          Cancel
        </button>
      )}
    </article>
  );
}
