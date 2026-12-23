const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/User");

// Verify user authentication
const protect = async (req, res, next) => {
    try {
        // Check authentication cookie
        const token = req.cookies?.token;

        if (!token) {
            return res.status(401).json({
                success: false,
                code: "NO_TOKEN",
                message: "Authentication required. Please log in."
            });
        }

        // Require configured JWT secret
        if (!process.env.JWT_SECRET) {
            console.error("JWT_SECRET is not configured.");

            return res.status(500).json({
                success: false,
                message: "Authentication service is not configured."
            });
        }

        // Verify JWT signature and expiration
        let decoded;
        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET);
        } catch (jwtErr) {
            if (jwtErr.name === "TokenExpiredError") {
                return res.status(401).json({
                    success: false,
                    code: "TOKEN_EXPIRED",
                    message: "Your session has expired. Please log in again."
                });
            }
            return res.status(401).json({
                success: false,
                code: "TOKEN_INVALID",
                message: "Invalid session. Please log in again."
            });
        }

        // Validate JWT payload
        if (
            !decoded.id ||
            !mongoose.Types.ObjectId.isValid(decoded.id) ||
            !Number.isInteger(decoded.tokenVersion)
        ) {
            return res.status(401).json({
                success: false,
                code: "TOKEN_INVALID",
                message: "Invalid session. Please log in again."
            });
        }

        // Get latest user information from MongoDB
        const user = await User.findById(decoded.id)
            .select("-password")
            .populate("role", "roleId name code status");

        if (!user) {
            return res.status(401).json({
                success: false,
                code: "USER_NOT_FOUND",
                message: "User account not found. Please log in again."
            });
        }

        // Verify token version against database
        if (decoded.tokenVersion !== user.tokenVersion) {
            return res.status(401).json({
                success: false,
                code: "TOKEN_REVOKED",
                message: "Your session has been revoked. Please log in again."
            });
        }

        // Check current account status
        if (
            user.status !== "ACTIVE" ||
            user.isActive !== true
        ) {
            return res.status(403).json({
                success: false,
                code: "ACCOUNT_INACTIVE",
                message: "Your account is inactive or suspended."
            });
        }

        // Check whether account is temporarily locked
        if (user.isLocked()) {
            return res.status(423).json({
                success: false,
                code: "ACCOUNT_LOCKED",
                message: "Your account is temporarily locked."
            });
        }

        // Check current role status
        if (!user.role || user.role.status !== "ACTIVE") {
            return res.status(403).json({
                success: false,
                code: "ROLE_INACTIVE",
                message: "Your assigned role is unavailable."
            });
        }

        // Attach authenticated user to request
        req.user = user;

        next();

    } catch (error) {
        console.error("Authentication Middleware Error:", error);

        return res.status(500).json({
            success: false,
            message: "Authentication verification failed."
        });
    }
};


// Restrict access according to numeric role IDs
const authorize = (...allowedRoleIds) => {
    return (req, res, next) => {

        if (!req.user || !req.user.role) {
            return res.status(401).json({
                success: false,
                code: "NO_TOKEN",
                message: "Authentication required."
            });
        }

        const userRoleId = req.user.role.roleId;

        if (!allowedRoleIds.includes(userRoleId)) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to access this resource."
            });
        }

        next();
    };
};


module.exports = {
    protect,
    authorize
};