import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const COLORS = ["#0d5c52", "#c47f17", "#3b6ea5", "#a5533b", "#6a5d8f", "#4b8f5b"];

export function TrendChart({ data }) {
  return (
    <div className="card">
      <h3>Reports submitted per week</h3>
      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" />
          <XAxis dataKey="week" tick={{ fontSize: 12 }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
          <Tooltip />
          <Line type="monotone" dataKey="reportsSubmitted" stroke="#0d5c52" strokeWidth={2.5} dot={{ r: 3 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function StatusChart({ data }) {
  const counts = { submitted: 0, pending: 0, late: 0 };
  data.forEach((m) => {
    counts[m.status] = (counts[m.status] || 0) + 1;
  });
  const chartData = [
    { status: "Submitted", count: counts.submitted },
    { status: "Pending", count: counts.pending },
    { status: "Late", count: counts.late },
  ];

  return (
    <div className="card">
      <h3>Submission status by team member</h3>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" />
          <XAxis dataKey="status" tick={{ fontSize: 12 }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
          <Tooltip />
          <Bar dataKey="count" radius={[6, 6, 0, 0]}>
            <Cell fill="#0d5c52" />
            <Cell fill="#c47f17" />
            <Cell fill="#b3392c" />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function WorkloadChart({ data }) {
  return (
    <div className="card">
      <h3>Workload distribution by project</h3>
      <ResponsiveContainer width="100%" height={260}>
        <PieChart>
          <Pie data={data} dataKey="reportCount" nameKey="project" outerRadius={90} label={(d) => d.project}>
            {data.map((entry, i) => (
              <Cell key={entry.project} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
