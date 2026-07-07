export default function SummaryCards({ summary }) {
  if (!summary) return null;

  const cards = [
    { label: "Reports submitted this week", value: summary.totalReportsSubmitted },
    { label: "Submission compliance", value: `${summary.complianceRate}%` },
    { label: "Open blockers across team", value: summary.openBlockers },
  ];

  return (
    <div className="grid grid-3" style={{ marginBottom: 24 }}>
      {cards.map((c) => (
        <div className="card" key={c.label}>
          <div className="metric-label">{c.label}</div>
          <div className="metric-value">{c.value}</div>
        </div>
      ))}
    </div>
  );
}
