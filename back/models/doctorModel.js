const mongoose = require("mongoose");

// Model 3: Many-to-Many with User
// A doctor has many patients, and a patient can be in the list of many doctors
const doctorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Doctor name is required"],
      trim: true,
    },
    specialty: {
      type: String,
      required: [true, "Specialty is required"],
      trim: true,
    },
    bio: {
      type: String,
      trim: true,
      default: "",
    },
    patients: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
  },
  { timestamps: true },
);

module.exports = mongoose.model("Doctor", doctorSchema);
