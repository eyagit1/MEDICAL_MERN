const mongoose = require("mongoose");

// Model 2: medical file, 1:1 with User ("unique" allows one file per user)
const patientFileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    birthDate: {
      type: Date,
      required: [true, "Birth date is required"],
    },
    phone: {
      type: String,
      required: [true, "Phone is required"],
      trim: true,
    },
    bloodType: {
      type: String,
      enum: ["Unknown", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
      default: "Unknown",
    },
    allergies: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("PatientFile", patientFileSchema);
