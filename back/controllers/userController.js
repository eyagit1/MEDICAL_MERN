const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/userModel");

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

// GET /api/users (Admin)
const getAllUsers = async (req, res) => {
  const users = await User.find().select("-password").sort({ createdAt: -1 });
  res.status(200).json(users);
};

module.exports = { registerUser, loginUser, getUserProfile, getAllUsers };
