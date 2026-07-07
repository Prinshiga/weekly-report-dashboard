const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    weekStart: { type: Date, required: true }, // Monday of the reporting week
    weekEnd: { type: Date, required: true }, // Sunday of the reporting week
    project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
    tasksCompleted: { type: String, required: true },
    tasksPlanned: { type: String, required: true },
    blockers: { type: String, default: "" },
    hoursWorked: { type: Number, min: 0, max: 168 },
    notes: { type: String, default: "" },
    status: { type: String, enum: ["draft", "submitted"], default: "draft" },
    submittedAt: { type: Date },
  },
  { timestamps: true }
);

// One report per user per project per week
reportSchema.index({ user: 1, weekStart: 1, project: 1 }, { unique: true });

module.exports = mongoose.model("Report", reportSchema);
