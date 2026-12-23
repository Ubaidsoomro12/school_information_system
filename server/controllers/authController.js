const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const jwt = require("jsonwebtoken");

const User = require("../models/User");
const PasswordResetOtp = require("../models/PasswordResetOtp");
const { sendOtpEmail } = require("../utils/mailer");
const { UPLOAD_DIR } = require("../utils/uploadProfilePic");

const COOKIE_NAME = "token";
const TOKEN_EXPIRY = "1h";
const COOKIE_MAX_AGE = 60 * 60 * 1000; // 1 hour

const getCookieOptions = () => ({
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: COOKIE_MAX_AGE,
});

const getPublicUser = (user) => ({
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone || "",
    profilePicture: user.profilePicture || "",
    role: user.role,
    status: user.status,
    isFirstLogin: user.isFirstLogin,
    branchAccess: user.branchAccess,
    branchIds: user.branchIds,
});

function hashOtp(otp) {
    return crypto.createHash("sha256").update(String(otp)).digest("hex");
}

function normalizePhone(p) {
    return String(p || "").replace(/[\s\-()]/g, "").trim();
}

function safeDeleteOldAvatar(filename) {
    if (!filename) return;
    try {
        const full = path.join(UPLOAD_DIR, path.basename(filename));
        if (fs.existsSync(full)) fs.unlinkSync(full);
    } catch (err) {
        console.warn("Could not delete old avatar:", err.message);
    }
}

// ─────────────────────────────────────────────
// LOGIN
// ─────────────────────────────────────────────
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required.",
            });
        }

        if (!process.env.JWT_SECRET) {
            console.error("JWT_SECRET is not configured.");
            return res.status(500).json({
                success: false,
                message: "Authentication service is not configured.",
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await User.findOne({ email: normalizedEmail })
            .select("+password")
            .populate("role", "name roleId code status");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password.",
            });
        }

        if (user.status !== "ACTIVE" || user.isActive !== true) {
            return res.status(403).json({
                success: false,
                message: "Your account is inactive or suspended.",
            });
        }

        if (!user.role || user.role.status !== "ACTIVE") {
            return res.status(403).json({
                success: false,
                message: "Your assigned role is unavailable.",
            });
        }

        if (typeof user.isLocked === "function" && user.isLocked()) {
            return res.status(423).json({
                success: false,
                message:
                    "Your account is temporarily locked. Please try again later.",
            });
        }

        const passwordMatches = await user.comparePassword(password);

        if (!passwordMatches) {
            user.failedAttempts = (user.failedAttempts || 0) + 1;

            if (user.failedAttempts >= 5) {
                user.lockUntil = new Date(Date.now() + 15 * 60 * 1000);
            }

            await user.save();

            return res.status(401).json({
                success: false,
                message: "Invalid email or password.",
            });
        }

        user.failedAttempts = 0;
        user.lockUntil = null;
        user.lastLoginAt = new Date();
        await user.save();

        const token = jwt.sign(
            {
                id: user._id.toString(),
                tokenVersion: user.tokenVersion,
            },
            process.env.JWT_SECRET,
            { expiresIn: TOKEN_EXPIRY }
        );

        res.cookie(COOKIE_NAME, token, getCookieOptions());

        return res.status(200).json({
            success: true,
            message: "Login successful.",
            user: getPublicUser(user),
        });
    } catch (error) {
        console.error("LOGIN ERROR:", error);
        return res.status(500).json({
            success: false,
            message: "Server error.",
        });
    }
};

// ─────────────────────────────────────────────
// GET CURRENT USER
// ─────────────────────────────────────────────
exports.getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user._id)
            .populate("role", "name roleId code status")
            .select("-password -failedAttempts -lockUntil -tokenVersion");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found.",
            });
        }

        return res.status(200).json({ success: true, user });
    } catch (error) {
        console.error("GET ME ERROR:", error);
        return res.status(500).json({
            success: false,
            message: "Server error.",
        });
    }
};

// ─────────────────────────────────────────────
// UPDATE PROFILE
// ─────────────────────────────────────────────
exports.updateProfile = async (req, res) => {
    try {
        const { name, email, phone } = req.body;

        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            !name.trim() ||
            !email.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Name and email are required.",
            });
        }

        const normalizedName = name.trim();
        const normalizedEmail = email.trim().toLowerCase();

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid email address.",
            });
        }

        if (normalizedName.length > 100) {
            return res.status(400).json({
                success: false,
                message: "Name cannot exceed 100 characters.",
            });
        }

        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found.",
            });
        }

        const emailChanged = user.email !== normalizedEmail;

        user.name = normalizedName;
        user.email = normalizedEmail;

        if (phone !== undefined) {
            user.phone = String(phone || "").trim();
        }

        if (emailChanged) {
            user.isEmailVerified = false;
        }

        await user.save();
        await user.populate("role", "name roleId code status");

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully.",
            user: getPublicUser(user),
        });
    } catch (error) {
        console.error("UPDATE PROFILE ERROR:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "This email address is already registered.",
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }

        return res.status(500).json({
            success: false,
            message: "Unable to update profile.",
        });
    }
};

