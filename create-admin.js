const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const AuthSchema = require("./schema/auth.schema");
require("dotenv").config();

async function createAdmin() {
  try {
    const dbUri = process.env.MONGO_URI;
    console.log("Connecting to database...");
    await mongoose.connect(dbUri);

    const adminEmail = "admin@gmail.com";
    const adminUsername = "admin";
    const adminPassword = "AdminPassword123!";

    // Check if admin already exists
    const existingAdmin = await AuthSchema.findOne({ email: adminEmail });
    if (existingAdmin) {
      console.log("Admin account with this email already exists.");
      process.exit(0);
    }

    const hashedPassword = await bcrypt.hash(adminPassword, 14);

    const admin = new AuthSchema({
      username: adminUsername,
      email: adminEmail,
      password: hashedPassword,
      role: "admin",
      birth_year: 1995,
      isVerified: true
    });

    await admin.save();
    console.log("-----------------------------------------");
    console.log("Admin account created successfully!");
    console.log(`Email: ${adminEmail}`);
    console.log(`Username: ${adminUsername}`);
    console.log(`Password: ${adminPassword}`);
    console.log("-----------------------------------------");
    console.log("Note: You can now log in and access /admin-panel.html");

    process.exit(0);
  } catch (error) {
    console.error("Error creating admin:", error.message);
    process.exit(1);
  }
}

createAdmin();
