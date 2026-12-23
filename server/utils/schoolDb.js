// utils/schoolDb.js
const mongoose = require("mongoose");
const { ALL_BRANCH_MODELS } = require("../models/BranchPerson");

const MONGO_URI = process.env.MONGO_URI; // e.g. mongodb://localhost:27017/school_information_system
const MONGO_BASE = process.env.MONGO_BASE || "mongodb://localhost:27017";

// Derive base URI without the trailing /dbName segment
const baseUri = (() => {
    if (!MONGO_URI) return MONGO_BASE;
    // strip trailing /dbName (with or without query string)
    return MONGO_URI.replace(/\/[^/?]+(\?|$)/, "/$1").replace(/\/$/, "");
})();

/**
 * Build a valid MongoDB database name from a school code.
 * MongoDB forbids: / \ . " $ * < > : | ? and whitespace.
 * We uppercase, replace anything not A-Z/0-9/_ with "_",
 * collapse repeats, and trim leading/trailing underscores.
 *
 *   "HELLOW 123 BRANCH"  ->  "school_HELLOW_123_BRANCH"
 *   "abc-school"         ->  "school_ABC_SCHOOL"
 *   "  campus 1 "        ->  "school_CAMPUS_1"
 */
function buildDbName(code) {
    const safe = String(code)
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9_]/g, "_")   // replace anything not A-Z, 0-9, _ with _
        .replace(/_+/g, "_")           // collapse multiple underscores
        .replace(/^_+|_+$/g, "");      // trim leading/trailing underscores

    if (!safe) throw new Error("School code is empty or invalid for DB name");
    return `school_${safe}`;
}

function schoolUri(dbName) {
    return `${baseUri}/${dbName}`;
}

/**
 * Create a fresh database connection for a school.
 */
async function connectSchoolDb(dbName) {
    const conn = mongoose.createConnection(schoolUri(dbName), {
        // keep default options; mongoose 6+ doesn't need useNewUrlParser
    });
    await conn.asPromise();
    return conn;
}

/**
 * Provision a brand-new school database.
 *  - Creates the DB by creating every collection explicitly (Mongo creates DB on first collection)
 *  - Ensures indexes are built for every schema
 */
async function provisionSchoolDatabase(dbName) {
    const conn = await connectSchoolDb(dbName);
    try {
        // Force DB creation by creating a tiny metadata collection
        await conn.db.collection("_meta").insertOne({
            createdAt: new Date(),
            dbName
        });

        // Pre-create every collection + build indexes
        for (const entry of ALL_BRANCH_MODELS) {
            // conn.model(name, schema, collection) registers the model
            const Model = conn.models[entry.key]
                ? conn.models[entry.key]
                : conn.model(entry.key, entry.schema, entry.collection);

            // createCollection ensures the collection exists even with no docs
            try {
                await conn.db.createCollection(entry.collection);
            } catch (err) {
                // 48 = NamespaceExists — safe to ignore
                if (err.code !== 48 && err.codeName !== "NamespaceExists") {
                    throw err;
                }
            }

            // Build indexes (also creates collection if needed)
            await Model.createIndexes();
        }
    } finally {
        await conn.close();
    }
}

/**
 * Drop a school database.
 */
async function dropSchoolDatabase(dbName) {
    const conn = await connectSchoolDb(dbName);
    try {
        await conn.db.dropDatabase();
    } finally {
        await conn.close();
    }
}

module.exports = {
    buildDbName,
    connectSchoolDb,
    provisionSchoolDatabase,
    dropSchoolDatabase,
    schoolUri
};