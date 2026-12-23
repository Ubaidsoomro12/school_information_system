const mongoose = require("mongoose");
const School = require("../models/School");
const User = require("../models/User");
const Role = require("../models/Role");
const {
    buildDbName,
    provisionSchoolDatabase,
    dropSchoolDatabase
} = require("../utils/schoolDb");

const ADMIN_ROLE_ID = 2;

async function getAdminRole() {
    const role = await Role.findOne({ roleId: ADMIN_ROLE_ID });
    if (!role) {
        throw new Error("Admin role (roleId 2) not found in roles collection");
    }
    return role;
}

// Ensure older school documents get a dbName (school_<CODE>) if missing.
async function ensureSchoolDbName(schoolDoc) {
    if (!schoolDoc) return schoolDoc;
    if (schoolDoc.dbName) return schoolDoc;

    const dbName = buildDbName(schoolDoc.code);
    schoolDoc.dbName = dbName;
    if (typeof schoolDoc.save === "function") {
        await schoolDoc.save();
    }
    return schoolDoc;
}

function serializeSchool(school, adminUser) {
    const dbName = school.dbName || (school.code ? buildDbName(school.code) : "");
    return {
        _id: school._id,
        name: school.name,
        code: school.code,
        dbName,
        address: school.address || "",
        phone: school.phone || "",
        email: school.email || "",
        status: school.status,
        createdAt: school.createdAt,
        updatedAt: school.updatedAt,
        admin: adminUser
            ? {
                  _id: adminUser._id,
                  name: adminUser.name,
                  email: adminUser.email,
                  phone: adminUser.phone || "",
                  status: adminUser.status,
                  isActive: adminUser.isActive,
                  lastLoginAt: adminUser.lastLoginAt || null,
                  createdAt: adminUser.createdAt
              }
            : null
    };
}

// GET /api/schools
exports.listSchools = async (req, res) => {
    try {
        const role = await getAdminRole();

        const schoolDocs = await School.find().sort({ createdAt: -1 });
        for (const s of schoolDocs) {
            await ensureSchoolDbName(s);
        }
        const schools = schoolDocs.map((s) => s.toObject());

        const adminUsers = await User.find({
            role: role._id,
            school: { $in: schools.map((s) => s._id) }
        })
            .select("name email phone status isActive lastLoginAt createdAt school")
            .lean();

        const adminBySchool = new Map();
        for (const u of adminUsers) {
            if (u.school) {
                adminBySchool.set(String(u.school), u);
            }
        }

        const data = schools.map((s) =>
            serializeSchool(s, adminBySchool.get(String(s._id)))
        );

        return res.json({ success: true, schools: data });
    } catch (err) {
        console.error("listSchools error:", err);
        return res.status(500).json({
            success: false,
            message: err.message || "Unable to load schools"
        });
    }
};

// GET /api/schools/:id
exports.getSchool = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid school id"
            });
        }

        const schoolDoc = await School.findById(id);
        if (!schoolDoc) {
            return res.status(404).json({
                success: false,
                message: "School not found"
            });
        }
        await ensureSchoolDbName(schoolDoc);
        const school = schoolDoc.toObject();

        const role = await getAdminRole();
        const adminUser = await User.findOne({
            role: role._id,
            school: school._id
        })
            .select("name email phone status isActive lastLoginAt createdAt")
            .lean();

        return res.json({
            success: true,
            school: serializeSchool(school, adminUser)
        });
    } catch (err) {
        console.error("getSchool error:", err);
        return res.status(500).json({
            success: false,
            message: err.message || "Unable to load school"
        });
    }
};

