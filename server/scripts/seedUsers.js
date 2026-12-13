
require("dotenv").config();

const mongoose = require("mongoose");

const User = require("../models/User");
const Role = require("../models/Role");

const SUPER_ADMIN_EMAIL = "ubaidsoomro505@gmail.com";

const seedUsers = async () => {
    try {
        // Check environment configuration
        if (!process.env.MONGO_URI) {
            throw new Error("MONGO_URI is missing from .env");
        }

        if (!process.env.DEMO_USER_PASSWORD) {
            throw new Error("DEMO_USER_PASSWORD is missing from .env");
        }

        if (process.env.DEMO_USER_PASSWORD.length < 8) {
            throw new Error("Demo password must contain at least 8 characters.");
        }

        // Connect MongoDB
        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB connected:", mongoose.connection.name);

        // Get all active roles
        const roles = await Role.find({ status: "ACTIVE" })
            .sort({ roleId: 1 });

        if (roles.length !== 17) {
            throw new Error(
                `Expected 17 active roles, but found ${roles.length}.`
            );
        }

        let createdCount = 0;
        let updatedCount = 0;
        let skippedCount = 0;

        console.log("\nStarting user seeding...\n");

        for (const role of roles) {

            // Keep the existing Super Admin email.
            // Generate other emails from the role code.
            const email =
                role.roleId === 1
                    ? SUPER_ADMIN_EMAIL
                    : `${role.code.toLowerCase()}@modernschool.local`;

            // Use the native collection to safely inspect legacy role values.
            const existingUser = await User.collection.findOne({ email });

            // If the account already exists, do not overwrite its password.
            if (existingUser) {

                const existingRole = existingUser.role;

                const roleMatches =
                    existingRole?.toString() === role._id.toString() ||
                    existingRole === role.code;

                if (!roleMatches) {
                    if (
                        role.roleId === 1 &&
                        existingRole === "SUPER_ADMIN"
                    ) {
                        // Migrate the existing Super Admin role string
                        // to the correct Role ObjectId.
                        await User.collection.updateOne(
                            { _id: existingUser._id },
                            {
                                $set: {
                                    role: role._id
                                }
                            }
                        );

                        console.log(
                            `UPDATED: ${role.name} | ${email} | roleId: ${role.roleId}`
                        );

                        updatedCount++;
                        continue;
                    }

                    throw new Error(
                        `Existing email ${email} has an incorrect role reference.`
                    );
                }

                // Fix the legacy Super Admin string if necessary.
                if (existingRole === role.code) {
                    await User.collection.updateOne(
                        { _id: existingUser._id },
                        {
                            $set: {
                                role: role._id
                            }
                        }
                    );

                    console.log(`UPDATED ROLE REFERENCE: ${email}`);
                    updatedCount++;
                    continue;
                }

                console.log(`SKIPPED: ${email} already exists.`);
                skippedCount++;
                continue;
            }

            // Create a new user with a Role ObjectId reference.
            // User.js automatically hashes the password before saving.
            await User.create({
                name: `${role.name} User`,
                email: email,
                password: process.env.DEMO_USER_PASSWORD,
                role: role._id,
                status: "ACTIVE",
                isEmailVerified: true
            });

            console.log(
                `CREATED: ${role.name} | ${email} | roleId: ${role.roleId}`
            );

            createdCount++;
        }

        console.log("\n==================================");
        console.log("USER SEEDING COMPLETED");
        console.log("==================================");
        console.log("Total active roles:", roles.length);
        console.log("New users created:", createdCount);
        console.log("Existing users updated:", updatedCount);
        console.log("Existing users skipped:", skippedCount);
        console.log("==================================");

    } catch (error) {
        console.error("\nUser Seeding Failed:", error.message);
        process.exitCode = 1;

    } finally {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.connection.close();
            console.log("\nMongoDB connection closed.");
        }
    }
};

seedUsers();
