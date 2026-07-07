const express = require("express");
const {
  createReport,
  updateReport,
  myReports,
  allReports,
  statusForWeek,
} = require("../controllers/reportController");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();

router.post("/", requireAuth, createReport);
router.get("/mine", requireAuth, myReports);
router.get("/status", requireAuth, requireRole("manager"), statusForWeek);
router.get("/", requireAuth, requireRole("manager"), allReports);
router.put("/:id", requireAuth, updateReport);

module.exports = router;
