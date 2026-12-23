import { useEffect, useMemo, useState } from "react";
import {
    Plus,
    Search,
    Eye,
    Pencil,
    Trash2,
    X,
    AlertCircle,
    CheckCircle2,
    LoaderCircle,
    UserRound,
    Mail,
    Phone,
    Hash,
    GraduationCap,
    Users,
    ShieldCheck
} from "lucide-react";

import DashboardLayout from "../../components/dashboard/DashboardLayout";
import { dashboardConfig } from "../../config/dashboardConfig";
import api from "../../services/api";
import "../../assets/css/admin/people-management.css";

const KIND_META = {
    teachers: {
        kind: "teacher",
        title: "Teacher Management",
        singular: "Teacher",
        icon: GraduationCap,
        codeLabel: "Employee Code",
        codeField: "employeeCode",
        empty: "No teachers found"
    },
    students: {
        kind: "student",
        title: "Student Management",
        singular: "Student",
        icon: Users,
        codeLabel: "Admission Number",
        codeField: "admissionNumber",
        empty: "No students found"
    },
    staff: {
        kind: "staff",
        title: "Staff Management",
        singular: "Staff Member",
        icon: UserRound,
        codeLabel: "Employee Code",
        codeField: "employeeCode",
        empty: "No staff found"
    }
};

// Auto-filled department per portal roleId
const PORTAL_DEPARTMENT = {
    3: "Human Resources",
    5: "Learning Management",
    8: "Parent Council",
    9: "Finance",
    10: "Administration",
    11: "Library",
    12: "Transport",
    13: "Examination",
    14: "Inventory",
    15: "Hostel",
    17: "Sports",
    18: "Events",
    19: "Maintenance"
};

const emptyForm = {
    fullName: "",
    email: "",
    phone: "",
    gender: "",
    status: "ACTIVE",
    password: "",
    qualification: "",
    specialization: "",
    designation: "",
    joiningDate: "",
    guardianName: "",
    guardianPhone: "",
    className: "",
    section: "",
    dateOfBirth: "",
    department: "",
    roleId: 3
};

