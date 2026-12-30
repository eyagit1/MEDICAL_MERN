const PatientFile = require("../models/patientFileModel");

// POST /api/files (Logged in: creates my own file)
const createMyFile = async (req, res) => {
  const { birthDate, phone, bloodType, allergies } = req.body;

  const fileExists = await PatientFile.findOne({ user: req.user._id });
  if (fileExists) {
    return res.status(409).json({ message: "You already have a medical file" });
  }

  const file = await PatientFile.create({
    user: req.user._id,
    birthDate,
    phone,
    bloodType,
    allergies,
  });
  res.status(201).json(file);
};

// GET /api/files/me (Logged in)
const getMyFile = async (req, res) => {
  const file = await PatientFile.findOne({ user: req.user._id });
  if (!file) {
    return res.status(404).json({ message: "Medical file not found" });
  }
  res.status(200).json(file);
};

// PUT /api/files/me (Logged in)
const updateMyFile = async (req, res) => {
  const file = await PatientFile.findOne({ user: req.user._id });
  if (!file) {
    return res.status(404).json({ message: "Medical file not found" });
  }

  file.birthDate = req.body.birthDate || file.birthDate;
  file.phone = req.body.phone || file.phone;
  file.bloodType = req.body.bloodType || file.bloodType;
  // ?? and not ||, so that the patient can empty this field
  file.allergies = req.body.allergies ?? file.allergies;

  const updated = await file.save();
  res.status(200).json(updated);
};

// DELETE /api/files/me (Logged in)
const deleteMyFile = async (req, res) => {
  const file = await PatientFile.findOneAndDelete({ user: req.user._id });
  if (!file) {
    return res.status(404).json({ message: "Medical file not found" });
  }
  res.status(200).json({ message: "Medical file deleted" });
};

// GET /api/files (Admin)
const getAllFiles = async (req, res) => {
  const files = await PatientFile.find().populate("user", "name email");
  res.status(200).json(files);
};

module.exports = { createMyFile, getMyFile, updateMyFile, deleteMyFile, getAllFiles };