// ─────────────────────────────────────────────
// CHANGE PASSWORD (logged-in user)
// ─────────────────────────────────────────────
exports.changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword, confirmPassword } = req.body;

        if (
            typeof currentPassword !== "string" ||
            typeof newPassword !== "string" ||
            typeof confirmPassword !== "string" ||
            !currentPassword ||
            !newPassword ||
            !confirmPassword
        ) {
            return res.status(400).json({
                success: false,
                message: "All password fields are required.",
            });
        }

        if (newPassword.length < 12) {
            return res.status(400).json({
                success: false,
                message: "New password must contain at least 12 characters.",
            });
        }

        const strongPassword =
            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s])\S{12,}$/;

        if (!strongPassword.test(newPassword)) {
            return res.status(400).json({
                success: false,
                message:
                    "Password must contain uppercase, lowercase, number, special character, and at least 12 characters without spaces.",
            });
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message:
                    "New password and confirm password do not match.",
            });
        }

        const user = await User.findById(req.user._id).select("+password");
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found.",
            });
        }

        const passwordMatches = await user.comparePassword(currentPassword);
        if (!passwordMatches) {
            return res.status(401).json({
                success: false,
                message: "Your current password is incorrect.",
            });
        }

        if (currentPassword === newPassword) {
            return res.status(400).json({
                success: false,
                message:
                    "New password must be different from your current password.",
            });
        }

        user.password = newPassword;
        user.passwordChangedAt = new Date();
        user.isFirstLogin = false;
        user.tokenVersion = (user.tokenVersion || 0) + 1;
        user.failedAttempts = 0;
        user.lockUntil = null;

        await user.save();

        res.clearCookie(COOKIE_NAME, getCookieOptions());

        return res.status(200).json({
            success: true,
            message: "Password changed successfully. Please log in again.",
        });
    } catch (error) {
        console.error("CHANGE PASSWORD ERROR:", error);

        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }

        return res.status(500).json({
            success: false,
            message: "Unable to change password. Please try again.",
        });
    }
};

// ─────────────────────────────────────────────
// LOGOUT
// ─────────────────────────────────────────────
exports.logout = async (req, res) => {
    try {
        await User.findByIdAndUpdate(
            req.user._id,
            { $inc: { tokenVersion: 1 } },
            { runValidators: true }
        );

        res.clearCookie(COOKIE_NAME, getCookieOptions());

        return res.status(200).json({
            success: true,
            message: "Logged out successfully.",
        });
    } catch (error) {
        console.error("LOGOUT ERROR:", error);
        res.clearCookie(COOKIE_NAME, getCookieOptions());

        return res.status(500).json({
            success: false,
            message: "Logout could not be fully completed. Please try again.",
        });
    }
};

// ─────────────────────────────────────────────
// POST /auth/forgot-password
// ─────────────────────────────────────────────
exports.forgotPassword = async (req, res) => {
    try {
        const email = String(req.body?.email || "").trim().toLowerCase();
        const phone = normalizePhone(req.body?.phone || "");

        if (!email || !phone) {
            return res.status(400).json({
                success: false,
                message: "Email and phone number are required.",
            });
        }

        const user = await User.findOne({ email }).lean();
        if (!user) {
            return res.status(404).json({
                success: false,
                message:
                    "No account found with this email and phone number combination.",
            });
        }

        const storedPhone = normalizePhone(user.phone || "");

        if (!storedPhone || storedPhone !== phone) {
            return res.status(404).json({
                success: false,
                message:
                    "No account found with this email and phone number combination.",
            });
        }

        const tenMinAgo = new Date(Date.now() - 10 * 60 * 1000);
        const recentCount = await PasswordResetOtp.countDocuments({
            userId: user._id,
            createdAt: { $gte: tenMinAgo },
        });
        if (recentCount >= 3) {
            return res.status(429).json({
                success: false,
                message:
                    "Too many OTP requests. Please wait a few minutes and try again.",
            });
        }

        const otp = String(Math.floor(100000 + Math.random() * 900000));
        const otpHash = hashOtp(otp);
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

        await PasswordResetOtp.deleteMany({
            userId: user._id,
            verified: false,
        });

        await PasswordResetOtp.create({
            userId: user._id,
            email,
            phone,
            otpHash,
            expiresAt,
        });

        try {
            await sendOtpEmail({
                to: email,
                name: user.name,
                otp,
                expiryMinutes: 10,
            });
        } catch (mailErr) {
            console.error("sendOtpEmail error:", mailErr);
            return res.status(500).json({
                success: false,
                message:
                    "Unable to send OTP email. Please check mail configuration.",
            });
        }

        return res.json({
            success: true,
            message:
                "A 6-digit OTP has been sent to your email address. It expires in 10 minutes.",
        });
    } catch (err) {
        console.error("forgotPassword error:", err);
        return res.status(500).json({
            success: false,
            message: "Unable to process password reset request.",
        });
    }
};

