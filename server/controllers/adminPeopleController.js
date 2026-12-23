const mongoose = require("mongoose");
const Role = require("../models/Role");
const User = require("../models/User");
const { getSchoolContext } = require("../utils/schoolContext");
const {
    getBranchPersonModel,
    getPortalModelForRole
} = require("../models/BranchPerson");

const ALLOWED_STAFF_ROLE_IDS = [
    3, 5, 8, 9, 10, 11, 12, 13, 14, 15, 17, 18, 19
];

const TEACHER_ROLE_ID = 6;
const STUDENT_ROLE_ID = 7;

const CODE_PREFIX = {
    teacher: "TCH",
    student: "STU",
    staff: "STF"
};

const ROLE_PREFIX = {
    3: "HR",
    5: "LMS",
    8: "PAR",
    9: "FIN",
    10: "ADM",
    11: "LIB",
    12: "TRN",
    13: "EXM",
    14: "INV",
    15: "HST",
    17: "SPT",
    18: "EVT",
    19: "MNT"
};

function serializePerson(doc) {
    return { ...doc, _id: String(doc._id) };
}

function pad4(n) {
    return String(n).padStart(4, "0");
}

async function generateNextCode(Model, kind, roleId = null) {
    let prefix = CODE_PREFIX[kind];
    if (kind === "staff" && roleId) {
        prefix = ROLE_PREFIX[roleId] || "STF";
    }
    const field = kind === "student" ? "admissionNumber" : "employeeCode";

    const docs = await Model.find(
        { [field]: { $regex: `^${prefix}-\\d+$` } },
        { [field]: 1 }
    ).lean();

    let max = 0;
    for (const d of docs) {
        const num = parseInt(String(d[field] || "").split("-")[1], 10);
        if (!Number.isNaN(num) && num > max) max = num;
    }

    let next = max + 1;
    for (let tries = 0; tries < 1000; tries++) {
        const candidate = `${prefix}-${pad4(next)}`;
        const exists = await Model.findOne({ [field]: candidate }).lean();
        if (!exists) return candidate;
        next += 1;
    }
    throw new Error("Unable to generate a unique code");
}

exports.listStaffRoles = async (req, res) => {
    try {
        const roles = await Role.find({
            roleId: { $in: ALLOWED_STAFF_ROLE_IDS },
            status: "ACTIVE"
        })
            .sort({ roleId: 1 })
            .lean();

        return res.json({
            success: true,
            roles: roles.map((r) => ({
                roleId: r.roleId,
                code: r.code,
                name: r.name
            }))
        });
    } catch (err) {
        console.error("listStaffRoles error:", err);
        return res.status(500).json({
            success: false,
            message: err.message || "Unable to load roles"
        });
    }
};

