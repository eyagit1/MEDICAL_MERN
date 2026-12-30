const Report = require("../models/reportModel");
const Appointment = require("../models/appointmentModel");

// Nested populate: loads the appointment, then the doctor inside it
const appointmentWithDoctor = {
  path: "appointment",
  select: "date reason doctor",
  populate: { path: "doctor", select: "name specialty" },
};

// GET /api/reports (Admin: all of them, patient: only mine)
const getReports = async (req, res) => {
  const filter = req.user.role === "admin" ? {} : { patient: req.user._id };

  const reports = await Report.find(filter)
    .populate("patient", "name email")
    .populate(appointmentWithDoctor)
    .sort({ createdAt: -1 });
  res.status(200).json(reports);
};

// GET /api/reports/:id (Owner or admin)
const getReportById = async (req, res) => {
  const report = await Report.findById(req.params.id);
  if (!report) {
    return res.status(404).json({ message: "Report not found" });
  }
  if (
    report.patient.toString() !== req.user._id.toString() &&
    req.user.role !== "admin"
  ) {
    return res.status(403).json({ message: "This is not your report" });
  }

  await report.populate("patient", "name email");
  await report.populate(appointmentWithDoctor);
  res.status(200).json(report);
};

// POST /api/reports (Admin: closes a confirmed appointment)
const createReport = async (req, res) => {
  const { appointmentId, diagnosis, treatment } = req.body;

  const appointment = await Appointment.findById(appointmentId);
  if (!appointment) {
    return res.status(404).json({ message: "Appointment not found" });
  }
  if (appointment.status !== "confirmed") {
    return res.status(409).json({ message: "Only a confirmed appointment can receive a report" });
  }

  const report = await Report.create({
    appointment: appointment._id,
    patient: appointment.patient,
    diagnosis,
    treatment,
  });

  appointment.status = "completed";
  await appointment.save();

  res.status(201).json(report);
};

// PUT /api/reports/:id (Admin)
const updateReport = async (req, res) => {
  const report = await Report.findById(req.params.id);
  if (!report) {
    return res.status(404).json({ message: "Report not found" });
  }

  report.diagnosis = req.body.diagnosis || report.diagnosis;
  report.treatment = req.body.treatment || report.treatment;

  const updated = await report.save();
  res.status(200).json(updated);
};

// DELETE /api/reports/:id (Admin: the appointment becomes "confirmed" again)
const deleteReport = async (req, res) => {
  const report = await Report.findByIdAndDelete(req.params.id);
  if (!report) {
    return res.status(404).json({ message: "Report not found" });
  }

  await Appointment.findByIdAndUpdate(report.appointment, { status: "confirmed" });
  res.status(200).json({ message: "Report deleted", id: report._id });
};

module.exports = { getReports, getReportById, createReport, updateReport, deleteReport };
