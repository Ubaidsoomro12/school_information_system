import { useEffect, useMemo, useState } from "react";
import {
    School as SchoolIcon,
    Plus,
    Search,
    Eye,
    Pencil,
    Trash2,
    X,
    AlertCircle,
    CheckCircle2,
    LoaderCircle,
    MapPin,
    Phone,
    Mail,
    UserRound,
    Hash,
    Database
} from "lucide-react";

import DashboardLayout from "../../components/dashboard/DashboardLayout";
import { dashboardConfig } from "../../config/dashboardConfig";

import api from "../../services/api";
import "../../assets/css/super_admin/school-management.css";

const emptyCreateForm = {
    name: "",
    code: "",
    address: "",
    phone: "",
    email: "",
    adminName: "",
    adminEmail: "",
    adminPassword: ""
};

const emptyEditForm = {
    name: "",
    code: "",
    address: "",
    phone: "",
    email: "",
    status: "ACTIVE",
    adminName: "",
    adminEmail: "",
    adminPassword: ""
};

function SchoolManagement() {
    const config = dashboardConfig[1];

    const [schools, setSchools] = useState([]);
    const [loading, setLoading] = useState(true);
    const [pageError, setPageError] = useState("");
    const [search, setSearch] = useState("");

    const [viewTarget, setViewTarget] = useState(null);

    const [showCreate, setShowCreate] = useState(false);
    const [createForm, setCreateForm] = useState(emptyCreateForm);
    const [createError, setCreateError] = useState("");
    const [creating, setCreating] = useState(false);

    const [showEdit, setShowEdit] = useState(false);
    const [editTarget, setEditTarget] = useState(null);
    const [editForm, setEditForm] = useState(emptyEditForm);
    const [editError, setEditError] = useState("");
    const [savingEdit, setSavingEdit] = useState(false);

    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState("");

    const [toast, setToast] = useState("");

    const flash = (msg) => {
        setToast(msg);
        setTimeout(() => setToast(""), 2500);
    };

    const loadSchools = async () => {
        try {
            setLoading(true);
            setPageError("");
            const res = await api.get("/schools");
            if (res.data?.success) {
                setSchools(res.data.schools || []);
            } else {
                setPageError("Unable to load schools");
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
        loadSchools();
    }, []);

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return schools;
        return schools.filter((s) => {
            return (
                s.name?.toLowerCase().includes(q) ||
                s.code?.toLowerCase().includes(q) ||
                s.dbName?.toLowerCase().includes(q) ||
                s.admin?.name?.toLowerCase().includes(q) ||
                s.admin?.email?.toLowerCase().includes(q)
            );
        });
    }, [schools, search]);

    const openCreate = () => {
        setCreateForm(emptyCreateForm);
        setCreateError("");
        setShowCreate(true);
    };

    const submitCreate = async (e) => {
        e.preventDefault();
        setCreateError("");

        if (
            !createForm.name.trim() ||
            !createForm.code.trim() ||
            !createForm.adminName.trim() ||
            !createForm.adminEmail.trim() ||
            !createForm.adminPassword
        ) {
            setCreateError("Please fill all required fields.");
            return;
        }

        if (createForm.adminPassword.length < 8) {
            setCreateError("Admin password must be at least 8 characters.");
            return;
        }

        try {
            setCreating(true);
            const res = await api.post("/schools", createForm);
            if (res.data?.success) {
                setSchools((prev) => [res.data.school, ...prev]);
                setShowCreate(false);
                flash(
                    `School created with database ${res.data.school?.dbName || ""}`
                );
            } else {
                setCreateError("Unable to create school");
            }
        } catch (err) {
            setCreateError(
                err.response?.data?.message || "Unable to create school"
            );
        } finally {
            setCreating(false);
        }
    };

    const openView = (school) => {
        setViewTarget(school);
    };

    const openEdit = (school) => {
        setEditTarget(school);
        setEditForm({
            name: school.name || "",
            code: school.code || "",
            address: school.address || "",
            phone: school.phone || "",
            email: school.email || "",
            status: school.status || "ACTIVE",
            adminName: school.admin?.name || "",
            adminEmail: school.admin?.email || "",
            adminPassword: ""
        });
        setEditError("");
        setShowEdit(true);
    };

    const submitEdit = async (e) => {
        e.preventDefault();
        setEditError("");

        if (editForm.adminPassword && editForm.adminPassword.length < 8) {
            setEditError("New password must be at least 8 characters.");
            return;
        }

        try {
            setSavingEdit(true);
            const payload = { ...editForm };
            if (!payload.adminPassword) {
                delete payload.adminPassword;
            }
            const res = await api.put(`/schools/${editTarget._id}`, payload);
            if (res.data?.success) {
                setSchools((prev) =>
                    prev.map((s) =>
                        s._id === res.data.school._id ? res.data.school : s
                    )
                );
                if (viewTarget?._id === res.data.school._id) {
                    setViewTarget(res.data.school);
                }
                setShowEdit(false);
                flash("School updated successfully");
            } else {
                setEditError("Unable to update school");
            }
        } catch (err) {
            setEditError(
                err.response?.data?.message || "Unable to update school"
            );
        } finally {
            setSavingEdit(false);
        }
    };

    const openDelete = (school) => {
        setDeleteTarget(school);
        setDeleteError("");
    };

    const confirmDelete = async () => {
        if (!deleteTarget) return;
        try {
            setDeleting(true);
            const res = await api.delete(`/schools/${deleteTarget._id}`);
            if (res.data?.success) {
                setSchools((prev) =>
                    prev.filter((s) => s._id !== deleteTarget._id)
                );
                if (viewTarget?._id === deleteTarget._id) {
                    setViewTarget(null);
                }
                setDeleteTarget(null);
                flash("School and its database removed");
            } else {
                setDeleteError("Unable to delete school");
            }
        } catch (err) {
            setDeleteError(
                err.response?.data?.message || "Unable to delete school"
            );
        } finally {
            setDeleting(false);
        }
    };

    const dbNameFor = (school) => {
        if (!school) return "—";
        if (school.dbName) return school.dbName;
        if (school.code) {
            return `school_${school.code
                .toUpperCase()
                .replace(/[^A-Z0-9]+/g, "_")}`;
        }
        return "—";
    };

    return (
        <DashboardLayout config={config}>
            <div className="sm-page">
                <div className="sm-header">
                    <div>
                        <h1>School Management</h1>
                        <p>Manage school branches and their admin logins.</p>
                    </div>

                    <div className="sm-header-actions">
                        <div className="sm-search">
                            <Search size={17} />
                            <input
                                type="text"
                                placeholder="Search by school, code, db or admin..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>

                        <button className="sm-primary-btn" onClick={openCreate}>
                            <Plus size={18} />
                            Add School
                        </button>
                    </div>
                </div>

                {toast && (
                    <div className="sm-toast">
                        <CheckCircle2 size={17} />
                        <span>{toast}</span>
                    </div>
                )}

                {pageError && (
                    <div className="sm-banner-error">
                        <AlertCircle size={18} />
                        <span>{pageError}</span>
                    </div>
                )}

                {loading ? (
                    <div className="sm-loading">
                        <LoaderCircle className="spin" size={26} />
                        <span>Loading schools...</span>
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="sm-empty">
                        <SchoolIcon size={40} />
                        <h3>No schools found</h3>
                        <p>
                            {schools.length === 0
                                ? "Add your first school branch to get started."
                                : "Try a different search term."}
                        </p>
                    </div>
                ) : (
                    <div className="sm-list">
                        {filtered.map((s) => {
                            return (
                                <div key={s._id} className="sm-row">
                                    <div className="sm-row-main">
                                        <div className="sm-row-icon">
                                            <SchoolIcon size={20} />
                                        </div>

                                        <div className="sm-row-text">
                                            <div className="sm-row-title">
                                                <h4>{s.name}</h4>
                                                <span className="sm-code">
                                                    {s.code}
                                                </span>
                                                <span
                                                    className={`sm-status sm-status-${(
                                                        s.status || "ACTIVE"
                                                    ).toLowerCase()}`}
                                                >
                                                    {s.status}
                                                </span>
                                            </div>
                                            <div className="sm-row-sub">
                                                {s.admin ? (
                                                    <>
                                                        <UserRound size={14} />
                                                        <span>
                                                            {s.admin.name} ·{" "}
                                                            {s.admin.email}
                                                        </span>
                                                    </>
                                                ) : (
                                                    <span>
                                                        No admin assigned
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="sm-row-actions">
                                        <button
                                            className="sm-icon-btn"
                                            title="View"
                                            onClick={() => openView(s)}
                                        >
                                            <Eye size={17} />
                                        </button>
                                        <button
                                            className="sm-icon-btn"
                                            title="Update"
                                            onClick={() => openEdit(s)}
                                        >
                                            <Pencil size={17} />
                                        </button>
                                        <button
                                            className="sm-icon-btn sm-icon-danger"
                                            title="Delete"
                                            onClick={() => openDelete(s)}
                                        >
                                            <Trash2 size={17} />
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* ── View Details Modal ───────────────────── */}
                {viewTarget && (
                    <div
                        className="sm-modal-backdrop"
                        onClick={() => setViewTarget(null)}
                    >
                        <div
                            className="sm-modal"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="sm-modal-head">
                                <h3>School Details</h3>
                                <button
                                    className="sm-icon-btn"
                                    onClick={() => setViewTarget(null)}
                                >
                                    <X size={17} />
                                </button>
                            </div>

                            <div className="sm-modal-body">
                                <div className="sm-view-hero">
                                    <div className="sm-view-hero-icon">
                                        <SchoolIcon size={24} />
                                    </div>
                                    <div>
                                        <h4>{viewTarget.name}</h4>
                                        <div className="sm-view-hero-meta">
                                            <span className="sm-code">
                                                {viewTarget.code}
                                            </span>
                                            <span
                                                className={`sm-status sm-status-${(
                                                    viewTarget.status ||
                                                    "ACTIVE"
                                                ).toLowerCase()}`}
                                            >
                                                {viewTarget.status}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <h4 className="sm-section-title">
                                    School Information
                                </h4>
                                <div className="sm-view-grid">
                                    <div className="sm-view-item">
                                        <Hash size={16} />
                                        <div>
                                            <span>School Code</span>
                                            <strong>
                                                {viewTarget.code}
                                            </strong>
                                        </div>
                                    </div>
                                    <div className="sm-view-item">
                                        <Database size={16} />
                                        <div>
                                            <span>Database Name</span>
                                            <strong>
                                                {dbNameFor(viewTarget)}
                                            </strong>
                                        </div>
                                    </div>
                                    <div className="sm-view-item">
                                        <MapPin size={16} />
                                        <div>
                                            <span>Address</span>
                                            <strong>
                                                {viewTarget.address || "—"}
                                            </strong>
                                        </div>
                                    </div>
                                    <div className="sm-view-item">
                                        <Phone size={16} />
                                        <div>
                                            <span>Phone</span>
                                            <strong>
                                                {viewTarget.phone || "—"}
                                            </strong>
                                        </div>
                                    </div>
                                    <div className="sm-view-item sm-view-span-2">
                                        <Mail size={16} />
                                        <div>
                                            <span>School Email</span>
                                            <strong>
                                                {viewTarget.email || "—"}
                                            </strong>
                                        </div>
                                    </div>
                                </div>

                                <h4 className="sm-section-title sm-mt-section">
                                    Branch Admin Login
                                </h4>

                                {viewTarget.admin ? (
                                    <div className="sm-view-grid">
                                        <div className="sm-view-item">
                                            <UserRound size={16} />
                                            <div>
                                                <span>Admin Name</span>
                                                <strong>
                                                    {viewTarget.admin.name}
                                                </strong>
                                            </div>
                                        </div>
                                        <div className="sm-view-item">
                                            <Mail size={16} />
                                            <div>
                                                <span>
                                                    Admin Email (Login)
                                                </span>
                                                <strong>
                                                    {viewTarget.admin.email}
                                                </strong>
                                            </div>
                                        </div>
                                        <div className="sm-view-item sm-view-span-2">
                                            <CheckCircle2 size={16} />
                                            <div>
                                                <span>Account Status</span>
                                                <strong>
                                                    {viewTarget.admin.isActive
                                                        ? "Active"
                                                        : "Inactive"}
                                                </strong>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <p className="sm-muted">
                                        No admin account linked.
                                    </p>
                                )}
                            </div>

                            <div className="sm-modal-foot">
                                <button
                                    type="button"
                                    className="sm-primary-btn"
                                    onClick={() => setViewTarget(null)}
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* ── Create Modal ─────────────────────────── */}
                {showCreate && (
                    <div
                        className="sm-modal-backdrop"
                        onClick={() => !creating && setShowCreate(false)}
                    >
                        <div
                            className="sm-modal"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="sm-modal-head">
                                <h3>Add School</h3>
                                <button
                                    className="sm-icon-btn"
                                    onClick={() => setShowCreate(false)}
                                    disabled={creating}
                                >
                                    <X size={17} />
                                </button>
                            </div>

                            <form onSubmit={submitCreate}>
                                <div className="sm-modal-body">
                                    <h4 className="sm-section-title">
                                        School Information
                                    </h4>
                                    <div className="sm-grid-2">
                                        <label>
                                            <span>School Name *</span>
                                            <input
                                                value={createForm.name}
                                                onChange={(e) =>
                                                    setCreateForm({
                                                        ...createForm,
                                                        name: e.target.value
                                                    })
                                                }
                                                placeholder="e.g. Modern School Gulshan"
                                            />
                                        </label>
                                        <label>
                                            <span>Branch Code *</span>
                                            <input
                                                value={createForm.code}
                                                onChange={(e) =>
                                                    setCreateForm({
                                                        ...createForm,
                                                        code: e.target.value
                                                    })
                                                }
                                                placeholder="e.g. MS-GUL"
                                            />
                                        </label>
                                        <label>
                                            <span>Address</span>
                                            <input
                                                value={createForm.address}
                                                onChange={(e) =>
                                                    setCreateForm({
                                                        ...createForm,
                                                        address: e.target.value
                                                    })
                                                }
                                                placeholder="Street, city"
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
                                                placeholder="+92..."
                                            />
                                        </label>
                                        <label className="sm-span-2">
                                            <span>School Email</span>
                                            <input
                                                type="email"
                                                value={createForm.email}
                                                onChange={(e) =>
                                                    setCreateForm({
                                                        ...createForm,
                                                        email: e.target.value
                                                    })
                                                }
                                                placeholder="school@example.com"
                                            />
                                        </label>
                                    </div>

                                    <h4 className="sm-section-title">
                                        Branch Admin Login
                                    </h4>
                                    <div className="sm-grid-2">
                                        <label>
                                            <span>Admin Name *</span>
                                            <input
                                                value={createForm.adminName}
                                                onChange={(e) =>
                                                    setCreateForm({
                                                        ...createForm,
                                                        adminName: e.target.value
                                                    })
                                                }
                                                placeholder="Principal name"
                                            />
                                        </label>
                                        <label>
                                            <span>Admin Email (Login) *</span>
                                            <input
                                                type="email"
                                                value={createForm.adminEmail}
                                                onChange={(e) =>
                                                    setCreateForm({
                                                        ...createForm,
                                                        adminEmail: e.target.value
                                                    })
                                                }
                                                placeholder="admin@branch.local"
                                            />
                                        </label>
                                        <label className="sm-span-2">
                                            <span>Admin Password (Login) *</span>
                                            <input
                                                type="text"
                                                value={createForm.adminPassword}
                                                onChange={(e) =>
                                                    setCreateForm({
                                                        ...createForm,
                                                        adminPassword:
                                                            e.target.value
                                                    })
                                                }
                                                placeholder="Min 8 characters"
                                            />
                                        </label>
                                    </div>

                                    {createError && (
                                        <div className="sm-banner-error sm-mt">
                                            <AlertCircle size={16} />
                                            <span>{createError}</span>
                                        </div>
                                    )}
                                </div>

                                <div className="sm-modal-foot">
                                    <button
                                        type="button"
                                        className="sm-ghost-btn"
                                        onClick={() => setShowCreate(false)}
                                        disabled={creating}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="sm-primary-btn"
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
                                            "Create School"
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* ── Edit Modal ───────────────────────────── */}
                {showEdit && editTarget && (
                    <div
                        className="sm-modal-backdrop"
                        onClick={() => !savingEdit && setShowEdit(false)}
                    >
                        <div
                            className="sm-modal"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="sm-modal-head">
                                <h3>Update School</h3>
                                <button
                                    className="sm-icon-btn"
                                    onClick={() => setShowEdit(false)}
                                    disabled={savingEdit}
                                >
                                    <X size={17} />
                                </button>
                            </div>

                            <form onSubmit={submitEdit}>
                                <div className="sm-modal-body">
                                    <h4 className="sm-section-title">
                                        School Information
                                    </h4>
                                    <div className="sm-grid-2">
                                        <label>
                                            <span>School Name</span>
                                            <input
                                                value={editForm.name}
                                                onChange={(e) =>
                                                    setEditForm({
                                                        ...editForm,
                                                        name: e.target.value
                                                    })
                                                }
                                            />
                                        </label>
                                        <label>
                                            <span>Branch Code</span>
                                            <input
                                                value={editForm.code}
                                                onChange={(e) =>
                                                    setEditForm({
                                                        ...editForm,
                                                        code: e.target.value
                                                    })
                                                }
                                            />
                                        </label>
                                        <label>
                                            <span>Address</span>
                                            <input
                                                value={editForm.address}
                                                onChange={(e) =>
                                                    setEditForm({
                                                        ...editForm,
                                                        address: e.target.value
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
                                            <span>School Email</span>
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
                                    </div>

                                    <h4 className="sm-section-title">
                                        Branch Admin Login
                                    </h4>
                                    <div className="sm-grid-2">
                                        <label>
                                            <span>Admin Name</span>
                                            <input
                                                value={editForm.adminName}
                                                onChange={(e) =>
                                                    setEditForm({
                                                        ...editForm,
                                                        adminName: e.target.value
                                                    })
                                                }
                                            />
                                        </label>
                                        <label>
                                            <span>Admin Email (Login)</span>
                                            <input
                                                type="email"
                                                value={editForm.adminEmail}
                                                onChange={(e) =>
                                                    setEditForm({
                                                        ...editForm,
                                                        adminEmail: e.target.value
                                                    })
                                                }
                                            />
                                        </label>
                                        <label className="sm-span-2">
                                            <span>New Admin Password</span>
                                            <input
                                                type="text"
                                                value={editForm.adminPassword}
                                                onChange={(e) =>
                                                    setEditForm({
                                                        ...editForm,
                                                        adminPassword:
                                                            e.target.value
                                                    })
                                                }
                                                placeholder="Min 8 characters"
                                            />
                                        </label>
                                    </div>

                                    {editError && (
                                        <div className="sm-banner-error sm-mt">
                                            <AlertCircle size={16} />
                                            <span>{editError}</span>
                                        </div>
                                    )}
                                </div>

                                <div className="sm-modal-foot">
                                    <button
                                        type="button"
                                        className="sm-ghost-btn"
                                        onClick={() => setShowEdit(false)}
                                        disabled={savingEdit}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="sm-primary-btn"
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

                {/* ── Delete Modal ─────────────────────────── */}
                {deleteTarget && (
                    <div
                        className="sm-modal-backdrop"
                        onClick={() => !deleting && setDeleteTarget(null)}
                    >
                        <div
                            className="sm-modal sm-modal-sm"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="sm-modal-head">
                                <h3>Delete School</h3>
                                <button
                                    className="sm-icon-btn"
                                    onClick={() => setDeleteTarget(null)}
                                    disabled={deleting}
                                >
                                    <X size={17} />
                                </button>
                            </div>

                            <div className="sm-modal-body">
                                <div className="sm-delete-warn">
                                    <Trash2 size={22} />
                                    <div>
                                        <p>
                                            Are you sure you want to delete{" "}
                                            <strong>{deleteTarget.name}</strong>{" "}
                                            ({deleteTarget.code})?
                                        </p>
                                        <span>
                                            This will also remove the linked admin
                                            account and drop its database{" "}
                                            <strong>
                                                {dbNameFor(deleteTarget)}
                                            </strong>
                                            . This action cannot be undone.
                                        </span>
                                    </div>
                                </div>

                                {deleteError && (
                                    <div className="sm-banner-error sm-mt">
                                        <AlertCircle size={16} />
                                        <span>{deleteError}</span>
                                    </div>
                                )}
                            </div>

                            <div className="sm-modal-foot">
                                <button
                                    type="button"
                                    className="sm-ghost-btn"
                                    onClick={() => setDeleteTarget(null)}
                                    disabled={deleting}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    className="sm-danger-btn"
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
                                        "Delete School"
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

export default SchoolManagement;