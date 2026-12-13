
require("dotenv").config();

const mongoose = require("mongoose");
const User = require("../models/User");
const Role = require("../models/Role");

const migrateUserRoles = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB connected.");

        const email = "ubaidsoomro505@gmail.com";

        const user = await User.collection.findOne({ email });

        if (!user) {
            throw new Error("Super Admin user not found.");
        }

        const superAdminRole = await Role.findOne({
            roleId: 1,
            code: "SUPER_ADMIN",
            status: "ACTIVE"
        });

        if (!superAdminRole) {
            throw new Error("Super Admin role not found.");
        }

        // Change only the role reference.
        // Do not modify the existing password hash.
        await User.collection.updateOne(
            { _id: user._id },
            {
                $set: {
                    role: superAdminRole._id
                }
            }
        );

        console.log("Super Admin user role updated successfully.");
        console.log("Role ID:", superAdminRole.roleId);
        console.log("Role:", superAdminRole.name);

    } catch (error) {
        console.error("Migration Error:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

migrateUserRoles();