// ─────────────────────────────────────────────
// POST /auth/verify-otp
// ─────────────────────────────────────────────
exports.verifyResetOtp = async (req, res) => {
    try {
        const email = String(req.body?.email || "").trim().toLowerCase();
        const otp = String(req.body?.otp || "").trim();

        if (!email || !otp) {
            return res.status(400).json({
                success: false,
                message: "Email and OTP are required.",
            });
        }

        const user = await User.findOne({ email }).lean();
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "No account found with this email.",
            });
        }

        const record = await PasswordResetOtp.findOne({
            userId: user._id,
            email,
            verified: false,
        }).sort({ createdAt: -1 });

        if (!record) {
            return res.status(400).json({
                success: false,
                message: "No active OTP found. Please request a new one.",
            });
        }

        if (record.expiresAt < new Date()) {
            return res.status(400).json({
                success: false,
                message: "OTP has expired. Please request a new one.",
            });
        }

        if (record.attempts >= 5) {
            return res.status(429).json({
                success: false,
                message:
                    "Too many failed attempts. Please request a new OTP.",
            });
        }

        const incomingHash = hashOtp(otp);

        if (incomingHash !== record.otpHash) {
            record.attempts = (record.attempts || 0) + 1;
            await record.save();
            return res.status(400).json({
                success: false,
                message: "Invalid OTP. Please try again.",
            });
        }

        record.verified = true;
        record.verifiedAt = new Date();
        await record.save();

        return res.json({
            success: true,
            message: "OTP verified successfully. Please set your new password.",
        });
    } catch (err) {
        console.error("verifyResetOtp error:", err);
        return res.status(500).json({
            success: false,
            message: "Unable to verify OTP.",
        });
    }
};

// ─────────────────────────────────────────────
// POST /auth/reset-password
// ─────────────────────────────────────────────
exports.resetPassword = async (req, res) => {
    try {
        const email = String(req.body?.email || "").trim().toLowerCase();
        const otp = String(req.body?.otp || "").trim();
        const newPassword = String(req.body?.newPassword || "");
        const confirmPassword = String(req.body?.confirmPassword || "");

        if (!email || !otp || !newPassword || !confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "All fields are required.",
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters long.",
            });
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "New password and confirm password do not match.",
            });
        }

        const user = await User.findOne({ email }).select("+password");
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "No account found with this email.",
            });
        }

        const record = await PasswordResetOtp.findOne({
            userId: user._id,
            email,
            verified: true,
        }).sort({ createdAt: -1 });

        if (!record) {
            return res.status(400).json({
                success: false,
                message: "Please verify your OTP first.",
            });
        }

        if (record.expiresAt < new Date()) {
            return res.status(400).json({
                success: false,
                message:
                    "Verification session has expired. Please start again.",
            });
        }

        const incomingHash = hashOtp(otp);
        if (incomingHash !== record.otpHash) {
            return res.status(400).json({
                success: false,
                message: "OTP verification is invalid. Please start again.",
            });
        }

        user.password = newPassword;
        user.passwordChangedAt = new Date();
        user.tokenVersion = (user.tokenVersion || 0) + 1;
        user.failedAttempts = 0;
        user.lockUntil = null;

        await user.save();

        await PasswordResetOtp.deleteMany({ userId: user._id });

        return res.json({
            success: true,
            message:
                "Password reset successfully. You can now sign in with your new password.",
        });
    } catch (err) {
        console.error("resetPassword error:", err);
        return res.status(500).json({
            success: false,
            message: "Unable to reset password.",
        });
    }
};

// ─────────────────────────────────────────────
// POST /auth/profile-picture
// multipart/form-data, field name: "avatar"
// ─────────────────────────────────────────────
exports.uploadProfilePicture = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "No file uploaded.",
            });
        }

        const user = await User.findById(req.user._id);
        if (!user) {
            safeDeleteOldAvatar(req.file.filename);
            return res.status(404).json({
                success: false,
                message: "User not found.",
            });
        }

        // Delete previous avatar file if there was one
        if (user.profilePicture) {
            safeDeleteOldAvatar(user.profilePicture);
        }

        user.profilePicture = req.file.filename;
        await user.save();

        const publicUrl = `/uploads/user_profiles/${req.file.filename}`;

        return res.status(200).json({
            success: true,
            message: "Profile picture updated successfully.",
            profilePicture: user.profilePicture,
            profilePictureUrl: publicUrl,
        });
    } catch (err) {
        console.error("uploadProfilePicture error:", err);
        if (req.file) safeDeleteOldAvatar(req.file.filename);
        return res.status(500).json({
            success: false,
            message: err.message || "Unable to upload profile picture.",
        });
    }
};

// ─────────────────────────────────────────────
// DELETE /auth/profile-picture
// ─────────────────────────────────────────────
exports.removeProfilePicture = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found.",
            });
        }

        if (user.profilePicture) {
            safeDeleteOldAvatar(user.profilePicture);
            user.profilePicture = "";
            await user.save();
        }

        return res.status(200).json({
            success: true,
            message: "Profile picture removed successfully.",
        });
    } catch (err) {
        console.error("removeProfilePicture error:", err);
        return res.status(500).json({
            success: false,
            message: err.message || "Unable to remove profile picture.",
        });
    }
};