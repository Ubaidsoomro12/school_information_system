
const mongoose = require("mongoose");

const roleSchema = new mongoose.Schema(
    {
        roleId: {
            type: Number,
            required: true,
            unique: true,
            min: 1
        },

        name: {
            type: String,
            required: true,
            trim: true
        },

        code: {
            type: String,
            required: true,
            unique: true,
            uppercase: true,
            trim: true
        },

        status: {
            type: String,
            enum: ["ACTIVE", "INACTIVE"],
            default: "ACTIVE"
        }
    },
    {
        timestamps: true
    }
);

const Role = mongoose.model("Role", roleSchema);

module.exports = Role;
