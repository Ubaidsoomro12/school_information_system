
require("dotenv").config();

const mongoose = require("mongoose");
const User = require("../models/User");
const Role = require("../models/Role");

const seedRoleUsers = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB connected successfully.");

        const demoPassword = process.env.DEMO_USER_PASSWORD;

        if (!demoPassword || demoPassword.length < 8) {
            throw new Error(
                "Please configure DEMO_USER_PASSWORD in your .env file."
            );
        }

        const roles = await Role.find({ status: "ACTIVE" })
            .sort({ roleId: 1 });

        for (const role of roles) {

            // Preserve the existing Super Admin account.
            const email = role.roleId === 1
                ? "ubaidsoomro505@gmail.com"
                : `${role.code.toLowerCase()}@modernschool.local`;

            const existingUser = await User.findOne({ email });

            if (existingUser) {
                const existingRole = await Role.findById(existingUser.role);

                if (
                    !existingRole ||
                    existingRole.roleId !== role.roleId
                ) {
                    throw new Error(
                        `Existing email ${email} has an incorrect role reference.`
                    );
                }

                console.log(`EXISTS: ${email}`);
                continue;
            }

            await User.create({
                name: role.name,
                email: email,
                password: demoPassword,
                role: role._id,
                status: "ACTIVE",
                isEmailVerified: true
            });

            console.log(
                `CREATED: ${role.name} | ${email} | Role ID: ${role.roleId}`
            );
        }

        console.log("\nAll role users processed successfully.");

    } catch (error) {
        console.error("Seeder Error:", error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
    }
};

seedRoleUsers();
