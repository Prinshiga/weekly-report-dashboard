import { useEffect, useState } from "react";
import Navbar from "../../components/Navbar";
import RequireAuth from "../../components/RequireAuth";
import api from "../../lib/api";

function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [form, setForm] = useState({ name: "", description: "" });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadProjects() {
    setLoading(true);
    const res = await api.get("/projects");
    setProjects(res.data.projects);
    setLoading(false);
  }

  useEffect(() => {
    loadProjects();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      if (editingId) {
        await api.put(`/projects/${editingId}`, form);
      } else {
        await api.post("/projects", form);
      }
      setForm({ name: "", description: "" });
      setEditingId(null);
      loadProjects();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save project.");
    }
  }

  async function handleDelete(id) {
    if (!confirm("Delete this project? Reports linked to it will remain but lose their project reference.")) return;
    await api.delete(`/projects/${id}`);
    loadProjects();
  }

  return (
    <div>
      <Navbar />
      <div className="container" style={{ paddingTop: 32, paddingBottom: 60 }}>
        <h1>Projects &amp; Categories</h1>
        <p style={{ color: "var(--ink-soft)", marginTop: 0 }}>
          Manage the projects your team can tag their weekly reports against.
        </p>

        {error && <div className="error-banner">{error}</div>}

        <div className="card" style={{ marginBottom: 28, maxWidth: 480 }}>
          <h3>{editingId ? "Edit project" : "New project"}</h3>
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label>Name</label>
              <input
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                required
              />
            </div>
            <div className="field">
              <label>Description (optional)</label>
              <input
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              />
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button className="btn btn-primary">{editingId ? "Save changes" : "Add project"}</button>
              {editingId && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setEditingId(null);
                    setForm({ name: "", description: "" });
                  }}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        <h3>All projects</h3>
        {loading ? (
          <p style={{ color: "var(--ink-soft)" }}>Loading…</p>
        ) : (
          <div className="card" style={{ padding: 0 }}>
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Description</th>
                  <th>Members</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {projects.map((p) => (
                  <tr key={p._id}>
                    <td style={{ fontWeight: 600 }}>{p.name}</td>
                    <td>{p.description || "—"}</td>
                    <td>{p.members?.length || 0}</td>
                    <td style={{ display: "flex", gap: 8 }}>
                      <button
                        className="btn btn-secondary"
                        onClick={() => {
                          setEditingId(p._id);
                          setForm({ name: p.name, description: p.description || "" });
                        }}
                      >
                        Edit
                      </button>
                      <button className="btn btn-danger" onClick={() => handleDelete(p._id)}>
                        Delete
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

export default function ProjectsPageWrapper() {
  return (
    <RequireAuth role="manager">
      <ProjectsPage />
    </RequireAuth>
  );
}