async function listAllPortalStaff(branchConn, onlyRoleId = null) {
    const roleIds = onlyRoleId
        ? [Number(onlyRoleId)]
        : ALLOWED_STAFF_ROLE_IDS;

    const results = [];
    const seenIds = new Set();

    // Query each portal collection
    for (const rid of roleIds) {
        try {
            const Model = getPortalModelForRole(branchConn, rid);
            const rows = await Model.find().sort({ createdAt: -1 }).lean();
            for (const r of rows) {
                const id = String(r._id);
                if (seenIds.has(id)) continue;
                seenIds.add(id);
                results.push({ ...serializePerson(r), __roleId: rid });
            }
        } catch (err) {
            console.error(`listAllPortalStaff role ${rid}:`, err.message);
        }
    }

    // Also include legacy staff records that may have different roleIds
    if (!onlyRoleId) {
        try {
            const legacyModel = getPortalModelForRole(branchConn, 3);
            const rows = await legacyModel.find().lean();
            for (const r of rows) {
                const id = String(r._id);
                if (seenIds.has(id)) continue;
                seenIds.add(id);
                const rid = ALLOWED_STAFF_ROLE_IDS.includes(Number(r.roleId))
                    ? Number(r.roleId)
                    : 3;
                results.push({ ...serializePerson(r), __roleId: rid });
            }
        } catch (err) {
            console.error("listAllPortalStaff legacy staff:", err.message);
        }
    }

    results.sort(
        (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    );
    return results;
}

exports.listPeople = async (req, res) => {
    try {
        const { kind } = req.params;
        const { school, branchConn } = await getSchoolContext(req);

        if (kind === "staff") {
            const roleIdParam = req.query.roleId
                ? Number(req.query.roleId)
                : null;
            const rows = await listAllPortalStaff(branchConn, roleIdParam);

            return res.json({
                success: true,
                school: {
                    _id: school._id,
                    name: school.name,
                    code: school.code,
                    dbName: school.dbName
                },
                people: rows
            });
        }

        const Model = getBranchPersonModel(branchConn, kind);
        const rows = await Model.find().sort({ createdAt: -1 }).lean();

        return res.json({
            success: true,
            school: {
                _id: school._id,
                name: school.name,
                code: school.code,
                dbName: school.dbName
            },
            people: rows.map(serializePerson)
        });
    } catch (err) {
        console.error("listPeople error:", err);
        return res.status(err.statusCode || 500).json({
            success: false,
            message: err.message || "Unable to load records"
        });
    }
};

async function findPortalDocById(branchConn, id) {
    if (!mongoose.Types.ObjectId.isValid(id)) return null;

    for (const rid of ALLOWED_STAFF_ROLE_IDS) {
        try {
            const Model = getPortalModelForRole(branchConn, rid);
            const doc = await Model.findById(id);
            if (doc) return { doc, roleId: rid, Model };
        } catch (err) {
            // ignore
        }
    }
    return null;
}

exports.getPerson = async (req, res) => {
    try {
        const { kind, id } = req.params;
        const { branchConn } = await getSchoolContext(req);

        if (kind === "staff") {
            const found = await findPortalDocById(branchConn, id);
            if (!found) {
                return res.status(404).json({
                    success: false,
                    message: "Record not found"
                });
            }
            return res.json({
                success: true,
                person: serializePerson(found.doc.toObject())
            });
        }

        const Model = getBranchPersonModel(branchConn, kind);
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid id"
            });
        }

        const doc = await Model.findById(id).lean();
        if (!doc) {
            return res.status(404).json({
                success: false,
                message: "Record not found"
            });
        }

        return res.json({
            success: true,
            person: serializePerson(doc)
        });
    } catch (err) {
        console.error("getPerson error:", err);
        return res.status(err.statusCode || 500).json({
            success: false,
            message: err.message || "Unable to load record"
        });
    }
};

