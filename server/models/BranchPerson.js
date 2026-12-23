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

// ─────────────────────────────────────────────
// People: teachers / students
// ─────────────────────────────────────────────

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

// ─────────────────────────────────────────────
// Portal people collections (roleId → collection)
// ─────────────────────────────────────────────

const hrmsSchema = makePortalSchema("HR");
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
    hrmsSchema,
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

// ─────────────────────────────────────────────
// Domain collections — the 8 that were missing
// ─────────────────────────────────────────────

// Sections (class sections like "10-A")
const sectionSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true, maxlength: 60 },       // "10-A"
        className: { type: String, trim: true, maxlength: 60, default: "" },     // "10"
        section: { type: String, trim: true, maxlength: 20, default: "" },       // "A"
        classTeacherId: { type: mongoose.Schema.Types.ObjectId, default: null }, // → teachers._id
        capacity: { type: Number, default: 40 },
        status: { type: String, enum: ["ACTIVE", "INACTIVE"], default: "ACTIVE" }
    },
    baseOptions
);
sectionSchema.index({ name: 1 }, { unique: true });

// Subjects
const subjectSchema = new mongoose.Schema(
    {
        code: { type: String, required: true, uppercase: true, trim: true, maxlength: 40 }, // "MATH-10"
        name: { type: String, required: true, trim: true, maxlength: 120 },                  // "Mathematics"
        className: { type: String, trim: true, maxlength: 60, default: "" },                 // "10"
        teacherId: { type: mongoose.Schema.Types.ObjectId, default: null },                  // → teachers._id
        description: { type: String, trim: true, maxlength: 500, default: "" },
        status: { type: String, enum: ["ACTIVE", "INACTIVE"], default: "ACTIVE" }
    },
    baseOptions
);
subjectSchema.index({ code: 1 }, { unique: true });
subjectSchema.index({ className: 1 });

// Classes (the class entity itself, e.g. "Class 10")
const classSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true, maxlength: 60 },   // "Class 10"
        code: { type: String, required: true, uppercase: true, trim: true, maxlength: 20 }, // "10"
        sections: [{ type: String, trim: true, maxlength: 20 }],             // ["A","B"]
        classTeacherId: { type: mongoose.Schema.Types.ObjectId, default: null },
        status: { type: String, enum: ["ACTIVE", "INACTIVE"], default: "ACTIVE" }
    },
    baseOptions
);
classSchema.index({ code: 1 }, { unique: true });

// Exams
const examSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true, maxlength: 120 },     // "Mid-Term 2024"
        code: { type: String, trim: true, uppercase: true, maxlength: 40, default: "" },
        term: { type: String, trim: true, maxlength: 60, default: "" },         // "Mid-Term" / "Final"
        className: { type: String, trim: true, maxlength: 60, default: "" },
        startDate: { type: Date, default: null },
        endDate: { type: Date, default: null },
        totalMarks: { type: Number, default: 0 },
        status: { type: String, enum: ["SCHEDULED", "ONGOING", "COMPLETED", "CANCELLED"], default: "SCHEDULED" }
    },
    baseOptions
);
examSchema.index({ name: 1 });
examSchema.index({ className: 1 });

// Fees (fee structure per class)
const feeSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true, maxlength: 120 },     // "Tuition Fee"
        code: { type: String, trim: true, uppercase: true, maxlength: 40, default: "" },
        className: { type: String, trim: true, maxlength: 60, default: "" },
        amount: { type: Number, required: true, default: 0 },
        frequency: { type: String, enum: ["MONTHLY", "QUARTERLY", "YEARLY", "ONE_TIME"], default: "MONTHLY" },
        description: { type: String, trim: true, maxlength: 300, default: "" },
        status: { type: String, enum: ["ACTIVE", "INACTIVE"], default: "ACTIVE" }
    },
    baseOptions
);
feeSchema.index({ name: 1 });
feeSchema.index({ className: 1 });

// Attendance
const attendanceSchema = new mongoose.Schema(
    {
        date: { type: Date, required: true },
        personType: { type: String, enum: ["STUDENT", "TEACHER", "STAFF"], required: true },
        personId: { type: mongoose.Schema.Types.ObjectId, required: true },
        personName: { type: String, trim: true, maxlength: 120, default: "" },
        className: { type: String, trim: true, maxlength: 60, default: "" },
        section: { type: String, trim: true, maxlength: 20, default: "" },
        status: { type: String, enum: ["PRESENT", "ABSENT", "LATE", "LEAVE", "HALF_DAY"], default: "PRESENT" },
        remarks: { type: String, trim: true, maxlength: 300, default: "" },
        markedBy: { type: mongoose.Schema.Types.ObjectId, default: null }
    },
    baseOptions
);
attendanceSchema.index({ date: 1, personType: 1, personId: 1 }, { unique: true });
attendanceSchema.index({ className: 1, section: 1, date: 1 });

