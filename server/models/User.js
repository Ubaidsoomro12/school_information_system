const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("./Role");
require("./School");

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Name is required"],
            trim: true,
            maxlength: 100
        },

        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            lowercase: true,
            trim: true,
            maxlength: 254
        },

        password: {
            type: String,
            required: [true, "Password is required"],
            minlength: 8,
            select: false
        },

        role: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Role",
            required: true
        },

        status: {
            type: String,
            enum: ["ACTIVE", "INACTIVE", "SUSPENDED"],
            default: "ACTIVE"
        },

        isActive: {
            type: Boolean,
            default: true
        },

        isEmailVerified: {
            type: Boolean,
            default: false
        },

        // Login security
        failedAttempts: {
            type: Number,
            default: 0,
            min: 0
        },

        lockUntil: {
            type: Date,
            default: null
        },

        lastLoginAt: {
            type: Date,
            default: null
        },

        // First login and password management
        isFirstLogin: {
            type: Boolean,
            default: false
        },

        passwordChangedAt: {
            type: Date,
            default: null
        },

        // Increment this to invalidate existing JWT sessions
        tokenVersion: {
            type: Number,
            default: 0,
            min: 0
        },

        // Branch-level access
        branchAccess: {
            type: String,
            enum: ["ALL", "ASSIGNED"],
            default: "ASSIGNED"
        },

        branchIds: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Branch"
            }
        ],

        school: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "School",
            default: null
        }
    },
    {
        timestamps: true,
        strict: true
    }
);

// Hash password only when it is newly created or modified
userSchema.pre("save", async function () {
    if (!this.isModified("password")) {
        return;
    }

    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
});

// Compare entered password with stored bcrypt hash
userSchema.methods.comparePassword = async function (enteredPassword) {
    return bcrypt.compare(enteredPassword, this.password);
};

// Check whether the account is temporarily locked
userSchema.methods.isLocked = function () {
    return Boolean(this.lockUntil && this.lockUntil > new Date());
};

const User = mongoose.model("User", userSchema);

module.exports = User;

