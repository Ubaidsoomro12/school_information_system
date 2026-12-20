const mongoose = require("mongoose");

const baseOptions = { timestamps: true, strict: true };

function makePortalSchema(defaultRoleName) {
    return new mongoose.Schema(
        {
            employeeCode: { type: String, required: true, uppercase: true, trim: true, maxlength: 40 },
            fullName: { type: String, required: true, trim: true, maxlength: 120 },
            email: { type: String, required: true, lowercase: true, trim: true, maxlength: 254 },
            phone: { type: String, trim: true, maxlength: 30, default: "" },
            gender: { type: String, enum: ["MALE", "FEMALE", "OTHER", ""], default: "" },
            department: { type: String, trim: true, maxlength: 80, default: "" },
            designation: { type: String, trim: true, maxlength: 80, default: "Staff" },
            joiningDate: { type: Date, default: null },
            roleId: { type: Number, required: true },
            roleCode: { type: String, trim: true, uppercase: true, default: "" },
            roleName: { type: String, trim: true, default: defaultRoleName },
            status: { type: String, enum: ["ACTIVE", "INACTIVE"], default: "ACTIVE" },
            userId: { type: mongoose.Schema.Types.ObjectId, default: null }
        },
        baseOptions
    );
}

// Teacher
const teacherSchema = new mongoose.Schema(
    {
        employeeCode: { type: String, required: true, uppercase: true, trim: true, maxlength: 40 },
        fullName: { type: String, required: true, trim: true, maxlength: 120 },
        email: { type: String, required: true, lowercase: true, trim: true, maxlength: 254 },
        phone: { type: String, trim: true, maxlength: 30, default: "" },
        gender: { type: String, enum: ["MALE", "FEMALE", "OTHER", ""], default: "" },
        qualification: { type: String, trim: true, maxlength: 120, default: "" },
        specialization: { type: String, trim: true, maxlength: 120, default: "" },
        designation: { type: String, trim: true, maxlength: 80, default: "Teacher" },
        joiningDate: { type: Date, default: null },
        status: { type: String, enum: ["ACTIVE", "INACTIVE"], default: "ACTIVE" },
        userId: { type: mongoose.Schema.Types.ObjectId, default: null }
    },
    baseOptions
);
teacherSchema.index({ employeeCode: 1 }, { unique: true });
teacherSchema.index({ email: 1 }, { unique: true });

// Student
const studentSchema = new mongoose.Schema(
    {
        admissionNumber: { type: String, required: true, uppercase: true, trim: true, maxlength: 40 },
        fullName: { type: String, required: true, trim: true, maxlength: 120 },
        email: { type: String, required: true, lowercase: true, trim: true, maxlength: 254 },
        phone: { type: String, trim: true, maxlength: 30, default: "" },
        gender: { type: String, enum: ["MALE", "FEMALE", "OTHER", ""], default: "" },
        dateOfBirth: { type: Date, default: null },
        guardianName: { type: String, trim: true, maxlength: 120, default: "" },
        guardianPhone: { type: String, trim: true, maxlength: 30, default: "" },
        className: { type: String, trim: true, maxlength: 60, default: "" },
        section: { type: String, trim: true, maxlength: 20, default: "" },
        status: { type: String, enum: ["ACTIVE", "INACTIVE"], default: "ACTIVE" },
        userId: { type: mongoose.Schema.Types.ObjectId, default: null }
    },
    baseOptions
);
studentSchema.index({ admissionNumber: 1 }, { unique: true });
studentSchema.index({ email: 1 }, { unique: true });

// Staff + portal collections
const staffSchema = makePortalSchema("Staff");
const lmsSchema = makePortalSchema("LMS");
const parentSchema = makePortalSchema("Parent");
const accountSchema = makePortalSchema("Account & Finance");
const administrationSchema = makePortalSchema("Administration");
const librarySchema = makePortalSchema("Library");
const transportSchema = makePortalSchema("Transport");
const examinationSchema = makePortalSchema("Examination Controller");
const inventorySchema = makePortalSchema("Inventory & Store");
const hostelSchema = makePortalSchema("Hostel");
const sportsSchema = makePortalSchema("Sports");
const eventsSchema = makePortalSchema("Events & Activities");
const maintenanceSchema = makePortalSchema("Maintenance & Facilities");

for (const s of [
    staffSchema,
    lmsSchema,
    parentSchema,
    accountSchema,
    administrationSchema,
    librarySchema,
    transportSchema,
    examinationSchema,
    inventorySchema,
    hostelSchema,
    sportsSchema,
    eventsSchema,
    maintenanceSchema
]) {
    s.index({ employeeCode: 1 }, { unique: true });
    s.index({ email: 1 }, { unique: true });
}

// Map portal roleId -> { modelName, collectionName, schema }
function getPortalModelForRole(branchConn, roleId) {
    const map = {
        3: { key: "Staff", collection: "staff", schema: staffSchema },
        5: { key: "LmsPerson", collection: "lms", schema: lmsSchema },
        8: { key: "ParentPerson", collection: "parents", schema: parentSchema },
        9: { key: "AccountPerson", collection: "accounts", schema: accountSchema },
        10: { key: "AdministrationPerson", collection: "administration", schema: administrationSchema },
        11: { key: "LibraryPerson", collection: "library", schema: librarySchema },
        12: { key: "TransportPerson", collection: "transport", schema: transportSchema },
        13: { key: "ExaminationPerson", collection: "examination", schema: examinationSchema },
        14: { key: "InventoryPerson", collection: "inventory", schema: inventorySchema },
        15: { key: "HostelPerson", collection: "hostel", schema: hostelSchema },
        17: { key: "SportsPerson", collection: "sports", schema: sportsSchema },
        18: { key: "EventsPerson", collection: "events", schema: eventsSchema },
        19: { key: "MaintenancePerson", collection: "maintenance", schema: maintenanceSchema }
    };
    const entry = map[Number(roleId)];
    if (!entry) throw new Error(`No portal collection mapped for roleId ${roleId}`);

    if (branchConn.models[entry.key]) return branchConn.models[entry.key];
    return branchConn.model(entry.key, entry.schema, entry.collection);
}

function getBranchPersonModel(branchConn, kind) {
    if (kind === "teacher") {
        if (branchConn.models.Teacher) return branchConn.models.Teacher;
        return branchConn.model("Teacher", teacherSchema, "teachers");
    }
    if (kind === "student") {
        if (branchConn.models.Student) return branchConn.models.Student;
        return branchConn.model("Student", studentSchema, "students");
    }
    if (kind === "staff") {
        if (branchConn.models.Staff) return branchConn.models.Staff;
        return branchConn.model("Staff", staffSchema, "staff");
    }
    throw new Error(`Unknown branch person kind: ${kind}`);
}

module.exports = {
    teacherSchema,
    studentSchema,
    staffSchema,
    lmsSchema,
    parentSchema,
    accountSchema,
    administrationSchema,
    librarySchema,
    transportSchema,
    examinationSchema,
    inventorySchema,
    hostelSchema,
    sportsSchema,
    eventsSchema,
    maintenanceSchema,
    getBranchPersonModel,
    getPortalModelForRole
};