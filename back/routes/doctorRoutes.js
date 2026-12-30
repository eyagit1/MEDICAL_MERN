const express = require("express");
const router = express.Router();
const doctorController = require("../controllers/doctorController");
const { protect, adminOnly } = require("../middlewares/authMiddleware");

// "/mine" must stay before "/:id", otherwise Express reads "mine" as an id
router.get("/", doctorController.getAllDoctors);
router.get("/mine", protect, doctorController.getMyDoctors);
router.get("/:id", doctorController.getDoctorById);

router.post("/", protect, adminOnly, doctorController.createDoctor);
router.put("/:id", protect, adminOnly, doctorController.updateDoctor);
router.delete("/:id", protect, adminOnly, doctorController.deleteDoctor);

// Many-to-Many relation between doctors and patients
router.get("/:id/patients", protect, adminOnly, doctorController.getDoctorPatients);
router.post("/:id/patients", protect, doctorController.joinDoctor);
router.delete("/:id/patients", protect, doctorController.leaveDoctor);

module.exports = router;
