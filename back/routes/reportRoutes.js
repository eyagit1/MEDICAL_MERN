const express = require("express");
const router = express.Router();
const reportController = require("../controllers/reportController");
const { protect, adminOnly } = require("../middlewares/authMiddleware");

router.get("/", protect, reportController.getReports);
router.get("/:id", protect, reportController.getReportById);
router.post("/", protect, adminOnly, reportController.createReport);
router.put("/:id", protect, adminOnly, reportController.updateReport);
router.delete("/:id", protect, adminOnly, reportController.deleteReport);

module.exports = router;
