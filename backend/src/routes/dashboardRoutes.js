const express = require("express");
const { summary, trend, workload, activity } = require("../controllers/dashboardController");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();

router.get("/summary", requireAuth, requireRole("manager"), summary);
router.get("/trend", requireAuth, requireRole("manager"), trend);
router.get("/workload", requireAuth, requireRole("manager"), workload);
router.get("/activity", requireAuth, requireRole("manager"), activity);

module.exports = router;
