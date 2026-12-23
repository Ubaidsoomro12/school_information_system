const mongoose = require("mongoose");

const schoolSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "School name is required"],
            trim: true,
            maxlength: 150
        },

        code: {
            type: String,
            required: [true, "School code is required"],
            unique: true,
            uppercase: true,
            trim: true,
            maxlength: 30
        },

        dbName: {
            type: String,
            trim: true,
            default: ""
        },

        address: {
            type: String,
            trim: true,
            maxlength: 300,
            default: ""
        },

        phone: {
            type: String,
            trim: true,
            maxlength: 30,
            default: ""
        },

        email: {
            type: String,
            lowercase: true,
            trim: true,
            maxlength: 254,
            default: ""
        },

        status: {
            type: String,
            enum: ["ACTIVE", "INACTIVE"],
            default: "ACTIVE"
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        }
    },
    {
        timestamps: true,
        strict: true
    }
);

schoolSchema.index({ name: 1 });

const School = mongoose.model("School", schoolSchema);

module.exports = School;