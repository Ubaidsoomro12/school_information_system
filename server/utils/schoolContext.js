const mongoose = require("mongoose");
const School = require("../models/School");
const User = require("../models/User");
const { buildDbName } = require("./schoolDb");

const branchConnections = new Map();

async function getBranchConnection(dbName) {
    if (branchConnections.has(dbName)) {
        return branchConnections.get(dbName);
    }

    const baseUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017";
    const url = new URL(baseUri);
    url.pathname = `/${dbName}`;

    const conn = await mongoose
        .createConnection(url.toString())
        .asPromise();

    branchConnections.set(dbName, conn);
    return conn;
}

async function getSchoolContext(req) {
    const authUser = req.user;

    if (!authUser) {
        const err = new Error("Not authenticated");
        err.statusCode = 401;
        throw err;
    }

    const fullUser = await User.findById(authUser._id)
        .select("name email role school")
        .lean();

    if (!fullUser) {
        const err = new Error("User not found");
        err.statusCode = 401;
        throw err;
    }

    if (!fullUser.school) {
        const err = new Error(
            "This admin account is not linked to any school branch"
        );
        err.statusCode = 403;
        throw err;
    }

    const school = await School.findById(fullUser.school).lean();
    if (!school) {
        const err = new Error("School branch not found");
        err.statusCode = 404;
        throw err;
    }

    const dbName = school.dbName || buildDbName(school.code);
    const branchConn = await getBranchConnection(dbName);

    return { school, dbName, branchConn, user: fullUser };
}

module.exports = {
    getSchoolContext,
    getBranchConnection
};