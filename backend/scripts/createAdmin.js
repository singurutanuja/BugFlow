
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const readline = require("readline/promises");
const User = require("../models/User");
const connectDB = require("../config/db");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const createAdmin = async () => {
  try {
    const name = await rl.question("Admin name: ");
    const email = await rl.question("Admin email: ");
    const password = await rl.question("Admin password: ");

    if (!name || !email || password.length < 12) {
      throw new Error("Enter all details. Password must be at least 12 characters.");
    }

    await connectDB();

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      throw new Error("This email is already registered. Choose another email.");
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const admin = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "admin"
    });

    console.log("Admin created successfully!");
    console.log("Admin email:", admin.email);

  } catch (error) {
    console.error("Admin creation failed:", error.message);
  } finally {
    rl.close();
    await mongoose.disconnect();
  }
};

createAdmin();
