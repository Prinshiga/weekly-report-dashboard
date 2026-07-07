import { useState, useEffect } from "react";
import { mondayOf, sundayOf, toISODate } from "../lib/dateUtils";

const emptyForm = {
  weekStart: toISODate(mondayOf()),
  weekEnd: toISODate(sundayOf()),
  project: "",
  tasksCompleted: "",
  tasksPlanned: "",
  blockers: "",
  hoursWorked: "",
  notes: "",
};

export default function ReportForm({ projects, initialReport, onSubmit, onCancel }) {
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialReport) {
      setForm({
        weekStart: toISODate(initialReport.weekStart),
        weekEnd: toISODate(initialReport.weekEnd),
        project: initialReport.project?._id || initialReport.project,
        tasksCompleted: initialReport.tasksCompleted,
        tasksPlanned: initialReport.tasksPlanned,
        blockers: initialReport.blockers || "",
        hoursWorked: initialReport.hoursWorked ?? "",
        notes: initialReport.notes || "",
      });
    }
  }, [initialReport]);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function handleWeekStartChange(value) {
    const monday = mondayOf(value);
    const sunday = sundayOf(value);
    setForm((f) => ({ ...f, weekStart: toISODate(monday), weekEnd: toISODate(sunday) }));
  }

  async function handleSubmit(e, status) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onSubmit({ ...form, hoursWorked: form.hoursWorked === "" ? undefined : Number(form.hoursWorked), status });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form>
      <div className="grid grid-2">
        <div className="field">
          <label>Week (pick any day in the week)</label>
          <input type="date" value={form.weekStart} onChange={(e) => handleWeekStartChange(e.target.value)} required />
          <p style={{ fontSize: 12, color: "var(--ink-soft)", marginTop: 4 }}>
            Range: {form.weekStart} → {form.weekEnd}
          </p>
        </div>
        <div className="field">
          <label>Project / Category</label>
          <select value={form.project} onChange={(e) => update("project", e.target.value)} required>
            <option value="" disabled>
              Select a project…
            </option>
            {projects.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="field">
        <label>Tasks completed this week</label>
        <textarea
          rows={3}
          value={form.tasksCompleted}
          onChange={(e) => update("tasksCompleted", e.target.value)}
          required
        />
      </div>

      <div className="field">
        <label>Tasks planned for next week</label>
        <textarea
          rows={3}
          value={form.tasksPlanned}
          onChange={(e) => update("tasksPlanned", e.target.value)}
          required
        />
      </div>

      <div className="field">
        <label>Blockers / challenges</label>
        <textarea rows={2} value={form.blockers} onChange={(e) => update("blockers", e.target.value)} />
      </div>

      <div className="grid grid-2">
        <div className="field">
          <label>Hours worked (optional)</label>
          <input
            type="number"
            min="0"
            max="168"
            value={form.hoursWorked}
            onChange={(e) => update("hoursWorked", e.target.value)}
          />
        </div>
        <div className="field">
          <label>Notes / links (optional)</label>
          <input value={form.notes} onChange={(e) => update("notes", e.target.value)} />
        </div>
      </div>

      <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
        <button className="btn btn-primary" disabled={submitting} onClick={(e) => handleSubmit(e, "submitted")}>
          Submit report
        </button>
        <button className="btn btn-secondary" disabled={submitting} onClick={(e) => handleSubmit(e, "draft")}>
          Save as draft
        </button>
        {onCancel && (
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
