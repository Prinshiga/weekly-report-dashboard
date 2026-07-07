// Run with: npm run seed
// Creates a demo manager, two members, two projects, and a couple of sample reports.
require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const User = require("./models/User");
const Project = require("./models/Project");
const Report = require("./models/Report");

function mondayOf(date) {
  const d = new Date(date);
  const day = d.getUTCDay();
  const diff = d.getUTCDate() - day + (day === 0 ? -6 : 1);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), diff));
}

async function seed() {
  await connectDB();

  await Promise.all([User.deleteMany({}), Project.deleteMany({}), Report.deleteMany({})]);

  const manager = await User.create({
    name: "Nadun Perera",
    email: "manager@demo.com",
    password: "password123",
    role: "manager",
  });

  const memberA = await User.create({
    name: "Alice Fernando",
    email: "alice@demo.com",
    password: "password123",
    role: "member",
  });

  const memberB = await User.create({
    name: "Ben Silva",
    email: "ben@demo.com",
    password: "password123",
    role: "member",
  });

  const clientA = await Project.create({
    name: "Client A",
    description: "External client project",
    createdBy: manager._id,
    members: [memberA._id, memberB._id],
  });

  const internal = await Project.create({
    name: "Internal Tooling",
    description: "Internal dashboards and scripts",
    createdBy: manager._id,
    members: [memberA._id],
  });

  const weekStart = mondayOf(new Date());
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 6);

  await Report.create({
    user: memberA._id,
    weekStart,
    weekEnd,
    project: clientA._id,
    tasksCompleted: "Implemented login page, fixed 2 bugs in checkout flow",
    tasksPlanned: "Start work on payment integration",
    blockers: "Waiting on API keys from client",
    hoursWorked: 38,
    status: "submitted",
    submittedAt: new Date(),
  });

  await Report.create({
    user: memberB._id,
    weekStart,
    weekEnd,
    project: internal._id,
    tasksCompleted: "Refactored the CI pipeline",
    tasksPlanned: "Add automated test coverage reporting",
    blockers: "",
    hoursWorked: 35,
    status: "draft",
  });

  console.log("Seed complete.");
  console.log("Manager login:  manager@demo.com / password123");
  console.log("Member login:   alice@demo.com   / password123");
  console.log("Member login:   ben@demo.com     / password123");

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
