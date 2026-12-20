
const express = require("express");
const router = express.Router();

const {
    login,
    getMe,
    updateProfile,
    changePassword,
    logout
} = require("../controllers/authController");

const {
    protect
} = require("../middleware/authMiddleware");

// Public login
router.post("/login", login);

// Get currently authenticated user
router.get("/me", protect, getMe);

// Update currently authenticated user's own profile
router.put("/profile", protect, updateProfile);

// Change currently authenticated user's password
router.put("/change-password", protect, changePassword);

// Authenticated logout
router.post("/logout", protect, logout);

module.exports = router;