// Management (school leadership / management team)
const managementSchema = new mongoose.Schema(
    {
        fullName: { type: String, required: true, trim: true, maxlength: 120 },
        email: { type: String, required: true, lowercase: true, trim: true, maxlength: 254 },
        phone: { type: String, trim: true, maxlength: 30, default: "" },
        designation: { type: String, trim: true, maxlength: 80, default: "" },   // "Principal"
        department: { type: String, trim: true, maxlength: 80, default: "" },
        joiningDate: { type: Date, default: null },
        status: { type: String, enum: ["ACTIVE", "INACTIVE"], default: "ACTIVE" },
        userId: { type: mongoose.Schema.Types.ObjectId, default: null }
    },
    baseOptions
);
managementSchema.index({ email: 1 }, { unique: true });

// Notifications (in-app messages / announcements)
const notificationSchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true, maxlength: 150 },
        message: { type: String, required: true, trim: true, maxlength: 2000 },
        type: { type: String, enum: ["INFO", "WARNING", "SUCCESS", "ERROR", "ANNOUNCEMENT"], default: "INFO" },
        audience: { type: String, enum: ["ALL", "TEACHERS", "STUDENTS", "PARENTS", "STAFF", "CUSTOM"], default: "ALL" },
        targetRoles: [{ type: Number }],   // roleIds when audience === "CUSTOM"
        targetUserIds: [{ type: mongoose.Schema.Types.ObjectId }],
        readBy: [{ type: mongoose.Schema.Types.ObjectId }],
        createdBy: { type: mongoose.Schema.Types.ObjectId, default: null },
        status: { type: String, enum: ["ACTIVE", "ARCHIVED"], default: "ACTIVE" }
    },
    baseOptions
);
notificationSchema.index({ createdAt: -1 });
notificationSchema.index({ audience: 1, status: 1 });

// ─────────────────────────────────────────────
// Model lookup
// ─────────────────────────────────────────────

function getPortalModelForRole(branchConn, roleId) {
    const map = {
        3:  { key: "HrmsPerson",           collection: "hrms",          schema: hrmsSchema },
        5:  { key: "LmsPerson",            collection: "lms",           schema: lmsSchema },
        8:  { key: "ParentPerson",         collection: "parents",       schema: parentSchema },
        9:  { key: "AccountPerson",        collection: "accounts",      schema: accountSchema },
        10: { key: "AdministrationPerson", collection: "administration",schema: administrationSchema },
        11: { key: "LibraryPerson",        collection: "library",       schema: librarySchema },
        12: { key: "TransportPerson",      collection: "transport",     schema: transportSchema },
        13: { key: "ExaminationPerson",    collection: "examination",   schema: examinationSchema },
        14: { key: "InventoryPerson",      collection: "inventory",     schema: inventorySchema },
        15: { key: "HostelPerson",         collection: "hostel",        schema: hostelSchema },
        17: { key: "SportsPerson",         collection: "sports",        schema: sportsSchema },
        18: { key: "EventsPerson",         collection: "events",        schema: eventsSchema },
        19: { key: "MaintenancePerson",    collection: "maintenance",   schema: maintenanceSchema }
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
        return getPortalModelForRole(branchConn, 3);
    }
    throw new Error(`Unknown branch person kind: ${kind}`);
}

// Full registry — used by provisionSchoolDatabase to pre-create ALL collections
const ALL_BRANCH_MODELS = [
    // People
    { key: "Teacher",              collection: "teachers",       schema: teacherSchema },
    { key: "Student",              collection: "students",       schema: studentSchema },

    // Portal staff
    { key: "HrmsPerson",           collection: "hrms",           schema: hrmsSchema },
    { key: "LmsPerson",            collection: "lms",            schema: lmsSchema },
    { key: "ParentPerson",         collection: "parents",        schema: parentSchema },
    { key: "AccountPerson",        collection: "accounts",       schema: accountSchema },
    { key: "AdministrationPerson", collection: "administration", schema: administrationSchema },
    { key: "LibraryPerson",        collection: "library",        schema: librarySchema },
    { key: "TransportPerson",      collection: "transport",      schema: transportSchema },
    { key: "ExaminationPerson",    collection: "examination",    schema: examinationSchema },
    { key: "InventoryPerson",      collection: "inventory",      schema: inventorySchema },
    { key: "HostelPerson",         collection: "hostel",         schema: hostelSchema },
    { key: "SportsPerson",         collection: "sports",         schema: sportsSchema },
    { key: "EventsPerson",         collection: "events",         schema: eventsSchema },
    { key: "MaintenancePerson",    collection: "maintenance",    schema: maintenanceSchema },

    // Domain collections (previously missing)
    { key: "Section",              collection: "sections",       schema: sectionSchema },
    { key: "Subject",              collection: "subjects",       schema: subjectSchema },
    { key: "Class",                collection: "classes",        schema: classSchema },
    { key: "Exam",                 collection: "exams",          schema: examSchema },
    { key: "Fee",                  collection: "fees",           schema: feeSchema },
    { key: "Attendance",           collection: "attendance",     schema: attendanceSchema },
    { key: "Management",           collection: "management",     schema: managementSchema },
    { key: "Notification",         collection: "notifications",  schema: notificationSchema }
];

module.exports = {
    teacherSchema,
    studentSchema,
    hrmsSchema,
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
    sectionSchema,
    subjectSchema,
    classSchema,
    examSchema,
    feeSchema,
    attendanceSchema,
    managementSchema,
    notificationSchema,
    getBranchPersonModel,
    getPortalModelForRole,
    ALL_BRANCH_MODELS
};