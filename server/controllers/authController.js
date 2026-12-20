const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Authentication cookie configuration
const COOKIE_NAME = "token";
const TOKEN_EXPIRY = "1d";
const COOKIE_MAX_AGE = 24 * 60 * 60 * 1000;

const getCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
  maxAge: COOKIE_MAX_AGE,
});

// Public user information
const getPublicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  status: user.status,
  isFirstLogin: user.isFirstLogin,
  branchAccess: user.branchAccess,
  branchIds: user.branchIds,
});

// LOGIN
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

    const user = await User.findOne({
      email: normalizedEmail,
    })
      .select("+password")
      .populate("role", "name roleId code status");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Check account status
    if (user.status !== "ACTIVE" || user.isActive !== true) {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive or suspended.",
      });
    }

    // Check assigned role
    if (!user.role || user.role.status !== "ACTIVE") {
      return res.status(403).json({
        success: false,
        message: "Your assigned role is unavailable.",
      });
    }

    // Check account lock
    if (user.isLocked()) {
      return res.status(423).json({
        success: false,
        message: "Your account is temporarily locked. Please try again later.",
      });
    }

    // Verify password
    const passwordMatches = await user.comparePassword(password);

    if (!passwordMatches) {
      user.failedAttempts = (user.failedAttempts || 0) + 1;

      // Lock account after 5 failed attempts
      if (user.failedAttempts >= 5) {
        user.lockUntil = new Date(Date.now() + 15 * 60 * 1000);
      }

      await user.save();

      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Reset login failure information
    user.failedAttempts = 0;
    user.lockUntil = null;
    user.lastLoginAt = new Date();

    await user.save();

    // Generate JWT
    const token = jwt.sign(
      {
        id: user._id.toString(),
        tokenVersion: user.tokenVersion,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: TOKEN_EXPIRY,
      },
    );

    // Store JWT in HttpOnly cookie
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

// GET CURRENT USER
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

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("GET ME ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
};

// UPDATE LOGGED-IN USER'S OWN PROFILE
exports.updateProfile = async (req, res) => {
  try {
    const { name, email } = req.body;

    // Validate required fields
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

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
    }

    // Validate name length
    if (normalizedName.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Name cannot exceed 100 characters.",
      });
    }

    // Find only the authenticated user's record
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    // Check whether the email has changed
    const emailChanged = user.email !== normalizedEmail;

    // Update permitted personal information only
    user.name = normalizedName;
    user.email = normalizedEmail;

    // Require email verification if the email changes
    if (emailChanged) {
      user.isEmailVerified = false;
    }

    await user.save();

    // Populate role for the response
    await user.populate("role", "name roleId code status");

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      user: getPublicUser(user),
    });

  } catch (error) {
    console.error("UPDATE PROFILE ERROR:", error);

    // Handle duplicate email
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This email address is already registered.",
      });
    }

    // Handle validation errors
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

// CHANGE LOGGED-IN USER'S PASSWORD
exports.changePassword = async (req, res) => {
  try {
    const {
      currentPassword,
      newPassword,
      confirmPassword
    } = req.body;

    // Validate required fields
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
        message: "All password fields are required."
      });
    }

    // Enforce minimum password length
    if (newPassword.length < 12) {
      return res.status(400).json({
        success: false,
        message: "New password must contain at least 12 characters."
      });
    }

    // Strong password validation
    const strongPassword =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s])\S{12,}$/;

    if (!strongPassword.test(newPassword)) {
      return res.status(400).json({
        success: false,
        message:
          "Password must contain uppercase, lowercase, number, special character, and at least 12 characters without spaces."
      });
    }

    // Confirm password
    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "New password and confirm password do not match."
      });
    }

    // Find only the authenticated user's record
    const user = await User.findById(req.user._id).select("+password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found."
      });
    }

    // Verify current password
    const passwordMatches = await user.comparePassword(currentPassword);

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Your current password is incorrect."
      });
    }

    // Prevent reusing the current password
    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: "New password must be different from your current password."
      });
    }

    // Update password and invalidate existing sessions
    user.password = newPassword;
    user.passwordChangedAt = new Date();
    user.isFirstLogin = false;
    user.tokenVersion += 1;

    // Reset login security counters
    user.failedAttempts = 0;
    user.lockUntil = null;

    // Existing pre-save hook hashes the new password
    await user.save();

    // Remove the old authentication cookie
    res.clearCookie(COOKIE_NAME, getCookieOptions());

    return res.status(200).json({
      success: true,
      message: "Password changed successfully. Please log in again."
    });

  } catch (error) {
    console.error("CHANGE PASSWORD ERROR:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to change password. Please try again."
    });
  }
};

// LOGOUT
exports.logout = async (req, res) => {
  try {
    // Invalidate all existing JWT sessions for this user
    await User.findByIdAndUpdate(
      req.user._id,
      {
        $inc: { tokenVersion: 1 },
      },
      {
        runValidators: true,
      },
    );

    // Clear authentication cookie
    res.clearCookie(COOKIE_NAME, getCookieOptions());

    return res.status(200).json({
      success: true,
      message: "Logged out successfully.",
    });
  } catch (error) {
    console.error("LOGOUT ERROR:", error);

    // Clear the browser cookie even if database invalidation fails
    res.clearCookie(COOKIE_NAME, getCookieOptions());

    return res.status(500).json({
      success: false,
      message: "Logout could not be fully completed. Please try again.",
    });
  }
};
