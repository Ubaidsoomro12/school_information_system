
require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../models/User");

const createOwner = async () => {
    try {
        // Check required Owner details
        const { OWNER_NAME, OWNER_EMAIL, OWNER_PASSWORD } = process.env;

        if (!OWNER_NAME || !OWNER_EMAIL || !OWNER_PASSWORD) {
            throw new Error("Please configure OWNER_NAME, OWNER_EMAIL and OWNER_PASSWORD in .env");
        }

        if (OWNER_PASSWORD.length < 8) {
            throw new Error("Owner password must contain at least 8 characters.");
        }

        // Connect to MongoDB
        await connectDB();

        // Prevent duplicate Super Admin accounts
        const existingOwner = await User.findOne({
            role: "SUPER_ADMIN"
        });

        if (existingOwner) {
            console.log("A Super Admin account already exists.");
            return;
        }

        // Check whether the email is already registered
        const existingUser = await User.findOne({
            email: OWNER_EMAIL.toLowerCase().trim()
        });

        if (existingUser) {
            throw new Error("This email address is already registered.");
        }

        // Create the initial Owner account
        const owner = new User({
            name: OWNER_NAME,
            email: OWNER_EMAIL,
            password: OWNER_PASSWORD,
            role: "SUPER_ADMIN",
            status: "ACTIVE"
        });

        await owner.save();

        console.log("--------------------------------");
        console.log("Super Admin Owner created successfully!");
        console.log(`Owner Name: ${owner.name}`);
        console.log(`Owner Email: ${owner.email}`);
        console.log(`Owner Role: ${owner.role}`);
        console.log("--------------------------------");

    } catch (error) {
        console.error("Owner Creation Failed:", error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
        console.log("MongoDB connection closed.");
    }
};

createOwner();
