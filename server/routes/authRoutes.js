const express = require("express");
const router = express.Router();

const {
    login,
    getMe,
    updateProfile,
    changePassword,
    logout,
    forgotPassword,
    verifyResetOtp,
    resetPassword,
    uploadProfilePicture,
    removeProfilePicture
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");
const { upload } = require("../utils/uploadProfilePic");

// Public login
router.post("/login", login);

// Forgot password flow (public — no auth)
router.post("/forgot-password", forgotPassword);
router.post("/verify-otp", verifyResetOtp);
router.post("/reset-password", resetPassword);

// Get currently authenticated user
router.get("/me", protect, getMe);

// Update currently authenticated user's own profile
router.put("/profile", protect, updateProfile);

// Change currently authenticated user's password
router.put("/change-password", protect, changePassword);

// Profile picture — multipart upload (field name: "avatar")
router.post(
    "/profile-picture",
    protect,
    upload.single("avatar"),
    uploadProfilePicture
);

// Remove current profile picture
router.delete("/profile-picture", protect, removeProfilePicture);

// Authenticated logout
router.post("/logout", protect, logout);

module.exports = router;