exports.createPerson = async (req, res) => {
    let createdUser = null;

    try {
        const { kind } = req.params;
        const { school, branchConn } = await getSchoolContext(req);
        const body = req.body || {};
        const { fullName, email, password } = body;

        if (!fullName || !email) {
            return res.status(400).json({
                success: false,
                message: "Full name and email are required"
            });
        }
        if (!password || password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Login password is required (min 8 characters)"
            });
        }

        const normalizedEmail = String(email).trim().toLowerCase();

        let roleDoc;
        let Model;
        let staffRoleId = null;
        let staffRoleCode = "";
        let staffRoleName = "";

        if (kind === "teacher") {
            roleDoc = await Role.findOne({ roleId: TEACHER_ROLE_ID }).lean();
            if (!roleDoc) {
                return res.status(500).json({
                    success: false,
                    message: "Teacher role (roleId 6) not found"
                });
            }
            Model = getBranchPersonModel(branchConn, "teacher");
        } else if (kind === "student") {
            roleDoc = await Role.findOne({ roleId: STUDENT_ROLE_ID }).lean();
            if (!roleDoc) {
                return res.status(500).json({
                    success: false,
                    message: "Student role (roleId 7) not found"
                });
            }
            Model = getBranchPersonModel(branchConn, "student");
        } else {
            const requestedRoleId = Number(body.roleId || 3);
            if (!ALLOWED_STAFF_ROLE_IDS.includes(requestedRoleId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid portal role selected"
                });
            }
            roleDoc = await Role.findOne({ roleId: requestedRoleId }).lean();
            if (!roleDoc) {
                return res.status(400).json({
                    success: false,
                    message: `Role ${requestedRoleId} not found`
                });
            }
            staffRoleId = roleDoc.roleId;
            staffRoleCode = roleDoc.code;
            staffRoleName = roleDoc.name;
            Model = getPortalModelForRole(branchConn, requestedRoleId);
        }

        const dupEmail = await Model.findOne({ email: normalizedEmail }).lean();
        if (dupEmail) {
            return res.status(409).json({
                success: false,
                message: "A record with this email already exists in this branch"
            });
        }

        const existingUser = await User.findOne({ email: normalizedEmail }).lean();
        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "This email is already used by another user account"
            });
        }

        const autoCode = await generateNextCode(
            Model,
            kind,
            staffRoleId
        );

        createdUser = await User.create({
            name: String(fullName).trim(),
            email: normalizedEmail,
            phone: String(body.phone || "").trim(),
            password,
            role: roleDoc._id,
            school: school._id,
            status: body.status === "INACTIVE" ? "INACTIVE" : "ACTIVE",
            isActive: body.status !== "INACTIVE",
            isFirstLogin: false
        });

        const data = {
            employeeCode: autoCode,
            fullName: String(fullName).trim(),
            email: normalizedEmail,
            phone: String(body.phone || "").trim(),
            gender: body.gender || "",
            status: body.status === "INACTIVE" ? "INACTIVE" : "ACTIVE",
            userId: createdUser._id
        };

        if (kind === "student") {
            data.admissionNumber = autoCode;
            data.dateOfBirth = body.dateOfBirth ? new Date(body.dateOfBirth) : null;
            data.guardianName = String(body.guardianName || "").trim();
            data.guardianPhone = String(body.guardianPhone || "").trim();
            data.className = String(body.className || "").trim();
            data.section = String(body.section || "").trim();
            delete data.employeeCode;
        } else if (kind === "teacher") {
            data.qualification = String(body.qualification || "").trim();
            data.specialization = String(body.specialization || "").trim();
            data.designation = String(body.designation || "Teacher").trim();
            data.joiningDate = body.joiningDate ? new Date(body.joiningDate) : null;
        } else {
            data.department = String(body.department || "").trim();
            data.designation = String(body.designation || "Staff").trim();
            data.joiningDate = body.joiningDate ? new Date(body.joiningDate) : null;
            data.roleId = staffRoleId;
            data.roleCode = staffRoleCode;
            data.roleName = staffRoleName;
        }

        const person = await Model.create(data);

        return res.status(201).json({
            success: true,
            message: "Record created successfully",
            person: serializePerson(person.toObject())
        });
    } catch (err) {
        console.error("createPerson error:", err);
        try {
            if (createdUser) {
                await User.deleteOne({ _id: createdUser._id });
            }
        } catch (rollbackErr) {
            console.error("createPerson rollback error:", rollbackErr);
        }

        if (err.code === 11000) {
            const key = err.keyPattern ? Object.keys(err.keyPattern).join(", ") : "unknown";
            const value = err.keyValue ? Object.values(err.keyValue).join(", ") : "";
            console.error("DUP KEY:", { key, value, msg: err.message });
            return res.status(409).json({
                success: false,
                message: `Duplicate ${key}${value ? `: ${value}` : ""}`
            });
        }
        return res.status(err.statusCode || 500).json({
            success: false,
            message: err.message || "Unable to create record"
        });
    }
};

