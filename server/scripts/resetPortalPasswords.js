
require("dotenv").config();

const mongoose = require("mongoose");

require("../models/Role");

const User = require("../models/User");
const connectDB = require("../config/db");

const resetPortalPasswords = async () => {
    try {
        const password = process.env.PORTAL_TEST_PASSWORD;

        if (!password || password.length < 8) {
            throw new Error(
                "Please configure PORTAL_TEST_PASSWORD with at least 8 characters in .env"
            );
        }

        await connectDB();

        const users = await User.find().populate(
            "role",
            "roleId name code"
        );

        let updatedCount = 0;

        for (const user of users) {

            // Preserve the existing Super Admin password.
            if (user.role?.roleId === 1) {
                continue;
            }

            user.password = password;

            // The User model's pre-save hook hashes this password.
            await user.save();

            console.log(
                `Password updated: ${user.role.name} | ${user.email}`
            );

            updatedCount++;
        }

        console.log("\nPortal password reset completed.");
        console.log(`Updated accounts: ${updatedCount}`);
        console.log("Super Admin password was preserved.");

    } catch (error) {
        console.error("Password Reset Error:", error);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
    }
};

resetPortalPasswords();
