import { useEffect, useState } from "react";
import Navbar from "../../components/Navbar";
import RequireAuth from "../../components/RequireAuth";
import ReportForm from "../../components/ReportForm";
import api from "../../lib/api";
import { formatDateRange } from "../../lib/dateUtils";

function StatusBadge({ status }) {
  return <span className={`badge badge-${status}`}>{status}</span>;
}

function ReportsPage() {
  const [projects, setProjects] = useState([]);
  const [reports, setReports] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadData() {
    setLoading(true);
    try {
      const [projRes, repRes] = await Promise.all([api.get("/projects"), api.get("/reports/mine")]);
      setProjects(projRes.data.projects);
      setReports(repRes.data.reports);
    } catch (err) {
      setError("Failed to load your reports.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleSubmit(payload) {
    setError("");
    try {
      if (editing) {
        await api.put(`/reports/${editing._id}`, payload);
      } else {
        await api.post("/reports", payload);
      }
      setShowForm(false);
      setEditing(null);
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save report.");
    }
  }

  return (
    <div>
      <Navbar />
      <div className="container" style={{ paddingTop: 32, paddingBottom: 60 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <div>
            <h1>My Weekly Reports</h1>
            <p style={{ color: "var(--ink-soft)", marginTop: 0 }}>
              Create, edit, and track the reports you&apos;ve submitted.
            </p>
          </div>
          {!showForm && (
            <button
              className="btn btn-primary"
              onClick={() => {
                setEditing(null);
                setShowForm(true);
              }}
            >
              + New report
            </button>
          )}
        </div>

        {error && <div className="error-banner">{error}</div>}

        {showForm && (
          <div className="card" style={{ marginBottom: 28 }}>
            <h3>{editing ? "Edit report" : "New weekly report"}</h3>
            {projects.length === 0 ? (
              <p style={{ color: "var(--ink-soft)" }}>
                No projects exist yet. Ask your manager to create one before you submit a report.
              </p>
            ) : (
              <ReportForm
                projects={projects}
                initialReport={editing}
                onSubmit={handleSubmit}
                onCancel={() => {
                  setShowForm(false);
                  setEditing(null);
                }}
              />
            )}
          </div>
        )}

        <h3>History</h3>
        {loading ? (
          <p style={{ color: "var(--ink-soft)" }}>Loading…</p>
        ) : reports.length === 0 ? (
          <div className="card">
            <p style={{ color: "var(--ink-soft)", margin: 0 }}>
              You haven&apos;t submitted any reports yet. Create your first one above.
            </p>
          </div>
        ) : (
          <div className="card" style={{ padding: 0, overflow: "hidden" }}>
            <table>
              <thead>
                <tr>
                  <th>Week</th>
                  <th>Project</th>
                  <th>Tasks completed</th>
                  <th>Hours</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {reports.map((r) => (
                  <tr key={r._id}>
                    <td>{formatDateRange(r.weekStart, r.weekEnd)}</td>
                    <td>{r.project?.name}</td>
                    <td style={{ maxWidth: 280 }}>{r.tasksCompleted}</td>
                    <td>{r.hoursWorked ?? "—"}</td>
                    <td>
                      <StatusBadge status={r.status} />
                    </td>
                    <td>
                      <button
                        className="btn btn-secondary"
                        onClick={() => {
                          setEditing(r);
                          setShowForm(true);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ReportsPageWrapper() {
  return (
    <RequireAuth>
      <ReportsPage />
    </RequireAuth>
  );
}
