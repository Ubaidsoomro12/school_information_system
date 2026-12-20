const mongoose = require("mongoose");

// Collections pre-created in every school's own database.
const BASE_COLLECTIONS = [
    "students",
    "teachers",
    "staff",
    "management",
    "classes",
    "sections",
    "subjects",
    "fees",
    "attendance",
    "exams",
    "notifications"
];

// Turn a school code into a safe, unique database name.
// "MS-GUL" -> "school_ms_gul"
function buildDbName(code) {
    const clean = String(code || "")
        .toUpperCase()
        .replace(/[^A-Z0-9]+/g, "_")
        .replace(/^_+|_+$/g, "");

    if (!clean) {
        throw new Error("Invalid school code for database name");
    }

    return `school_${clean}`;
}

// Get a Db handle for a given database name, reusing the main connection.
function getSchoolDb(dbName) {
    return mongoose.connection.client.db(dbName);
}

// Create the school database with its base collections.
async function provisionSchoolDatabase(dbName) {
    const db = getSchoolDb(dbName);

    const existing = await db.listCollections().toArray();
    const existingNames = new Set(existing.map((c) => c.name));

    for (const col of BASE_COLLECTIONS) {
        if (!existingNames.has(col)) {
            await db.createCollection(col);
        }
    }

    return db;
}

// Drop the school database entirely.
async function dropSchoolDatabase(dbName) {
    const db = getSchoolDb(dbName);
    await db.dropDatabase();
}

module.exports = {
    BASE_COLLECTIONS,
    buildDbName,
    getSchoolDb,
    provisionSchoolDatabase,
    dropSchoolDatabase
};