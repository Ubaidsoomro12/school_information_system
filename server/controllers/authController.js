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
