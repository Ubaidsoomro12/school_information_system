const User = require("../models/User");

/**
 * Ensures every user has a non-empty phone value.
 * Runs once at server boot. Safe to run repeatedly.
 */
async function backfillMissingPhones() {
    try {
        const result = await User.updateMany(
            {
                $or: [
                    { phone: { $exists: false } },
                    { phone: null },
                    { phone: "" }
                ]
            },
            { $set: { phone: "0000000000" } }
        );

        if (result.modifiedCount > 0) {
            console.log(
                `[backfillPhones] Set placeholder phone on ${result.modifiedCount} user(s).`
            );
        }
    } catch (err) {
        console.error("[backfillPhones] error:", err.message);
    }
}

module.exports = { backfillMissingPhones };