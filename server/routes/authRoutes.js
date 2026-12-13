const express = require("express");
const router = express.Router();

const {
    login,
    getMe,
    logout
} = require("../controllers/authController");

const {
    protect
} = require("../middleware/authMiddleware");

// Login
router.post("/login", login);

// Get currently authenticated user
router.get("/me", protect, getMe);

// Logout
router.post("/logout", protect, logout);

module.exports = router;