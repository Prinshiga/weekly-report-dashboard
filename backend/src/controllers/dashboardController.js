const Report = require("../models/Report");
const User = require("../models/User");

// GET /api/dashboard/summary?weekStart=&weekEnd=
async function summary(req, res) {
  try {
    const { weekStart, weekEnd } = req.query;
    if (!weekStart || !weekEnd) {
      return res.status(400).json({ message: "weekStart and weekEnd query params are required" });
    }

    const start = new Date(weekStart);
    const end = new Date(weekEnd);

    const totalMembers = await User.countDocuments({ role: "member" });
    const reportsThisWeek = await Report.find({ weekStart: start });
    const submittedCount = reportsThisWeek.filter((r) => r.status === "submitted").length;

    // Distinct members who submitted at least one report this week
    const submittedMemberIds = new Set(
      reportsThisWeek.filter((r) => r.status === "submitted").map((r) => String(r.user))
    );

    const complianceRate = totalMembers > 0 ? Math.round((submittedMemberIds.size / totalMembers) * 100) : 0;

    const openBlockers = reportsThisWeek.filter(
      (r) => r.blockers && r.blockers.trim().length > 0
    ).length;

    res.json({
      totalMembers,
      totalReportsSubmitted: submittedCount,
      complianceRate,
      openBlockers,
      weekStart: start,
      weekEnd: end,
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to compute summary", error: err.message });
  }
}

// GET /api/dashboard/trend?weeks=8
// Team-wide count of submitted reports per week, over the last N weeks
async function trend(req, res) {
  try {
    const weeks = parseInt(req.query.weeks, 10) || 8;

    const reports = await Report.find({ status: "submitted" }).sort({ weekStart: 1 });

    const grouped = {};
    reports.forEach((r) => {
      const key = r.weekStart.toISOString().slice(0, 10);
      grouped[key] = (grouped[key] || 0) + 1;
    });

    const sortedWeeks = Object.keys(grouped).sort();
    const lastN = sortedWeeks.slice(-weeks);

    const data = lastN.map((week) => ({ week, reportsSubmitted: grouped[week] }));
    res.json({ data });
  } catch (err) {
    res.status(500).json({ message: "Failed to compute trend", error: err.message });
  }
}

// GET /api/dashboard/workload
// Distribution of reports/hours by project
async function workload(req, res) {
  try {
    const reports = await Report.find().populate("project", "name");

    const grouped = {};
    reports.forEach((r) => {
      const name = r.project ? r.project.name : "Unassigned";
      if (!grouped[name]) grouped[name] = { project: name, reportCount: 0, totalHours: 0 };
      grouped[name].reportCount += 1;
      grouped[name].totalHours += r.hoursWorked || 0;
    });

    res.json({ data: Object.values(grouped) });
  } catch (err) {
    res.status(500).json({ message: "Failed to compute workload", error: err.message });
  }
}

// GET /api/dashboard/activity?limit=10
async function activity(req, res) {
  try {
    const limit = parseInt(req.query.limit, 10) || 10;
    const reports = await Report.find({ status: "submitted" })
      .sort({ submittedAt: -1 })
      .limit(limit)
      .populate("user", "name")
      .populate("project", "name");

    res.json({ reports });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch activity", error: err.message });
  }
}

module.exports = { summary, trend, workload, activity };
