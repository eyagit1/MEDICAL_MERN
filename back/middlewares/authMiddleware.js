const jwt = require("jsonwebtoken");
const User = require("../models/userModel");

// Sentinel: only lets the request continue with a valid "Bearer <token>"
const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Not authorized, no token provided" });
  }

  try {
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = await User.findById(decoded.id).select("-password");

    if (!req.user) {
      return res.status(401).json({ message: "Not authorized, user not found" });
    }

    next();
  } catch (err) {
    res.status(401).json({ message: "Not authorized, invalid or expired token" });
  }
};

// Always placed after protect, because it reads req.user
const adminOnly = (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Access denied: administrators only" });
  }
  next();
};

module.exports = { protect, adminOnly };