exports.updatePerson = async (req, res) => {
    try {
        const { kind, id } = req.params;
        const { branchConn } = await getSchoolContext(req);

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid id"
            });
        }

        const body = req.body || {};

        if (kind === "staff") {
            const found = await findPortalDocById(branchConn, id);
            if (!found) {
                return res.status(404).json({
                    success: false,
                    message: "Record not found"
                });
            }

            const { doc, roleId: currentRoleId } = found;
            const requestedRoleId = body.roleId
                ? Number(body.roleId)
                : currentRoleId;

            if (!ALLOWED_STAFF_ROLE_IDS.includes(requestedRoleId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid portal role selected"
                });
            }

            let targetModel = found.Model;
            let moveNeeded = requestedRoleId !== currentRoleId;
            if (moveNeeded) {
                targetModel = getPortalModelForRole(branchConn, requestedRoleId);
            }

            if (body.fullName) doc.fullName = String(body.fullName).trim();
            if (body.email) {
                const normalizedEmail = String(body.email).trim().toLowerCase();
                if (normalizedEmail !== doc.email) {
                    const conflict = await targetModel.findOne({
                        email: normalizedEmail
                    }).lean();
                    if (conflict) {
                        return res.status(409).json({
                            success: false,
                            message: "Another record uses this email"
                        });
                    }
                    doc.email = normalizedEmail;
                }
            }
            if (body.phone !== undefined) doc.phone = String(body.phone || "").trim();
            if (body.gender !== undefined) doc.gender = body.gender;
            if (body.department !== undefined)
                doc.department = String(body.department || "").trim();
            if (body.designation !== undefined)
                doc.designation = String(body.designation || "Staff").trim();
            if (body.joiningDate !== undefined)
                doc.joiningDate = body.joiningDate ? new Date(body.joiningDate) : null;
            if (body.status && ["ACTIVE", "INACTIVE"].includes(body.status))
                doc.status = body.status;

            const roleDoc = await Role.findOne({ roleId: requestedRoleId }).lean();
            if (roleDoc) {
                doc.roleId = roleDoc.roleId;
                doc.roleCode = roleDoc.code;
                doc.roleName = roleDoc.name;
            }

            await doc.save();

            if (moveNeeded) {
                const toObj = doc.toObject();
                delete toObj._id;
                delete toObj.__v;
                await targetModel.create(toObj);
                await found.Model.deleteOne({ _id: doc._id });
            }

            if (doc.userId) {
                const linkedUser = await User.findById(doc.userId);
                if (linkedUser) {
                    linkedUser.name = doc.fullName;
                    if (doc.email && linkedUser.email !== doc.email) {
                        const emailTaken = await User.findOne({
                            email: doc.email,
                            _id: { $ne: linkedUser._id }
                        }).lean();
                        if (!emailTaken) linkedUser.email = doc.email;
                    }
                    if (body.phone !== undefined) {
                        linkedUser.phone = String(body.phone || "").trim();
                    }
                    linkedUser.status =
                        doc.status === "INACTIVE" ? "INACTIVE" : "ACTIVE";
                    linkedUser.isActive = doc.status !== "INACTIVE";
                    if (roleDoc) linkedUser.role = roleDoc._id;
                    if (body.password && body.password.length >= 8) {
                        linkedUser.password = body.password;
                    }
                    await linkedUser.save();
                }
            }

            return res.json({
                success: true,
                message: "Record updated successfully",
                person: serializePerson(doc.toObject())
            });
        }

        const Model = getBranchPersonModel(branchConn, kind);
        const doc = await Model.findById(id);
        if (!doc) {
            return res.status(404).json({
                success: false,
                message: "Record not found"
            });
        }

        if (body.fullName) doc.fullName = String(body.fullName).trim();
        if (body.email) {
            const normalizedEmail = String(body.email).trim().toLowerCase();
            if (normalizedEmail !== doc.email) {
                const conflict = await Model.findOne({
                    email: normalizedEmail,
                    _id: { $ne: doc._id }
                }).lean();
                if (conflict) {
                    return res.status(409).json({
                        success: false,
                        message: "Another record uses this email"
                    });
                }
                doc.email = normalizedEmail;
            }
        }
        if (body.phone !== undefined) doc.phone = String(body.phone || "").trim();
        if (body.gender !== undefined) doc.gender = body.gender;
        if (body.status && ["ACTIVE", "INACTIVE"].includes(body.status))
            doc.status = body.status;

        if (kind === "student") {
            if (body.dateOfBirth !== undefined)
                doc.dateOfBirth = body.dateOfBirth ? new Date(body.dateOfBirth) : null;
            if (body.guardianName !== undefined)
                doc.guardianName = String(body.guardianName || "").trim();
            if (body.guardianPhone !== undefined)
                doc.guardianPhone = String(body.guardianPhone || "").trim();
            if (body.className !== undefined)
                doc.className = String(body.className || "").trim();
            if (body.section !== undefined)
                doc.section = String(body.section || "").trim();
        } else {
            if (body.qualification !== undefined)
                doc.qualification = String(body.qualification || "").trim();
            if (body.specialization !== undefined)
                doc.specialization = String(body.specialization || "").trim();
            if (body.designation !== undefined)
                doc.designation = String(body.designation || "Teacher").trim();
            if (body.joiningDate !== undefined)
                doc.joiningDate = body.joiningDate ? new Date(body.joiningDate) : null;
        }

        await doc.save();

        if (doc.userId) {
            const linkedUser = await User.findById(doc.userId);
            if (linkedUser) {
                linkedUser.name = doc.fullName;
                if (doc.email && linkedUser.email !== doc.email) {
                    const emailTaken = await User.findOne({
                        email: doc.email,
                        _id: { $ne: linkedUser._id }
                    }).lean();
                    if (!emailTaken) linkedUser.email = doc.email;
                }
                if (body.phone !== undefined) {
                    linkedUser.phone = String(body.phone || "").trim();
                }
                linkedUser.status =
                    doc.status === "INACTIVE" ? "INACTIVE" : "ACTIVE";
                linkedUser.isActive = doc.status !== "INACTIVE";
                if (body.password && body.password.length >= 8) {
                    linkedUser.password = body.password;
                }
                await linkedUser.save();
            }
        }

        return res.json({
            success: true,
            message: "Record updated successfully",
            person: serializePerson(doc.toObject())
        });
    } catch (err) {
        console.error("updatePerson error:", err);
        if (err.code === 11000) {
            const key = err.keyPattern ? Object.keys(err.keyPattern).join(", ") : "unknown";
            const value = err.keyValue ? Object.values(err.keyValue).join(", ") : "";
            return res.status(409).json({
                success: false,
                message: `Duplicate ${key}${value ? `: ${value}` : ""}`
            });
        }
        return res.status(err.statusCode || 500).json({
            success: false,
            message: err.message || "Unable to update record"
        });
    }
};

