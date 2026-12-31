const mongoose = require("mongoose");

// Model 4: 1:N (one doctor has many appointments, one patient has many appointments)
const appointmentSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: [true, "Doctor is required"],
    },
    date: {
      type: Date,
      required: [true, "Date is required"],
    },
    reason: {
      type: String,
      required: [true, "Reason is required"],
      trim: true,
    },
    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled", "completed"],
      default: "pending",
    },
  },
  { timestamps: true },
);

// One active appointment per doctor and date, guaranteed by MongoDB itself.
// Cancelled appointments are not in the index, so their slot is free again.
appointmentSchema.index(
  { doctor: 1, date: 1 },
  {
    unique: true,
    partialFilterExpression: { status: { $in: ["pending", "confirmed", "completed"] } },
  },
);

module.exports = mongoose.model("Appointment", appointmentSchema);
