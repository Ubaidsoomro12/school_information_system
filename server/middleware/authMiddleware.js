
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Verify user authentication
const protect = async (req, res, next) => {
    try {
        // Check authentication cookie
        const token = req.cookies?.token;

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Authentication required. Please log in."
            });
        }

        // Verify JWT signature and expiration
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Get the latest user information from MongoDB
        const user = await User.findById(decoded.id)
            .select("-password")
            .populate("role", "roleId name code status");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User account not found. Please log in again."
            });
        }

        // Check current user status
        if (user.status !== "ACTIVE") {
            return res.status(403).json({
                success: false,
                message: "Your account is inactive or suspended."
            });
        }

        // Check current role status
        if (!user.role || user.role.status !== "ACTIVE") {
            return res.status(403).json({
                success: false,
                message: "Your assigned role is unavailable."
            });
        }

        // Attach authenticated user to request
        req.user = user;

        next();

    } catch (error) {
        if (
            error.name === "JsonWebTokenError" ||
            error.name === "TokenExpiredError"
        ) {
            return res.status(401).json({
                success: false,
                message: "Your session is invalid or expired. Please log in again."
            });
        }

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
