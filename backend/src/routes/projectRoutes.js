const express = require("express");
const {
  listProjects,
  createProject,
  updateProject,
  deleteProject,
} = require("../controllers/projectController");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();

router.get("/", requireAuth, listProjects);
router.post("/", requireAuth, requireRole("manager"), createProject);
router.put("/:id", requireAuth, requireRole("manager"), updateProject);
router.delete("/:id", requireAuth, requireRole("manager"), deleteProject);

module.exports = router;
