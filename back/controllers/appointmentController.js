const Appointment = require("../models/appointmentModel");
const Doctor = require("../models/doctorModel");

// Returns an error message when the date is refused, or null when it is accepted
const checkDate = (date) => {
  const wantedDate = new Date(date);

  if (isNaN(wantedDate)) return "Invalid date";
  if (wantedDate <= new Date()) return "The date must be in the future";
  if (wantedDate.getTime() % (30 * 60 * 1000) !== 0) {
    return "Appointments start every 30 minutes";
  }
  return null;
};

// true when the doctor already has another appointment at this date
const isSlotTaken = async (doctorId, date, appointmentId) => {
  const sameSlot = await Appointment.findOne({
    _id: { $ne: appointmentId }, // ignores the appointment being moved
    doctor: doctorId,
    date: new Date(date),
    status: { $ne: "cancelled" },
  });
  return sameSlot !== null;
};

const isOwner = (appointment, user) =>
  appointment.patient.toString() === user._id.toString();

// GET /api/appointments (Admin: all of them, patient: only mine)
const getAppointments = async (req, res) => {
  const filter = req.user.role === "admin" ? {} : { patient: req.user._id };

  const appointments = await Appointment.find(filter)
    .populate("patient", "name email")
    .populate("doctor", "name specialty")
    .sort({ date: -1 });
  res.status(200).json(appointments);
};

// GET /api/appointments/:id (Owner or admin)
const getAppointmentById = async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) {
    return res.status(404).json({ message: "Appointment not found" });
  }
  if (!isOwner(appointment, req.user) && req.user.role !== "admin") {
    return res.status(403).json({ message: "This is not your appointment" });
  }

  await appointment.populate("patient", "name email");
  await appointment.populate("doctor", "name specialty");
  res.status(200).json(appointment);
};

// POST /api/appointments (Patient of this doctor)
const createAppointment = async (req, res) => {
  const { doctorId, date, reason } = req.body;

  if (!doctorId || !date || !reason) {
    return res.status(400).json({ message: "Doctor, date and reason are required" });
  }

  const doctor = await Doctor.findById(doctorId);
  if (!doctor) {
    return res.status(404).json({ message: "Doctor not found" });
  }
  if (!doctor.patients.includes(req.user._id)) {
    return res.status(403).json({ message: "Join this doctor before booking" });
  }

  const dateError = checkDate(date);
  if (dateError) {
    return res.status(400).json({ message: dateError });
  }
  if (await isSlotTaken(doctor._id, date)) {
    return res.status(409).json({ message: "This slot is already taken" });
  }

  const appointment = await Appointment.create({
    patient: req.user._id,
    doctor: doctor._id,
    date,
    reason,
  });
  res.status(201).json(appointment);
};

// PUT /api/appointments/:id (Owner, while it is still pending)
const updateAppointment = async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) {
    return res.status(404).json({ message: "Appointment not found" });
  }
  if (!isOwner(appointment, req.user)) {
    return res.status(403).json({ message: "This is not your appointment" });
  }
  if (appointment.status !== "pending") {
    return res.status(409).json({ message: "Only a pending appointment can be changed" });
  }

  if (req.body.date) {
    const dateError = checkDate(req.body.date);
    if (dateError) {
      return res.status(400).json({ message: dateError });
    }
    if (await isSlotTaken(appointment.doctor, req.body.date, appointment._id)) {
      return res.status(409).json({ message: "This slot is already taken" });
    }
    appointment.date = req.body.date;
  }
  appointment.reason = req.body.reason || appointment.reason;

  const updated = await appointment.save();
  res.status(200).json(updated);
};

// PUT /api/appointments/:id/status (Admin: confirms or cancels)
const updateStatus = async (req, res) => {
  const { status } = req.body;

  // "completed" is not accepted here: it is set when the report is written
  if (!["confirmed", "cancelled"].includes(status)) {
    return res.status(400).json({ message: "Status must be confirmed or cancelled" });
  }

  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) {
    return res.status(404).json({ message: "Appointment not found" });
  }
  if (["cancelled", "completed"].includes(appointment.status)) {
    return res.status(409).json({ message: `This appointment is already ${appointment.status}` });
  }

  appointment.status = status;
  const updated = await appointment.save();
  res.status(200).json(updated);
};

// DELETE /api/appointments/:id (Owner or admin)
const deleteAppointment = async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) {
    return res.status(404).json({ message: "Appointment not found" });
  }
  if (!isOwner(appointment, req.user) && req.user.role !== "admin") {
    return res.status(403).json({ message: "This is not your appointment" });
  }
  if (appointment.status === "completed") {
    return res.status(409).json({ message: "A completed appointment has a report and cannot be deleted" });
  }

  await Appointment.findByIdAndDelete(appointment._id);
  res.status(200).json({ message: "Appointment deleted", id: appointment._id });
};

module.exports = {
  getAppointments,
  getAppointmentById,
  createAppointment,
  updateAppointment,
  updateStatus,
  deleteAppointment,
};
