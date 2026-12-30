// Creates the first admin and some doctors. Run once with: npm run seed
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const connectDB = require("./config/db");
const User = require("./models/userModel");
const Doctor = require("./models/doctorModel");

const doctors = [
  { name: "Dr. Leila Mansour", specialty: "Cardiology", bio: "Heart and blood pressure follow-up." },
  { name: "Dr. Karim Trabelsi", specialty: "Dermatology", bio: "Skin, hair and nail conditions." },
  { name: "Dr. Sonia Jaziri", specialty: "Pediatrics", bio: "Care for infants, children and teenagers." },
];

const seed = async () => {
  try {
    const { ADMIN_EMAIL, ADMIN_PASSWORD, MONGODB_URI } = process.env;
    if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
      throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD are required in .env");
    }
    await connectDB(MONGODB_URI);

    // Nothing is deleted: we only add what is missing
    const adminExists = await User.findOne({ email: ADMIN_EMAIL });
    if (!adminExists) {
      const password = await bcrypt.hash(ADMIN_PASSWORD, 10);
      await User.create({ name: "Administrator", email: ADMIN_EMAIL, password, role: "admin" });
      console.log("Admin created");
    }

    const doctorCount = await Doctor.countDocuments();
    if (doctorCount === 0) {
      await Doctor.create(doctors);
      console.log("Doctors created");
    }
  } catch (err) {
    console.error("Seed error:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seed();
