const Project = require("../models/Project");

// GET /api/projects
async function listProjects(req, res) {
  const projects = await Project.find().populate("members", "name email").sort({ name: 1 });
  res.json({ projects });
}

// POST /api/projects  (manager only)
async function createProject(req, res) {
  try {
    const { name, description, members } = req.body;
    if (!name) return res.status(400).json({ message: "name is required" });

    const project = await Project.create({
      name,
      description,
      createdBy: req.user._id,
      members: members || [],
    });
    res.status(201).json({ project });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "A project with this name already exists" });
    }
    res.status(500).json({ message: "Failed to create project", error: err.message });
  }
}

// PUT /api/projects/:id (manager only)
async function updateProject(req, res) {
  try {
    const { name, description, members } = req.body;
    const project = await Project.findByIdAndUpdate(
      req.params.id,
      { $set: { name, description, members } },
      { new: true, runValidators: true }
    );
    if (!project) return res.status(404).json({ message: "Project not found" });
    res.json({ project });
  } catch (err) {
    res.status(500).json({ message: "Failed to update project", error: err.message });
  }
}

// DELETE /api/projects/:id (manager only)
async function deleteProject(req, res) {
  const project = await Project.findByIdAndDelete(req.params.id);
  if (!project) return res.status(404).json({ message: "Project not found" });
  res.json({ message: "Project deleted" });
}

module.exports = { listProjects, createProject, updateProject, deleteProject };
