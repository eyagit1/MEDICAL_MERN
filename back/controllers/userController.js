const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/userModel");
const PatientFile = require("../models/patientFileModel");
const Doctor = require("../models/doctorModel");
const Appointment = require("../models/appointmentModel");

const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: "1d" });
};

// POST /api/users/register (Public)
const registerUser = async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "Name, email and password are required" });
  }
  // Checked here because the model only sees the hash
  if (password.length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters long" });
  }

  const userExists = await User.findOne({ email });
  if (userExists) {
    return res.status(409).json({ message: "Email is already registered" });
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  // The role is never read from req.body: nobody can register as admin
  const user = await User.create({ name, email, password: hashedPassword });

  res.status(201).json({
    token: generateToken(user._id, user.role),
    user: { _id: user._id, name: user.name, email: user.email, role: user.role },
  });
};

// POST /api/users/login (Public)
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const user = await User.findOne({ email });

  // Same message in both cases: we do not reveal which emails exist
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  res.status(200).json({
    token: generateToken(user._id, user.role),
    user: { _id: user._id, name: user.name, email: user.email, role: user.role },
  });
};

// GET /api/users/profile (Logged in)
const getUserProfile = async (req, res) => {
  res.status(200).json(req.user);
};

// PUT /api/users/profile (Logged in: changes my name and/or my password)
const updateUserProfile = async (req, res) => {
  const { name, currentPassword, newPassword } = req.body;
  // Read again, because protect removes the password from req.user
  const user = await User.findById(req.user._id);

  if (newPassword) {
    if (newPassword.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters long" });
    }
    // 400 and not 401: the token is valid, only this field is wrong
    if (!currentPassword || !(await bcrypt.compare(currentPassword, user.password))) {
      return res.status(400).json({ message: "Current password is incorrect" });
    }
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
  }
  user.name = name || user.name;

  await user.save();
  res.status(200).json({ _id: user._id, name: user.name, email: user.email, role: user.role });
};

// GET /api/users (Admin)
const getAllUsers = async (req, res) => {
  const users = await User.find().select("-password").sort({ createdAt: -1 });
  res.status(200).json(users);
};

// DELETE /api/users/:id (Admin: only a patient without appointments)
const deleteUser = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }
  if (user.role === "admin") {
    return res.status(403).json({ message: "An administrator cannot be deleted" });
  }

  const appointment = await Appointment.findOne({ patient: user._id });
  if (appointment) {
    return res.status(409).json({ message: "This patient has appointments and cannot be deleted" });
  }

  // Removes everything that points to this patient, then the account
  await PatientFile.findOneAndDelete({ user: user._id });
  await Doctor.updateMany({ patients: user._id }, { $pull: { patients: user._id } });
  await User.findByIdAndDelete(user._id);
  res.status(200).json({ message: "Patient deleted", id: user._id });
};

module.exports = {
  registerUser,
  loginUser,
  getUserProfile,
  updateUserProfile,
  getAllUsers,
  deleteUser,
};
