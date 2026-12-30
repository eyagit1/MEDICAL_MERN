const express = require("express");
const router = express.Router();
const appointmentController = require("../controllers/appointmentController");
const { protect, adminOnly } = require("../middlewares/authMiddleware");

router.get("/", protect, appointmentController.getAppointments);
router.get("/:id", protect, appointmentController.getAppointmentById);
router.post("/", protect, appointmentController.createAppointment);
router.put("/:id", protect, appointmentController.updateAppointment);
router.put("/:id/status", protect, adminOnly, appointmentController.updateStatus);
router.delete("/:id", protect, appointmentController.deleteAppointment);

module.exports = router;