// POST /api/schools
exports.createSchool = async (req, res) => {
    let createdSchool = null;
    let createdAdmin = null;
    let provisionedDbName = null;

    try {
        const {
            name,
            code,
            address = "",
            phone = "",
            email = "",
            adminName,
            adminEmail,
            adminPassword
        } = req.body || {};

        if (!name || !code) {
            return res.status(400).json({
                success: false,
                message: "School name and code are required"
            });
        }

        if (!adminName || !adminEmail || !adminPassword) {
            return res.status(400).json({
                success: false,
                message: "Admin name, email and password are required"
            });
        }

        if (adminPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Admin password must be at least 8 characters"
            });
        }

        const normalizedCode = String(code).trim().toUpperCase();
        const normalizedAdminEmail = String(adminEmail).trim().toLowerCase();
        const dbName = buildDbName(normalizedCode);

        const [existingCode, existingEmail, existingDbName, role] =
            await Promise.all([
                School.findOne({ code: normalizedCode }).lean(),
                User.findOne({ email: normalizedAdminEmail }).lean(),
                School.findOne({ dbName }).lean(),
                getAdminRole()
            ]);

        if (existingCode) {
            return res.status(409).json({
                success: false,
                message: "A school with this code already exists"
            });
        }

        if (existingEmail) {
            return res.status(409).json({
                success: false,
                message: "A user with this email already exists"
            });
        }

        if (existingDbName) {
            return res.status(409).json({
                success: false,
                message: "A school database with this name already exists"
            });
        }

        createdSchool = await School.create({
            name: String(name).trim(),
            code: normalizedCode,
            dbName,
            address: String(address).trim(),
            phone: String(phone).trim(),
            email: String(email).trim().toLowerCase(),
            status: "ACTIVE",
            createdBy: req.user?._id || null
        });

        await provisionSchoolDatabase(dbName);
        provisionedDbName = dbName;

        createdAdmin = await User.create({
            name: String(adminName).trim(),
            email: normalizedAdminEmail,
            phone: String(phone || "").trim(),
            password: adminPassword,
            role: role._id,
            school: createdSchool._id,
            status: "ACTIVE",
            isActive: true,
            isFirstLogin: false
        });

        const freshAdmin = await User.findById(createdAdmin._id)
            .select("name email phone status isActive lastLoginAt createdAt")
            .lean();

        return res.status(201).json({
            success: true,
            message: "School, its database, and admin created successfully",
            school: serializeSchool(createdSchool.toObject(), freshAdmin)
        });
    } catch (err) {
        console.error("createSchool error:", err);

        try {
            if (createdAdmin) {
                await User.deleteOne({ _id: createdAdmin._id });
            }
            if (createdSchool) {
                await School.deleteOne({ _id: createdSchool._id });
            }
            if (provisionedDbName) {
                await dropSchoolDatabase(provisionedDbName);
            }
        } catch (rollbackErr) {
            console.error("createSchool rollback error:", rollbackErr);
        }

        if (err.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Duplicate school code or user email"
            });
        }
        return res.status(500).json({
            success: false,
            message: err.message || "Unable to create school"
        });
    }
};

// PUT /api/schools/:id
exports.updateSchool = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid school id"
            });
        }

        const school = await School.findById(id);
        if (!school) {
            return res.status(404).json({
                success: false,
                message: "School not found"
            });
        }

        await ensureSchoolDbName(school);

        const {
            name,
            code,
            address,
            phone,
            email,
            status,
            adminName,
            adminEmail,
            adminPassword
        } = req.body || {};

        if (code) {
            const normalizedCode = String(code).trim().toUpperCase();
            if (normalizedCode !== school.code) {
                const conflict = await School.findOne({
                    code: normalizedCode,
                    _id: { $ne: school._id }
                }).lean();
                if (conflict) {
                    return res.status(409).json({
                        success: false,
                        message: "Another school already uses this code"
                    });
                }
                school.code = normalizedCode;
            }
        }

        if (name) school.name = String(name).trim();
        if (address !== undefined) school.address = String(address).trim();
        if (phone !== undefined) school.phone = String(phone).trim();
        if (email !== undefined) school.email = String(email).trim().toLowerCase();
        if (status && ["ACTIVE", "INACTIVE"].includes(status)) {
            school.status = status;
        }

        await school.save();

        const role = await getAdminRole();
        const adminUser = await User.findOne({
            role: role._id,
            school: school._id
        });

        if (adminUser) {
            if (adminName) adminUser.name = String(adminName).trim();

            if (adminEmail) {
                const normalizedAdminEmail = String(adminEmail).trim().toLowerCase();
                if (normalizedAdminEmail !== adminUser.email) {
                    const conflict = await User.findOne({
                        email: normalizedAdminEmail,
                        _id: { $ne: adminUser._id }
                    }).lean();
                    if (conflict) {
                        return res.status(409).json({
                            success: false,
                            message: "Another user already uses this email"
                        });
                    }
                    adminUser.email = normalizedAdminEmail;
                }
            }

            if (phone !== undefined) {
                adminUser.phone = String(phone || "").trim();
            }

            if (adminPassword && adminPassword.length >= 8) {
                adminUser.password = adminPassword;
            }

            await adminUser.save();
        }

        const freshAdmin = adminUser
            ? await User.findById(adminUser._id)
                  .select("name email phone status isActive lastLoginAt createdAt")
                  .lean()
            : null;

        return res.json({
            success: true,
            message: "School updated successfully",
            school: serializeSchool(school.toObject(), freshAdmin)
        });
    } catch (err) {
        console.error("updateSchool error:", err);
        if (err.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Duplicate school code or user email"
            });
        }
        return res.status(500).json({
            success: false,
            message: err.message || "Unable to update school"
        });
    }
};

// DELETE /api/schools/:id
exports.deleteSchool = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid school id"
            });
        }

        const school = await School.findById(id);
        if (!school) {
            return res.status(404).json({
                success: false,
                message: "School not found"
            });
        }

        await ensureSchoolDbName(school);
        const dbName = school.dbName;

        await User.deleteMany({ school: school._id });
        await School.deleteOne({ _id: school._id });

        if (dbName) {
            try {
                await dropSchoolDatabase(dbName);
            } catch (dropErr) {
                console.error(
                    `deleteSchool: failed to drop database ${dbName}:`,
                    dropErr
                );
            }
        }

        return res.json({
            success: true,
            message: "School, its admin, and its database removed"
        });
    } catch (err) {
        console.error("deleteSchool error:", err);
        return res.status(500).json({
            success: false,
            message: err.message || "Unable to delete school"
        });
    }
};