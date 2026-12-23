require("dotenv").config();

const path = require("path");
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const { rateLimit } = require("express-rate-limit");

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const schoolRoutes = require("./routes/schoolRoutes");
const adminPeopleRoutes = require("./routes/adminPeopleRoutes");
const { backfillMissingPhones } = require("./utils/backfillPhones");

const app = express();

// ─────────────────────────────────────────────
// Security middleware
// Allow cross-origin loading of static assets (images, etc.)
// Without crossOriginResourcePolicy: "cross-origin", the browser will
// fetch /uploads/... from localhost:5000 but refuse to display it on
// localhost:5173 — that causes the "1 second then disappears" bug.
// ─────────────────────────────────────────────
app.use(
    helmet({
        crossOriginResourcePolicy: { policy: "cross-origin" }
    })
);

// Frontend connection
app.use(
    cors({
        origin: "http://localhost:5173",
        credentials: true
    })
);

// Request middleware
app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());

// ─────────────────────────────────────────────
// Static assets: profile pictures
// Accessible at  http://localhost:5000/uploads/user_profiles/<file>
// ─────────────────────────────────────────────
const UPLOADS_ROOT = path.join(__dirname, "uploads");
app.use(
    "/uploads",
    express.static(UPLOADS_ROOT, {
        maxAge: "7d",
        fallthrough: true
    })
);

// Login rate limiter
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message:
            "Too many login attempts. Please try again after 15 minutes."
    }
});

// Test API
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Modern School Information System API is running."
    });
});

// Authentication routes
app.use("/api/auth/login", loginLimiter);
app.use("/api/auth", authRoutes);

// School management routes
app.use("/api/schools", schoolRoutes);

// Admin people management routes (teachers, students, staff)
app.use("/api/admin/people", adminPeopleRoutes);

// Start server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        // Ensure no user is missing a phone (forgot-password flow needs phone)
        await backfillMissingPhones();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error);
        process.exit(1);
    }
};

startServer();