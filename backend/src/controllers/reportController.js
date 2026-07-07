const Report = require("../models/Report");
const User = require("../models/User");

// Grace period (in days) after weekEnd before a missing report counts as "late"
const GRACE_DAYS = 2;

function computeMemberStatus(weekEnd, report) {
  const deadline = new Date(weekEnd);
  deadline.setDate(deadline.getDate() + GRACE_DAYS);
  const now = new Date();

  if (report && report.status === "submitted") {
    return report.submittedAt && report.submittedAt > deadline ? "late" : "submitted";
  }
  return now > deadline ? "late" : "pending";
}

// POST /api/reports
async function createReport(req, res) {
  try {
    const { weekStart, weekEnd, project, tasksCompleted, tasksPlanned, blockers, hoursWorked, notes, status } =
      req.body;

    if (!weekStart || !weekEnd || !project || !tasksCompleted || !tasksPlanned) {
      return res.status(400).json({
        message: "weekStart, weekEnd, project, tasksCompleted, and tasksPlanned are required",
      });
    }

    const report = await Report.create({
      user: req.user._id,
      weekStart,
      weekEnd,
      project,
      tasksCompleted,
      tasksPlanned,
      blockers,
      hoursWorked,
      notes,
      status: status === "submitted" ? "submitted" : "draft",
      submittedAt: status === "submitted" ? new Date() : undefined,
    });

    res.status(201).json({ report });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "You already have a report for this project and week" });
    }
    res.status(500).json({ message: "Failed to create report", error: err.message });
  }
}

// PUT /api/reports/:id
async function updateReport(req, res) {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ message: "Report not found" });

    // Members may only edit their own reports; managers may edit any (e.g. for corrections)
    if (req.user.role !== "manager" && String(report.user) !== String(req.user._id)) {
      return res.status(403).json({ message: "You can only edit your own reports" });
    }

    const fields = ["weekStart", "weekEnd", "project", "tasksCompleted", "tasksPlanned", "blockers", "hoursWorked", "notes"];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) report[f] = req.body[f];
    });

    if (req.body.status === "submitted" && report.status !== "submitted") {
      report.status = "submitted";
      report.submittedAt = new Date();
    } else if (req.body.status === "draft") {
      report.status = "draft";
      report.submittedAt = undefined;
    }

    await report.save();
    res.json({ report });
  } catch (err) {
    res.status(500).json({ message: "Failed to update report", error: err.message });
  }
}

// GET /api/reports/mine
async function myReports(req, res) {
  const reports = await Report.find({ user: req.user._id })
    .populate("project", "name")
    .sort({ weekStart: -1 });
  res.json({ reports });
}

// GET /api/reports  (manager only) — supports ?user=&project=&from=&to=
async function allReports(req, res) {
  const { user, project, from, to } = req.query;
  const filter = {};
  if (user) filter.user = user;
  if (project) filter.project = project;
  if (from || to) {
    filter.weekStart = {};
    if (from) filter.weekStart.$gte = new Date(from);
    if (to) filter.weekStart.$lte = new Date(to);
  }

  const reports = await Report.find(filter)
    .populate("user", "name email")
    .populate("project", "name")
    .sort({ weekStart: -1 });

  res.json({ reports });
}

// GET /api/reports/status?weekStart=&weekEnd=  (manager only)
// Returns per-team-member submission status for a given week
async function statusForWeek(req, res) {
  try {
    const { weekStart, weekEnd } = req.query;
    if (!weekStart || !weekEnd) {
      return res.status(400).json({ message: "weekStart and weekEnd query params are required" });
    }

    const members = await User.find({ role: "member" }).select("name email");
    const reports = await Report.find({
      weekStart: new Date(weekStart),
    }).populate("project", "name");

    const result = members.map((member) => {
      const memberReports = reports.filter((r) => String(r.user) === String(member._id));
      const submitted = memberReports.some((r) => r.status === "submitted");
      const anyReport = memberReports[0];
      const status = submitted
        ? computeMemberStatus(new Date(weekEnd), memberReports.find((r) => r.status === "submitted"))
        : computeMemberStatus(new Date(weekEnd), null);

      return {
        user: { id: member._id, name: member.name, email: member.email },
        status,
        reportCount: memberReports.length,
      };
    });

    res.json({ weekStart, weekEnd, members: result });
  } catch (err) {
    res.status(500).json({ message: "Failed to compute status", error: err.message });
  }
}

module.exports = { createReport, updateReport, myReports, allReports, statusForWeek };
