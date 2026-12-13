/**
 * setPasswords.js
 *
 * PERMANENT ADMIN TOOL — set known passwords for specific users.
 *
 * Usage:
 *   node scripts/setPasswords.js
 *
 * Edit the PASSWORDS object below with your desired email → password mapping.
 * Safe to run any time. Overwrites passwords for the listed emails only.
 */

require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

// ─────────────────────────────────────────────
// EDIT THIS MAP — email → desired password
// ─────────────────────────────────────────────
const PASSWORDS = {
    "ubaidsoomro505@gmail.com": "UbaSis10786@",
    "admin@modernschool.local": "Admin@123",
    "hrms@modernschool.local": "Hrms@123",
    "lms@modernschool.local": "Lms@123",
    "teacher@modernschool.local": "Teacher@123",
    "student@modernschool.local": "Student@123",
    "parent@modernschool.local": "Parent@123",
    "account_finance@modernschool.local": "Finance@123",
    "administration@modernschool.local": "Admin2@123",
    "library@modernschool.local": "Library@123",
    "transport@modernschool.local": "Transport@123",
    "exam_controller@modernschool.local": "Exam@123",
    "inventory_store@modernschool.local": "Inventory@123",
    "hostel@modernschool.local": "Hostel@123",
    "sports@modernschool.local": "Sports@123",
    "event_activities@modernschool.local": "Events@123",
    "maintenance@modernschool.local": "Maintenance@123"
};
// ─────────────────────────────────────────────

const BCRYPT_ROUNDS = 12;

(async () => {
    const start = Date.now();
    console.log("🔐 Setting passwords for users...\n");

    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("✅ Connected to MongoDB\n");

        let updated = 0;
        let notFound = 0;

        for (const [email, password] of Object.entries(PASSWORDS)) {
            const hash = await bcrypt.hash(password, BCRYPT_ROUNDS);

            const result = await User.updateOne(
                { email },
                {
                    $set: {
                        password: hash,
                        // Reset fields if they exist (harmless if schema doesn't have them)
                        isActive: true,
                        status: "ACTIVE",
                        failedAttempts: 0,
                        lockUntil: null,
                        isFirstLogin: false
                    }
                }
            );

            if (result.matchedCount > 0) {
                console.log(`  ✅ ${email.padEnd(40)} → ${password}`);
                updated++;
            } else {
                console.log(`  ⚠️  ${email.padEnd(40)} → user not found`);
                notFound++;
            }
        }

        console.log("\n═══════════════════════════════════════════════════");
        console.log(`✅ ${updated} password(s) set`);
        if (notFound > 0) console.log(`⚠️  ${notFound} email(s) not found in database`);
        console.log(`⏱  Done in ${Date.now() - start}ms`);
        console.log("═══════════════════════════════════════════════════\n");
        console.log("Now test login with these credentials.");

        await mongoose.disconnect();
    } catch (err) {
        console.error("\n❌ ERROR:", err.message);
        console.error(err);
        await mongoose.disconnect();
        process.exit(1);
    }
})();