exports.deletePerson = async (req, res) => {
    try {
        const { kind, id } = req.params;
        const { branchConn } = await getSchoolContext(req);

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid id"
            });
        }

        if (kind === "staff") {
            const found = await findPortalDocById(branchConn, id);
            if (!found) {
                return res.status(404).json({
                    success: false,
                    message: "Record not found"
                });
            }
            const linkedUserId = found.doc.userId;
            await found.Model.deleteOne({ _id: found.doc._id });
            if (linkedUserId) {
                await User.deleteOne({ _id: linkedUserId });
            }
            return res.json({
                success: true,
                message: "Record removed successfully"
            });
        }

        const Model = getBranchPersonModel(branchConn, kind);
        const doc = await Model.findById(id);
        if (!doc) {
            return res.status(404).json({
                success: false,
                message: "Record not found"
            });
        }

        const linkedUserId = doc.userId;
        await Model.deleteOne({ _id: doc._id });
        if (linkedUserId) {
            await User.deleteOne({ _id: linkedUserId });
        }

        return res.json({
            success: true,
            message: "Record removed successfully"
        });
    } catch (err) {
        console.error("deletePerson error:", err);
        return res.status(err.statusCode || 500).json({
            success: false,
            message: err.message || "Unable to delete record"
        });
    }
};