export default function ActivityFeed({ reports }) {
  return (
    <div className="card">
      <h3>Recent activity</h3>
      {reports.length === 0 ? (
        <p style={{ color: "var(--ink-soft)" }}>No submissions yet.</p>
      ) : (
        <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
          {reports.map((r) => (
            <li
              key={r._id}
              style={{
                padding: "10px 0",
                borderBottom: "1px solid var(--line)",
                fontSize: 14,
              }}
            >
              <strong>{r.user?.name}</strong> submitted a report for{" "}
              <strong>{r.project?.name}</strong>
              <div style={{ fontSize: 12, color: "var(--ink-soft)", marginTop: 2 }}>
                {new Date(r.submittedAt).toLocaleString()}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
