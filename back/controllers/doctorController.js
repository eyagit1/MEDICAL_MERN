const Doctor = require("../models/doctorModel");
const Appointment = require("../models/appointmentModel");

// GET /api/doctors (Public: the patient list is private, so it is removed)
const getAllDoctors = async (req, res) => {
  const doctors = await Doctor.find().select("-patients").sort({ name: 1 });
  res.status(200).json(doctors);
};

// GET /api/doctors/mine (Logged in: doctors whose patient list contains me)
const getMyDoctors = async (req, res) => {
  const doctors = await Doctor.find({ patients: req.user._id }).select("-patients");
  res.status(200).json(doctors);
};

// GET /api/doctors/:id (Public)
const getDoctorById = async (req, res) => {
  const doctor = await Doctor.findById(req.params.id).select("-patients");
  if (!doctor) {
    return res.status(404).json({ message: "Doctor not found" });
  }
  res.status(200).json(doctor);
};

// GET /api/doctors/:id/patients (Admin: Many-to-Many loaded with populate)
const getDoctorPatients = async (req, res) => {
  const doctor = await Doctor.findById(req.params.id).populate("patients", "name email");
  if (!doctor) {
    return res.status(404).json({ message: "Doctor not found" });
  }
  res.status(200).json(doctor.patients);
};

// POST /api/doctors (Admin)
const createDoctor = async (req, res) => {
  const { name, specialty, bio } = req.body;
  const doctor = await Doctor.create({ name, specialty, bio });
  res.status(201).json(doctor);
};

// PUT /api/doctors/:id (Admin)
const updateDoctor = async (req, res) => {
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) {
    return res.status(404).json({ message: "Doctor not found" });
  }

  doctor.name = req.body.name || doctor.name;
  doctor.specialty = req.body.specialty || doctor.specialty;
  doctor.bio = req.body.bio ?? doctor.bio;

  const updated = await doctor.save();
  res.status(200).json(updated);
};

// DELETE /api/doctors/:id (Admin)
const deleteDoctor = async (req, res) => {
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) {
    return res.status(404).json({ message: "Doctor not found" });
  }

  // Keeps the history: appointments must not point to a deleted doctor
  const appointment = await Appointment.findOne({ doctor: doctor._id });
  if (appointment) {
    return res.status(409).json({ message: "This doctor has appointments and cannot be deleted" });
  }

  await Doctor.findByIdAndDelete(doctor._id);
  res.status(200).json({ message: "Doctor deleted", id: doctor._id });
};

// POST /api/doctors/:id/patients (Patient: adds me to the doctor's list)
const joinDoctor = async (req, res) => {
  if (req.user.role === "admin") {
    return res.status(403).json({ message: "Only patients can join a doctor" });
  }

  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) {
    return res.status(404).json({ message: "Doctor not found" });
  }
  if (doctor.patients.includes(req.user._id)) {
    return res.status(409).json({ message: "You are already a patient of this doctor" });
  }

  doctor.patients.push(req.user._id);
  await doctor.save();
  res.status(200).json({ message: "You are now a patient of this doctor" });
};

// DELETE /api/doctors/:id/patients (Patient: removes me from the doctor's list)
const leaveDoctor = async (req, res) => {
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) {
    return res.status(404).json({ message: "Doctor not found" });
  }

  const activeAppointment = await Appointment.findOne({
    doctor: doctor._id,
    patient: req.user._id,
    status: { $in: ["pending", "confirmed"] },
  });
  if (activeAppointment) {
    return res.status(409).json({ message: "Cancel your appointments with this doctor first" });
  }

  doctor.patients = doctor.patients.filter(
    (patientId) => patientId.toString() !== req.user._id.toString(),
  );
  await doctor.save();
  res.status(200).json({ message: "You left this doctor" });
};

module.exports = {
  getAllDoctors,
  getMyDoctors,
  getDoctorById,
  getDoctorPatients,
  createDoctor,
  updateDoctor,
  deleteDoctor,
  joinDoctor,
  leaveDoctor,
};