function PeopleManagement({ kindKey }) {
    const config = dashboardConfig[2];
    const meta = KIND_META[kindKey];
    const kind = meta.kind;
    const Icon = meta.icon;

    const [roles, setRoles] = useState([]);
    const [people, setPeople] = useState([]);
    const [loading, setLoading] = useState(true);
    const [pageError, setPageError] = useState("");
    const [search, setSearch] = useState("");

    const [viewTarget, setViewTarget] = useState(null);

    const [showCreate, setShowCreate] = useState(false);
    const [createForm, setCreateForm] = useState(emptyForm);
    const [createError, setCreateError] = useState("");
    const [creating, setCreating] = useState(false);
    const [createDeptTouched, setCreateDeptTouched] = useState(false);

    const [showEdit, setShowEdit] = useState(false);
    const [editTarget, setEditTarget] = useState(null);
    const [editForm, setEditForm] = useState(emptyForm);
    const [editError, setEditError] = useState("");
    const [savingEdit, setSavingEdit] = useState(false);
    const [editDeptTouched, setEditDeptTouched] = useState(false);

    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState("");

    const [toast, setToast] = useState("");

    const flash = (msg) => {
        setToast(msg);
        setTimeout(() => setToast(""), 2500);
    };

    const loadRoles = async () => {
        if (kind !== "staff") return;
        try {
            const res = await api.get("/admin/people/roles");
            if (res.data?.success) {
                setRoles(res.data.roles || []);
            }
        } catch (err) {
            console.error("loadRoles error:", err);
        }
    };

    const loadPeople = async () => {
        try {
            setLoading(true);
            setPageError("");
            const res = await api.get(`/admin/people/${kind}`);
            if (res.data?.success) {
                setPeople(res.data.people || []);
            } else {
                setPageError("Unable to load records");
            }
        } catch (err) {
            setPageError(
                err.response?.data?.message ||
                    "Unable to connect to the server"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadRoles();
        loadPeople();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [kind]);

    // ── Auto-fill department in Create modal when role changes ──
    useEffect(() => {
        if (kind !== "staff") return;
        if (createDeptTouched) return;
        const defaultDept = PORTAL_DEPARTMENT[Number(createForm.roleId)] || "";
        if (createForm.department !== defaultDept) {
            setCreateForm((prev) => ({ ...prev, department: defaultDept }));
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [createForm.roleId, createDeptTouched, kind]);

    // ── Auto-fill department in Edit modal when role changes ──
    useEffect(() => {
        if (kind !== "staff") return;
        if (editDeptTouched) return;
        const defaultDept = PORTAL_DEPARTMENT[Number(editForm.roleId)] || "";
        if (editForm.department !== defaultDept) {
            setEditForm((prev) => ({ ...prev, department: defaultDept }));
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [editForm.roleId, editDeptTouched, kind]);

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return people;
        return people.filter((p) => {
            return (
                p.fullName?.toLowerCase().includes(q) ||
                p.email?.toLowerCase().includes(q) ||
                p.employeeCode?.toLowerCase().includes(q) ||
                p.admissionNumber?.toLowerCase().includes(q) ||
                p.className?.toLowerCase().includes(q) ||
                p.department?.toLowerCase().includes(q) ||
                p.roleName?.toLowerCase().includes(q) ||
                p.roleCode?.toLowerCase().includes(q)
            );
        });
    }, [people, search]);

    const openCreate = () => {
        const initialRoleId = roles[0]?.roleId ?? 3;
        setCreateForm({
            ...emptyForm,
            roleId: initialRoleId,
            department: PORTAL_DEPARTMENT[Number(initialRoleId)] || ""
        });
        setCreateDeptTouched(false);
        setCreateError("");
        setShowCreate(true);
    };

    const submitCreate = async (e) => {
        e.preventDefault();
        setCreateError("");

        if (
            !createForm.fullName.trim() ||
            !createForm.email.trim() ||
            !createForm.password
        ) {
            setCreateError("Please fill all required fields.");
            return;
        }
        if (createForm.password.length < 8) {
            setCreateError("Password must be at least 8 characters.");
            return;
        }
        if (kind === "staff" && !createForm.roleId) {
            setCreateError("Please select a portal role.");
            return;
        }

        try {
            setCreating(true);
            const payload = { ...createForm };
            if (kind === "staff") {
                payload.roleId = Number(payload.roleId);
            }
            const res = await api.post(`/admin/people/${kind}`, payload);
            if (res.data?.success) {
                setPeople((prev) => [res.data.person, ...prev]);
                setShowCreate(false);
                flash(`${meta.singular} created successfully`);
            } else {
                setCreateError("Unable to create record");
            }
        } catch (err) {
            setCreateError(
                err.response?.data?.message || "Unable to create record"
            );
        } finally {
            setCreating(false);
        }
    };

    const openEdit = (person) => {
        setEditTarget(person);
        setEditForm({
            ...emptyForm,
            fullName: person.fullName || "",
            email: person.email || "",
            phone: person.phone || "",
            gender: person.gender || "",
            status: person.status || "ACTIVE",
            qualification: person.qualification || "",
            specialization: person.specialization || "",
            designation: person.designation || "",
            joiningDate: person.joiningDate
                ? String(person.joiningDate).slice(0, 10)
                : "",
            guardianName: person.guardianName || "",
            guardianPhone: person.guardianPhone || "",
            className: person.className || "",
            section: person.section || "",
            dateOfBirth: person.dateOfBirth
                ? String(person.dateOfBirth).slice(0, 10)
                : "",
            department: person.department || "",
            roleId: person.roleId || 3,
            password: ""
        });
        // Existing department values should NOT be auto-overwritten
        setEditDeptTouched(true);
        setEditError("");
        setShowEdit(true);
    };

    const submitEdit = async (e) => {
        e.preventDefault();
        setEditError("");

        if (editForm.password && editForm.password.length < 8) {
            setEditError("New password must be at least 8 characters.");
            return;
        }

        try {
            setSavingEdit(true);
            const payload = { ...editForm };
            if (!payload.password) delete payload.password;
            if (kind === "staff") {
                payload.roleId = Number(payload.roleId);
            }
            const res = await api.put(
                `/admin/people/${kind}/${editTarget._id}`,
                payload
            );
            if (res.data?.success) {
                setPeople((prev) =>
                    prev.map((p) =>
                        p._id === res.data.person._id ? res.data.person : p
                    )
                );
                setShowEdit(false);
                flash(`${meta.singular} updated successfully`);
            } else {
                setEditError("Unable to update record");
            }
        } catch (err) {
            setEditError(
                err.response?.data?.message || "Unable to update record"
            );
        } finally {
            setSavingEdit(false);
        }
    };

    const openDelete = (person) => {
        setDeleteTarget(person);
        setDeleteError("");
    };

    const confirmDelete = async () => {
        if (!deleteTarget) return;
        try {
            setDeleting(true);
            const res = await api.delete(
                `/admin/people/${kind}/${deleteTarget._id}`
            );
            if (res.data?.success) {
                setPeople((prev) =>
                    prev.filter((p) => p._id !== deleteTarget._id)
                );
                setDeleteTarget(null);
                flash(`${meta.singular} removed`);
            } else {
                setDeleteError("Unable to delete record");
            }
        } catch (err) {
            setDeleteError(
                err.response?.data?.message || "Unable to delete record"
            );
        } finally {
            setDeleting(false);
        }
    };

    const codeValue = (p) =>
        kind === "student" ? p.admissionNumber : p.employeeCode;

    return (
        <DashboardLayout config={config}>
            <div className="pm-page">
                <div className="pm-header">
                    <div>
                        <h1>{meta.title}</h1>
                        <p>
                            Manage {meta.singular.toLowerCase()} records for this
                            branch.
                        </p>
                    </div>

                    <div className="pm-header-actions">
                        <div className="pm-search">
                            <Search size={17} />
                            <input
                                type="text"
                                placeholder={`Search ${meta.singular.toLowerCase()}...`}
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>

                        <button className="pm-primary-btn" onClick={openCreate}>
                            <Plus size={18} />
                            Add {meta.singular}
                        </button>
                    </div>
                </div>

                {toast && (
                    <div className="pm-toast">
                        <CheckCircle2 size={17} />
                        <span>{toast}</span>
                    </div>
                )}

                {pageError && (
                    <div className="pm-banner-error">
                        <AlertCircle size={18} />
                        <span>{pageError}</span>
                    </div>
                )}

                {loading ? (
                    <div className="pm-loading">
                        <LoaderCircle className="spin" size={26} />
                        <span>Loading records...</span>
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="pm-empty">
                        <Icon size={40} />
                        <h3>{meta.empty}</h3>
                        <p>
                            {people.length === 0
                                ? `Add your first ${meta.singular.toLowerCase()} to get started.`
                                : "Try a different search term."}
                        </p>
                    </div>
                ) : (
                    <div className="pm-list">
                        {filtered.map((p) => (
                            <div key={p._id} className="pm-row">
                                <div className="pm-row-main">
                                    <div className="pm-row-icon">
                                        <Icon size={20} />
                                    </div>
                                    <div className="pm-row-text">
                                        <div className="pm-row-title">
                                            <h4>{p.fullName}</h4>
                                            <span className="pm-code">
                                                {codeValue(p)}
                                            </span>
                                            {kind === "staff" && p.roleName && (
                                                <span className="pm-code">
                                                    {p.roleName}
                                                </span>
                                            )}
                                            <span
                                                className={`pm-status pm-status-${(
                                                    p.status || "ACTIVE"
                                                ).toLowerCase()}`}
                                            >
                                                {p.status}
                                            </span>
                                        </div>
                                        <div className="pm-row-sub">
                                            <span>
                                                <Mail size={13} />
                                                {p.email}
                                            </span>
                                            {p.phone && (
                                                <span>
                                                    <Phone size={13} />
                                                    {p.phone}
                                                </span>
                                            )}
                                            {p.className && (
                                                <span>
                                                    Class: {p.className}
                                                    {p.section
                                                        ? ` - ${p.section}`
                                                        : ""}
                                                </span>
                                            )}
                                            {p.department && (
                                                <span>
                                                    Dept: {p.department}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="pm-row-actions">
                                    <button
                                        className="pm-icon-btn"
                                        title="View"
                                        onClick={() => setViewTarget(p)}
                                    >
                                        <Eye size={17} />
                                    </button>
                                    <button
                                        className="pm-icon-btn"
                                        title="Update"
                                        onClick={() => openEdit(p)}
                                    >
                                        <Pencil size={17} />
                                    </button>
                                    <button
                                        className="pm-icon-btn pm-icon-danger"
                                        title="Delete"
                                        onClick={() => openDelete(p)}
                                    >
                                        <Trash2 size={17} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* View Modal */}
                {viewTarget && (
                    <div
                        className="pm-modal-backdrop"
                        onClick={() => setViewTarget(null)}
                    >
                        <div
                            className="pm-modal"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="pm-modal-head">
                                <h3>{meta.singular} Details</h3>
                                <button
                                    className="pm-icon-btn"
                                    onClick={() => setViewTarget(null)}
                                >
                                    <X size={17} />
                                </button>
                            </div>

                            <div className="pm-modal-body">
                                <div className="pm-view-hero">
                                    <div className="pm-view-hero-icon">
                                        <Icon size={24} />
                                    </div>
                                    <div>
                                        <h4>{viewTarget.fullName}</h4>
                                        <div className="pm-view-hero-meta">
                                            <span className="pm-code">
                                                {codeValue(viewTarget)}
                                            </span>
                                            {kind === "staff" &&
                                                viewTarget.roleName && (
                                                    <span className="pm-code">
                                                        {viewTarget.roleName}
                                                    </span>
                                                )}
                                            <span
                                                className={`pm-status pm-status-${(
                                                    viewTarget.status ||
                                                    "ACTIVE"
                                                ).toLowerCase()}`}
                                            >
                                                {viewTarget.status}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="pm-view-grid">
                                    <div className="pm-view-item">
                                        <Mail size={16} />
                                        <div>
                                            <span>Email</span>
                                            <strong>{viewTarget.email}</strong>
                                        </div>
                                    </div>
                                    <div className="pm-view-item">
                                        <Phone size={16} />
                                        <div>
                                            <span>Phone</span>
                                            <strong>
                                                {viewTarget.phone || "—"}
                                            </strong>
                                        </div>
                                    </div>
                                    <div className="pm-view-item">
                                        <UserRound size={16} />
                                        <div>
                                            <span>Gender</span>
                                            <strong>
                                                {viewTarget.gender || "—"}
                                            </strong>
                                        </div>
                                    </div>
                                    <div className="pm-view-item">
                                        <Hash size={16} />
                                        <div>
                                            <span>{meta.codeLabel}</span>
                                            <strong>
                                                {codeValue(viewTarget)}
                                            </strong>
                                        </div>
                                    </div>

                                    {kind === "staff" && (
                                        <div className="pm-view-item">
                                            <ShieldCheck size={16} />
                                            <div>
                                                <span>Portal Role</span>
                                                <strong>
                                                    {viewTarget.roleName ||
                                                        "—"}
                                                </strong>
                                            </div>
                                        </div>
                                    )}

                                    {kind === "student" && (
                                        <>
                                            <div className="pm-view-item">
                                                <UserRound size={16} />
                                                <div>
                                                    <span>Guardian</span>
                                                    <strong>
                                                        {viewTarget.guardianName ||
                                                            "—"}
                                                    </strong>
                                                </div>
                                            </div>
                                            <div className="pm-view-item">
                                                <Phone size={16} />
                                                <div>
                                                    <span>
                                                        Guardian Phone
                                                    </span>
                                                    <strong>
                                                        {viewTarget.guardianPhone ||
                                                            "—"}
                                                    </strong>
                                                </div>
                                            </div>
                                            <div className="pm-view-item">
                                                <GraduationCap size={16} />
                                                <div>
                                                    <span>Class</span>
                                                    <strong>
                                                        {viewTarget.className ||
                                                            "—"}{" "}
                                                        {viewTarget.section
                                                            ? `(${viewTarget.section})`
                                                            : ""}
                                                    </strong>
                                                </div>
                                            </div>
                                        </>
                                    )}

                                    {kind === "teacher" && (
                                        <>
                                            <div className="pm-view-item">
                                                <GraduationCap size={16} />
                                                <div>
                                                    <span>Qualification</span>
                                                    <strong>
                                                        {viewTarget.qualification ||
                                                            "—"}
                                                    </strong>
                                                </div>
                                            </div>
                                            <div className="pm-view-item">
                                                <GraduationCap size={16} />
                                                <div>
                                                    <span>
                                                        Specialization
                                                    </span>
                                                    <strong>
                                                        {viewTarget.specialization ||
                                                            "—"}
                                                    </strong>
                                                </div>
                                            </div>
                                        </>
                                    )}

                                    {kind === "staff" && (
                                        <div className="pm-view-item">
                                            <Users size={16} />
                                            <div>
                                                <span>Department</span>
                                                <strong>
                                                    {viewTarget.department ||
                                                        "—"}
                                                </strong>
                                            </div>
                                        </div>
                                    )}

                                    {(viewTarget.designation ||
                                        viewTarget.joiningDate) && (
                                        <div className="pm-view-item pm-span-2">
                                            <UserRound size={16} />
                                            <div>
                                                <span>Designation</span>
                                                <strong>
                                                    {viewTarget.designation ||
                                                        "—"}
                                                </strong>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="pm-modal-foot">
                                <button
                                    type="button"
                                    className="pm-primary-btn"
                                    onClick={() => setViewTarget(null)}
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Create Modal */}
                {showCreate && (
                    <div
                        className="pm-modal-backdrop"
                        onClick={() => !creating && setShowCreate(false)}
                    >
                        <div
                            className="pm-modal"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="pm-modal-head">
                                <h3>Add {meta.singular}</h3>
                                <button
                                    className="pm-icon-btn"
                                    onClick={() => setShowCreate(false)}
                                    disabled={creating}
                                >
                                    <X size={17} />
                                </button>
                            </div>

                            <form onSubmit={submitCreate}>
                                <div className="pm-modal-body">
                                    {kind === "staff" && (
                                        <>
                                            <h4 className="pm-section-title">
                                                Portal Assignment
                                            </h4>
                                            <div className="pm-grid-2">
                                                <label className="pm-span-2">
                                                    <span>
                                                        Portal / Role *
                                                    </span>
                                                    <select
                                                        value={
                                                            createForm.roleId
                                                        }
                                                        onChange={(e) =>
                                                            setCreateForm({
                                                                ...createForm,
                                                                roleId:
                                                                    e.target
                                                                        .value
                                                            })
                                                        }
                                                    >
                                                        {roles.map((r) => (
                                                            <option
                                                                key={
                                                                    r.roleId
                                                                }
                                                                value={
                                                                    r.roleId
                                                                }
                                                            >
                                                                {r.name} (
                                                                {r.code})
                                                            </option>
                                                        ))}
                                                    </select>
                                                </label>
                                            </div>
                                        </>
                                    )}

                                    <h4 className="pm-section-title">
                                        {meta.singular} Information
                                    </h4>
                                    <div className="pm-grid-2">
                                        <label className="pm-span-2">
                                            <span>{meta.codeLabel}</span>
                                            <input
                                                value="Auto-generated on save"
                                                readOnly
                                                disabled
                                            />
                                        </label>
                                        <label>
                                            <span>Full Name *</span>
                                            <input
                                                value={createForm.fullName}
                                                onChange={(e) =>
                                                    setCreateForm({
                                                        ...createForm,
                                                        fullName:
                                                            e.target.value
                                                    })
                                                }
                                            />
                                        </label>
                                        <label>
                                            <span>Email *</span>
                                            <input
                                                type="email"
                                                value={createForm.email}
                                                onChange={(e) =>
                                                    setCreateForm({
                                                        ...createForm,
                                                        email: e.target.value
                                                    })
                                                }
                                            />
                                        </label>
                                        <label>
                                            <span>Phone</span>
                                            <input
                                                value={createForm.phone}
                                                onChange={(e) =>
                                                    setCreateForm({
                                                        ...createForm,
                                                        phone: e.target.value
                                                    })
                                                }
                                            />
                                        </label>
                                        <label>
                                            <span>Gender</span>
                                            <select
                                                value={createForm.gender}
                                                onChange={(e) =>
                                                    setCreateForm({
                                                        ...createForm,
                                                        gender: e.target.value
                                                    })
                                                }
                                            >
                                                <option value="">
                                                    Select
                                                </option>
                                                <option value="MALE">
                                                    Male
                                                </option>
                                                <option value="FEMALE">
                                                    Female
                                                </option>
                                                <option value="OTHER">
                                                    Other
                                                </option>
                                            </select>
                                        </label>
                                        <label>
                                            <span>Status</span>
                                            <select
                                                value={createForm.status}
                                                onChange={(e) =>
                                                    setCreateForm({
                                                        ...createForm,
                                                        status: e.target.value
                                                    })
                                                }
                                            >
                                                <option value="ACTIVE">
                                                    ACTIVE
                                                </option>
                                                <option value="INACTIVE">
                                                    INACTIVE
                                                </option>
                                            </select>
                                        </label>

                                        {kind === "student" && (
                                            <>
                                                <label>
                                                    <span>Class</span>
                                                    <input
                                                        value={
                                                            createForm.className
                                                        }
                                                        onChange={(e) =>
                                                            setCreateForm({
                                                                ...createForm,
                                                                className:
                                                                    e.target
                                                                        .value
                                                            })
                                                        }
                                                    />
                                                </label>
                                                <label>
                                                    <span>Section</span>
                                                    <input
                                                        value={
                                                            createForm.section
                                                        }
                                                        onChange={(e) =>
                                                            setCreateForm({
                                                                ...createForm,
                                                                section:
                                                                    e.target
                                                                        .value
                                                            })
                                                        }
                                                    />
                                                </label>
                                                <label>
                                                    <span>Guardian Name</span>
                                                    <input
                                                        value={
                                                            createForm.guardianName
                                                        }
                                                        onChange={(e) =>
                                                            setCreateForm({
                                                                ...createForm,
                                                                guardianName:
                                                                    e.target
                                                                        .value
                                                            })
                                                        }
                                                    />
                                                </label>
                                                <label>
                                                    <span>
                                                        Guardian Phone
                                                    </span>
                                                    <input
                                                        value={
                                                            createForm.guardianPhone
                                                        }
                                                        onChange={(e) =>
                                                            setCreateForm({
                                                                ...createForm,
                                                                guardianPhone:
                                                                    e.target
                                                                        .value
                                                            })
                                                        }
                                                    />
                                                </label>
                                            </>
                                        )}

                                        {kind === "teacher" && (
                                            <>
                                                <label>
                                                    <span>Qualification</span>
                                                    <input
                                                        value={
                                                            createForm.qualification
                                                        }
                                                        onChange={(e) =>
                                                            setCreateForm({
                                                                ...createForm,
                                                                qualification:
                                                                    e.target
                                                                        .value
                                                            })
                                                        }
                                                    />
                                                </label>
                                                <label>
                                                    <span>Specialization</span>
                                                    <input
                                                        value={
                                                            createForm.specialization
                                                        }
                                                        onChange={(e) =>
                                                            setCreateForm({
                                                                ...createForm,
                                                                specialization:
                                                                    e.target
                                                                        .value
                                                            })
                                                        }
                                                    />
                                                </label>
                                                <label>
                                                    <span>Designation</span>
                                                    <input
                                                        value={
                                                            createForm.designation
                                                        }
                                                        onChange={(e) =>
                                                            setCreateForm({
                                                                ...createForm,
                                                                designation:
                                                                    e.target
                                                                        .value
                                                            })
                                                        }
                                                    />
                                                </label>
                                                <label>
                                                    <span>Joining Date</span>
                                                    <input
                                                        type="date"
                                                        value={
                                                            createForm.joiningDate
                                                        }
                                                        onChange={(e) =>
                                                            setCreateForm({
                                                                ...createForm,
                                                                joiningDate:
                                                                    e.target
                                                                        .value
                                                            })
                                                        }
                                                    />
                                                </label>
                                            </>
                                        )}

                                        {kind === "staff" && (
                                            <>
                                                <label>
                                                    <span>Department</span>
                                                    <input
                                                        value={
                                                            createForm.department
                                                        }
                                                        onChange={(e) => {
                                                            setCreateDeptTouched(
                                                                true
                                                            );
                                                            setCreateForm({
                                                                ...createForm,
                                                                department:
                                                                    e.target
                                                                        .value
                                                            });
                                                        }}
                                                        placeholder="Auto-filled from role — edit if needed"
                                                    />
                                                </label>
                                                <label>
                                                    <span>Designation</span>
                                                    <input
                                                        value={
                                                            createForm.designation
                                                        }
                                                        onChange={(e) =>
                                                            setCreateForm({
                                                                ...createForm,
                                                                designation:
                                                                    e.target
                                                                        .value
                                                            })
                                                        }
                                                    />
                                                </label>
                                                <label>
                                                    <span>Joining Date</span>
                                                    <input
                                                        type="date"
                                                        value={
                                                            createForm.joiningDate
                                                        }
                                                        onChange={(e) =>
                                                            setCreateForm({
                                                                ...createForm,
                                                                joiningDate:
                                                                    e.target
                                                                        .value
                                                            })
                                                        }
                                                    />
                                                </label>
                                            </>
                                        )}

                                        <label className="pm-span-2">
                                            <span>Login Password *</span>
                                            <input
                                                type="text"
                                                value={createForm.password}
                                                onChange={(e) =>
                                                    setCreateForm({
                                                        ...createForm,
                                                        password: e.target.value
                                                    })
                                                }
                                                placeholder="Min 8 characters"
                                            />
                                        </label>
                                    </div>

                                    {createError && (
                                        <div className="pm-banner-error pm-mt">
                                            <AlertCircle size={16} />
                                            <span>{createError}</span>
                                        </div>
                                    )}
                                </div>

                                <div className="pm-modal-foot">
                                    <button
                                        type="button"
                                        className="pm-ghost-btn"
                                        onClick={() => setShowCreate(false)}
                                        disabled={creating}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="pm-primary-btn"
                                        disabled={creating}
                                    >
                                        {creating ? (
                                            <>
                                                <LoaderCircle
                                                    className="spin"
                                                    size={17}
                                                />
                                                Creating...
                                            </>
                                        ) : (
                                            `Create ${meta.singular}`
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Edit Modal */}
                {showEdit && editTarget && (
                    <div
                        className="pm-modal-backdrop"
                        onClick={() => !savingEdit && setShowEdit(false)}
                    >
                        <div
                            className="pm-modal"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="pm-modal-head">
                                <h3>Update {meta.singular}</h3>
                                <button
                                    className="pm-icon-btn"
                                    onClick={() => setShowEdit(false)}
                                    disabled={savingEdit}
                                >
                                    <X size={17} />
                                </button>
                            </div>

                            <form onSubmit={submitEdit}>
                                <div className="pm-modal-body">
                                    {kind === "staff" && (
                                        <>
                                            <h4 className="pm-section-title">
                                                Portal Assignment
                                            </h4>
                                            <div className="pm-grid-2">
                                                <label className="pm-span-2">
                                                    <span>
                                                        Portal / Role
                                                    </span>
                                                    <select
                                                        value={
                                                            editForm.roleId
                                                        }
                                                        onChange={(e) =>
                                                            setEditForm({
                                                                ...editForm,
                                                                roleId:
                                                                    e.target
                                                                        .value
                                                            })
                                                        }
                                                    >
                                                        {roles.map((r) => (
                                                            <option
                                                                key={
                                                                    r.roleId
                                                                }
                                                                value={
                                                                    r.roleId
                                                                }
                                                            >
                                                                {r.name} (
                                                                {r.code})
                                                            </option>
                                                        ))}
                                                    </select>
                                                </label>
                                            </div>
                                        </>
                                    )}

                                    <h4 className="pm-section-title">
                                        {meta.singular} Information
                                    </h4>
                                    <div className="pm-grid-2">
                                        <label className="pm-span-2">
                                            <span>{meta.codeLabel}</span>
                                            <input
                                                value={codeValue(editTarget)}
                                                readOnly
                                                disabled
                                            />
                                        </label>
                                        <label>
                                            <span>Full Name</span>
                                            <input
                                                value={editForm.fullName}
                                                onChange={(e) =>
                                                    setEditForm({
                                                        ...editForm,
                                                        fullName:
                                                            e.target.value
                                                    })
                                                }
                                            />
                                        </label>
                                        <label>
                                            <span>Email</span>
                                            <input
                                                type="email"
                                                value={editForm.email}
                                                onChange={(e) =>
                                                    setEditForm({
                                                        ...editForm,
                                                        email: e.target.value
                                                    })
                                                }
                                            />
                                        </label>
                                        <label>
                                            <span>Phone</span>
                                            <input
                                                value={editForm.phone}
                                                onChange={(e) =>
                                                    setEditForm({
                                                        ...editForm,
                                                        phone: e.target.value
                                                    })
                                                }
                                            />
                                        </label>
                                        <label>
                                            <span>Gender</span>
                                            <select
                                                value={editForm.gender}
                                                onChange={(e) =>
                                                    setEditForm({
                                                        ...editForm,
                                                        gender: e.target.value
                                                    })
                                                }
                                            >
                                                <option value="">
                                                    Select
                                                </option>
                                                <option value="MALE">
                                                    Male
                                                </option>
                                                <option value="FEMALE">
                                                    Female
                                                </option>
                                                <option value="OTHER">
                                                    Other
                                                </option>
                                            </select>
                                        </label>
                                        <label>
                                            <span>Status</span>
                                            <select
                                                value={editForm.status}
                                                onChange={(e) =>
                                                    setEditForm({
                                                        ...editForm,
                                                        status: e.target.value
                                                    })
                                                }
                                            >
                                                <option value="ACTIVE">
                                                    ACTIVE
                                                </option>
                                                <option value="INACTIVE">
                                                    INACTIVE
                                                </option>
                                            </select>
                                        </label>

                                        {kind === "student" && (
                                            <>
                                                <label>
                                                    <span>Class</span>
                                                    <input
                                                        value={
                                                            editForm.className
                                                        }
                                                        onChange={(e) =>
                                                            setEditForm({
                                                                ...editForm,
                                                                className:
                                                                    e.target
                                                                        .value
                                                            })
                                                        }
                                                    />
                                                </label>
                                                <label>
                                                    <span>Section</span>
                                                    <input
                                                        value={
                                                            editForm.section
                                                        }
                                                        onChange={(e) =>
                                                            setEditForm({
                                                                ...editForm,
                                                                section:
                                                                    e.target
                                                                        .value
                                                            })
                                                        }
                                                    />
                                                </label>
                                                <label>
                                                    <span>Guardian Name</span>
                                                    <input
                                                        value={
                                                            editForm.guardianName
                                                        }
                                                        onChange={(e) =>
                                                            setEditForm({
                                                                ...editForm,
                                                                guardianName:
                                                                    e.target
                                                                        .value
                                                            })
                                                        }
                                                    />
                                                </label>
                                                <label>
                                                    <span>
                                                        Guardian Phone
                                                    </span>
                                                    <input
                                                        value={
                                                            editForm.guardianPhone
                                                        }
                                                        onChange={(e) =>
                                                            setEditForm({
                                                                ...editForm,
                                                                guardianPhone:
                                                                    e.target
                                                                        .value
                                                            })
                                                        }
                                                    />
                                                </label>
                                            </>
                                        )}

                                        {kind === "teacher" && (
                                            <>
                                                <label>
                                                    <span>Qualification</span>
                                                    <input
                                                        value={
                                                            editForm.qualification
                                                        }
                                                        onChange={(e) =>
                                                            setEditForm({
                                                                ...editForm,
                                                                qualification:
                                                                    e.target
                                                                        .value
                                                            })
                                                        }
                                                    />
                                                </label>
                                                <label>
                                                    <span>Specialization</span>
                                                    <input
                                                        value={
                                                            editForm.specialization
                                                        }
                                                        onChange={(e) =>
                                                            setEditForm({
                                                                ...editForm,
                                                                specialization:
                                                                    e.target
                                                                        .value
                                                            })
                                                        }
                                                    />
                                                </label>
                                                <label>
                                                    <span>Designation</span>
                                                    <input
                                                        value={
                                                            editForm.designation
                                                        }
                                                        onChange={(e) =>
                                                            setEditForm({
                                                                ...editForm,
                                                                designation:
                                                                    e.target
                                                                        .value
                                                            })
                                                        }
                                                    />
                                                </label>
                                                <label>
                                                    <span>Joining Date</span>
                                                    <input
                                                        type="date"
                                                        value={
                                                            editForm.joiningDate
                                                        }
                                                        onChange={(e) =>
                                                            setEditForm({
                                                                ...editForm,
                                                                joiningDate:
                                                                    e.target
                                                                        .value
                                                            })
                                                        }
                                                    />
                                                </label>
                                            </>
                                        )}

                                        {kind === "staff" && (
                                            <>
                                                <label>
                                                    <span>Department</span>
                                                    <input
                                                        value={
                                                            editForm.department
                                                        }
                                                        onChange={(e) => {
                                                            setEditDeptTouched(
                                                                true
                                                            );
                                                            setEditForm({
                                                                ...editForm,
                                                                department:
                                                                    e.target
                                                                        .value
                                                            });
                                                        }}
                                                        placeholder="Auto-filled from role — edit if needed"
                                                    />
                                                </label>
                                                <label>
                                                    <span>Designation</span>
                                                    <input
                                                        value={
                                                            editForm.designation
                                                        }
                                                        onChange={(e) =>
                                                            setEditForm({
                                                                ...editForm,
                                                                designation:
                                                                    e.target
                                                                        .value
                                                            })
                                                        }
                                                    />
                                                </label>
                                                <label>
                                                    <span>Joining Date</span>
                                                    <input
                                                        type="date"
                                                        value={
                                                            editForm.joiningDate
                                                        }
                                                        onChange={(e) =>
                                                            setEditForm({
                                                                ...editForm,
                                                                joiningDate:
                                                                    e.target
                                                                        .value
                                                            })
                                                        }
                                                    />
                                                </label>
                                            </>
                                        )}

                                        <label className="pm-span-2">
                                            <span>New Password</span>
                                            <input
                                                type="text"
                                                value={editForm.password}
                                                onChange={(e) =>
                                                    setEditForm({
                                                        ...editForm,
                                                        password: e.target.value
                                                    })
                                                }
                                                placeholder="Optional, min 8 characters"
                                            />
                                        </label>
                                    </div>

                                    {editError && (
                                        <div className="pm-banner-error pm-mt">
                                            <AlertCircle size={16} />
                                            <span>{editError}</span>
                                        </div>
                                    )}
                                </div>

                                <div className="pm-modal-foot">
                                    <button
                                        type="button"
                                        className="pm-ghost-btn"
                                        onClick={() => setShowEdit(false)}
                                        disabled={savingEdit}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="pm-primary-btn"
                                        disabled={savingEdit}
                                    >
                                        {savingEdit ? (
                                            <>
                                                <LoaderCircle
                                                    className="spin"
                                                    size={17}
                                                />
                                                Saving...
                                            </>
                                        ) : (
                                            "Save Changes"
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Delete Modal */}
                {deleteTarget && (
                    <div
                        className="pm-modal-backdrop"
                        onClick={() => !deleting && setDeleteTarget(null)}
                    >
                        <div
                            className="pm-modal pm-modal-sm"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="pm-modal-head">
                                <h3>Delete {meta.singular}</h3>
                                <button
                                    className="pm-icon-btn"
                                    onClick={() => setDeleteTarget(null)}
                                    disabled={deleting}
                                >
                                    <X size={17} />
                                </button>
                            </div>

                            <div className="pm-modal-body">
                                <div className="pm-delete-warn">
                                    <Trash2 size={22} />
                                    <div>
                                        <p>
                                            Are you sure you want to delete{" "}
                                            <strong>
                                                {deleteTarget.fullName}
                                            </strong>{" "}
                                            ({codeValue(deleteTarget)})?
                                        </p>
                                        <span>
                                            This will also remove the linked login
                                            account. This action cannot be undone.
                                        </span>
                                    </div>
                                </div>

                                {deleteError && (
                                    <div className="pm-banner-error pm-mt">
                                        <AlertCircle size={16} />
                                        <span>{deleteError}</span>
                                    </div>
                                )}
                            </div>

                            <div className="pm-modal-foot">
                                <button
                                    type="button"
                                    className="pm-ghost-btn"
                                    onClick={() => setDeleteTarget(null)}
                                    disabled={deleting}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    className="pm-danger-btn"
                                    onClick={confirmDelete}
                                    disabled={deleting}
                                >
                                    {deleting ? (
                                        <>
                                            <LoaderCircle
                                                className="spin"
                                                size={17}
                                            />
                                            Deleting...
                                        </>
                                    ) : (
                                        `Delete ${meta.singular}`
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}

export default PeopleManagement;