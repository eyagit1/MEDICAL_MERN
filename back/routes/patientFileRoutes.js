const express = require("express");
const router = express.Router();
const patientFileController = require("../controllers/patientFileController");
const { protect, adminOnly } = require("../middlewares/authMiddleware");

router.post("/", protect, patientFileController.createMyFile);
router.get("/me", protect, patientFileController.getMyFile);
router.put("/me", protect, patientFileController.updateMyFile);
router.delete("/me", protect, patientFileController.deleteMyFile);
router.get("/", protect, adminOnly, patientFileController.getAllFiles);

module.exports = router;
