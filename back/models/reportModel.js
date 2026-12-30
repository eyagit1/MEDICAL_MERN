const mongoose = require("mongoose");

// Model 5: consultation report, written by an admin for one appointment
const reportSchema = new mongoose.Schema(
  {
    appointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Appointment",
      required: [true, "Appointment is required"],
      unique: true,
    },
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    diagnosis: {
      type: String,
      required: [true, "Diagnosis is required"],
      trim: true,
    },
    treatment: {
      type: String,
      required: [true, "Treatment is required"],
      trim: true,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Report", reportSchema);
