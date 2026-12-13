
require("dotenv").config();

const mongoose = require("mongoose");
const Role = require("../models/Role");

const roles = [
    { roleId: 1, name: "Super Admin", code: "SUPER_ADMIN" },
    { roleId: 2, name: "Admin", code: "ADMIN" },
    { roleId: 3, name: "HRMS", code: "HRMS" },
    { roleId: 5, name: "LMS", code: "LMS" },
    { roleId: 6, name: "Teachers", code: "TEACHER" },
    { roleId: 7, name: "Students", code: "STUDENT" },
    { roleId: 8, name: "Parents", code: "PARENT" },
    { roleId: 9, name: "Account & Finance", code: "ACCOUNT_FINANCE" },
    { roleId: 10, name: "Administration", code: "ADMINISTRATION" },
    { roleId: 11, name: "Library", code: "LIBRARY" },
    { roleId: 12, name: "Transport", code: "TRANSPORT" },
    { roleId: 13, name: "Examination Controller", code: "EXAM_CONTROLLER" },
    { roleId: 14, name: "Inventories & Store", code: "INVENTORY_STORE" },
    { roleId: 15, name: "Hostel", code: "HOSTEL" },
    { roleId: 17, name: "Sports", code: "SPORTS" },
    { roleId: 18, name: "Events & Activities", code: "EVENT_ACTIVITIES" },
    { roleId: 19, name: "Maintenance & Facilities", code: "MAINTENANCE" }
];

const seedRoles = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB Connected:", mongoose.connection.name);

        for (const role of roles) {
            await Role.updateOne(
                { roleId: role.roleId },
                {
                    $set: {
                        name: role.name,
                        code: role.code,
                        status: "ACTIVE"
                    }
                },
                { upsert: true }
            );
        }

        console.log(`${roles.length} roles seeded successfully.`);

    } catch (error) {
        console.error("Role Seeding Failed:", error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.connection.close();
        console.log("MongoDB connection closed.");
    }
};

seedRoles();
