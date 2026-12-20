const mongoose = require("mongoose");
require("dotenv").config();

async function audit() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const db = mongoose.connection.db;

        console.log("\nDATABASE COLLECTIONS");
        const collections = await db.listCollections().toArray();
        console.log(collections.map(item => item.name));

        console.log("\nUSER FIELD AUDIT");
        const users = await db.collection("users").find(
            {},
            {
                projection: {
                    tokenVersion: 1,
                    branchAccess: 1,
                    branchIds: 1,
                    role: 1
                }
            }
        ).toArray();

        console.log("Total users:", users.length);
        console.log("Missing tokenVersion:", users.filter(u => u.tokenVersion === undefined).length);
        console.log("Missing branchAccess:", users.filter(u => u.branchAccess === undefined).length);
        console.log("Missing branchIds:", users.filter(u => u.branchIds === undefined).length);
        console.log("Empty branchIds:", users.filter(u => !u.branchIds || u.branchIds.length === 0).length);

        const roles = await db.collection("roles").find({}).toArray();
        const roleIds = new Set(roles.map(r => String(r._id)));
        const invalidReferences = users.filter(u => !roleIds.has(String(u.role)));

        console.log("\nROLE REFERENCE AUDIT");
        console.log("Valid role references:", users.length - invalidReferences.length);
        console.log("Missing role references:", invalidReferences.length);

    } catch (error) {
        console.error("Audit failed:", error.message);
    } finally {
        await mongoose.disconnect();
    }
}

audit();
