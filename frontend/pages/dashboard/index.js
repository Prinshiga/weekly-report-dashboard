import { useEffect, useState } from "react";
import Navbar from "../../components/Navbar";
import RequireAuth from "../../components/RequireAuth";
import SummaryCards from "../../components/SummaryCards";
import { TrendChart, StatusChart, WorkloadChart } from "../../components/DashboardCharts";
import ActivityFeed from "../../components/ActivityFeed";
import api from "../../lib/api";
import { mondayOf, sundayOf, toISODate, formatDateRange } from "../../lib/dateUtils";

function StatusBadge({ status }) {
  return <span className={`badge badge-${status}`}>{status}</span>;
}

function DashboardPage() {
  const [weekStart, setWeekStart] = useState(toISODate(mondayOf()));
  const weekEnd = toISODate(sundayOf(weekStart));

  const [summary, setSummary] = useState(null);
  const [trend, setTrend] = useState([]);
  const [workload, setWorkload] = useState([]);
  const [memberStatus, setMemberStatus] = useState([]);
  const [activity, setActivity] = useState([]);

  const [projects, setProjects] = useState([]);
  const [allReports, setAllReports] = useState([]);
  const [filters, setFilters] = useState({ user: "", project: "", from: "", to: "" });
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  async function loadDashboard() {
    setLoading(true);
    const [summaryRes, trendRes, workloadRes, statusRes, activityRes, projectsRes] = await Promise.all([
      api.get("/dashboard/summary", { params: { weekStart, weekEnd } }),
      api.get("/dashboard/trend", { params: { weeks: 8 } }),
      api.get("/dashboard/workload"),
      api.get("/reports/status", { params: { weekStart, weekEnd } }),
      api.get("/dashboard/activity", { params: { limit: 8 } }),
      api.get("/projects"),
    ]);
    setSummary(summaryRes.data);
    setTrend(trendRes.data.data);
    setWorkload(workloadRes.data.data);
    setMemberStatus(statusRes.data.members);
    setActivity(activityRes.data.reports);
    setProjects(projectsRes.data.projects);

    const uniqueMembers = new Map();
    statusRes.data.members.forEach((m) => uniqueMembers.set(m.user.id, m.user));
    setMembers([...uniqueMembers.values()]);

    setLoading(false);
  }

  async function loadFilteredReports() {
    const params = {};
    if (filters.user) params.user = filters.user;
    if (filters.project) params.project = filters.project;
    if (filters.from) params.from = filters.from;
    if (filters.to) params.to = filters.to;
    const res = await api.get("/reports", { params });
    setAllReports(res.data.reports);
  }

  useEffect(() => {
    loadDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weekStart]);

  useEffect(() => {
    loadFilteredReports();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  return (
    <div>
      <Navbar />
      <div className="container" style={{ paddingTop: 32, paddingBottom: 60 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 20 }}>
          <div>
            <h1>Team Dashboard</h1>
            <p style={{ color: "var(--ink-soft)", marginTop: 0 }}>
              Viewing week: {formatDateRange(weekStart, weekEnd)}
            </p>
          </div>
          <div className="field" style={{ marginBottom: 0, width: 200 }}>
            <label>Jump to week</label>
            <input type="date" value={weekStart} onChange={(e) => setWeekStart(toISODate(mondayOf(e.target.value)))} />
          </div>
        </div>

        {loading ? (
          <p style={{ color: "var(--ink-soft)" }}>Loading dashboard…</p>
        ) : (
          <>
            <SummaryCards summary={summary} />

            <div className="grid grid-2" style={{ marginBottom: 16 }}>
              <TrendChart data={trend} />
              <StatusChart data={memberStatus} />
            </div>

            <div className="grid grid-2" style={{ marginBottom: 28 }}>
              <WorkloadChart data={workload} />
              <ActivityFeed reports={activity} />
            </div>

            <h3>Team member status this week</h3>
            <div className="card" style={{ padding: 0, marginBottom: 28 }}>
              <table>
                <thead>
                  <tr>
                    <th>Member</th>
                    <th>Email</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {memberStatus.map((m) => (
                    <tr key={m.user.id}>
                      <td>{m.user.name}</td>
                      <td>{m.user.email}</td>
                      <td>
                        <StatusBadge status={m.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h3>All reports</h3>
            <div className="card" style={{ marginBottom: 16 }}>
              <div className="grid grid-3">
                <div className="field" style={{ marginBottom: 0 }}>
                  <label>Team member</label>
                  <select
                    value={filters.user}
                    onChange={(e) => setFilters((f) => ({ ...f, user: e.target.value }))}
                  >
                    <option value="">All members</option>
                    {members.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field" style={{ marginBottom: 0 }}>
                  <label>Project</label>
                  <select
                    value={filters.project}
                    onChange={(e) => setFilters((f) => ({ ...f, project: e.target.value }))}
                  >
                    <option value="">All projects</option>
                    {projects.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <div className="field" style={{ marginBottom: 0, flex: 1 }}>
                    <label>From</label>
                    <input
                      type="date"
                      value={filters.from}
                      onChange={(e) => setFilters((f) => ({ ...f, from: e.target.value }))}
                    />
                  </div>
                  <div className="field" style={{ marginBottom: 0, flex: 1 }}>
                    <label>To</label>
                    <input
                      type="date"
                      value={filters.to}
                      onChange={(e) => setFilters((f) => ({ ...f, to: e.target.value }))}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="card" style={{ padding: 0 }}>
              <table>
                <thead>
                  <tr>
                    <th>Member</th>
                    <th>Week</th>
                    <th>Project</th>
                    <th>Tasks completed</th>
                    <th>Blockers</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {allReports.map((r) => (
                    <tr key={r._id}>
                      <td>{r.user?.name}</td>
                      <td>{formatDateRange(r.weekStart, r.weekEnd)}</td>
                      <td>{r.project?.name}</td>
                      <td style={{ maxWidth: 260 }}>{r.tasksCompleted}</td>
                      <td style={{ maxWidth: 200 }}>{r.blockers || "—"}</td>
                      <td>
                        <StatusBadge status={r.status} />
                      </td>
                    </tr>
                  ))}
                  {allReports.length === 0 && (
                    <tr>
                      <td colSpan={6} style={{ color: "var(--ink-soft)" }}>
                        No reports match these filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function DashboardPageWrapper() {
  return (
    <RequireAuth role="manager">
      <DashboardPage />
    </RequireAuth>
  );
}
