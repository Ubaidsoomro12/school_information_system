import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
    UserRound,
    Eye,
    EyeOff,
    Camera,
    Trash2,
    LoaderCircle,
    CheckCircle2,
    AlertCircle
} from "lucide-react";

import { useAuth } from "../../context/useAuth";
import api from "../../services/api";
import DashboardLayout from "./DashboardLayout";
import dashboardConfig from "../../config/dashboardConfig.js";

// Resolve the API base (e.g. http://localhost:5000) from axios config
function getApiBase() {
    const configured = api?.defaults?.baseURL || "http://localhost:5000/api";
    // Strip trailing /api or /api/
    return String(configured).replace(/\/api\/?$/, "").replace(/\/$/, "");
}

function profilePicUrl(filename) {
    if (!filename) return "";
    if (/^https?:\/\//i.test(filename)) return filename;
    const base = getApiBase();
    if (filename.startsWith("/uploads/")) return `${base}${filename}`;
    return `${base}/uploads/user_profiles/${filename}`;
}

function formatDate(value) {
    if (!value) return "Not available";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "Not available";
    return date.toLocaleString();
}

function displayValue(value) {
    if (value === null || value === undefined || value === "") {
        return "Not available";
    }
    if (typeof value === "boolean") return value ? "Yes" : "No";
    return String(value);
}

function UserProfile() {
    const { user, refreshUser, setUser } = useAuth();
    const navigate = useNavigate();

    // Personal info form
    const [formData, setFormData] = useState({ name: "", email: "" });
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");

    // Password form
    const [passwordData, setPasswordData] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
    });
    const [showPasswords, setShowPasswords] = useState({
        current: false,
        new: false,
        confirm: false
    });
    const [passwordSaving, setPasswordSaving] = useState(false);
    const [passwordMessage, setPasswordMessage] = useState("");
    const [passwordMessageType, setPasswordMessageType] = useState("");

    // Avatar state
    const fileInputRef = useRef(null);
    const [avatarBusy, setAvatarBusy] = useState(false);
    const [avatarError, setAvatarError] = useState("");
    const [localPreview, setLocalPreview] = useState(""); // blob URL preview
    const [imageLoadFailed, setImageLoadFailed] = useState(false);

    // Sync form with user
    useEffect(() => {
        setFormData({
            name: user?.name || "",
            email: user?.email || ""
        });
    }, [user]);

    // Reset "failed to load" flag when profilePicture changes
    useEffect(() => {
        setImageLoadFailed(false);
    }, [user?.profilePicture]);

    // Clean up blob URL on unmount
    useEffect(() => {
        return () => {
            if (localPreview && localPreview.startsWith("blob:")) {
                URL.revokeObjectURL(localPreview);
            }
        };
    }, [localPreview]);

    const roleId = user?.role?.roleId;
    const config = dashboardConfig[roleId];

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    // ─── Personal info save ─────────────────────────────
    const handleSubmit = async (event) => {
        event.preventDefault();
        setMessage("");
        setMessageType("");

        if (!formData.name.trim() || !formData.email.trim()) {
            setMessage("Name and email are required.");
            setMessageType("error");
            return;
        }

        try {
            setSaving(true);
            await api.put("/auth/profile", {
                name: formData.name.trim(),
                email: formData.email.trim().toLowerCase()
            });
            const updatedUser = await refreshUser();
            if (updatedUser) {
                setFormData({
                    name: updatedUser.name || "",
                    email: updatedUser.email || ""
                });
            }
            setMessage("Your profile has been updated successfully.");
            setMessageType("success");
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                    "Unable to update your profile. Please try again."
            );
            setMessageType("error");
        } finally {
            setSaving(false);
        }
    };

    // ─── Avatar upload ──────────────────────────────────
    const handlePickAvatar = () => {
        setAvatarError("");
        fileInputRef.current?.click();
    };

    const handleAvatarChange = async (event) => {
        const file = event.target.files?.[0];
        event.target.value = ""; // allow re-picking the same file

        if (!file) return;

        setAvatarError("");

        const allowed = [
            "image/jpeg",
            "image/jpg",
            "image/png",
            "image/webp",
            "image/gif"
        ];
        if (!allowed.includes(file.type)) {
            setAvatarError(
                "Unsupported file type. Use JPG, PNG, WEBP or GIF."
            );
            return;
        }
        if (file.size > 3 * 1024 * 1024) {
            setAvatarError("Image is too large. Maximum 3 MB.");
            return;
        }

        // Local preview
        const previewUrl = URL.createObjectURL(file);
        setLocalPreview(previewUrl);
        setImageLoadFailed(false);

        // Upload
        const fd = new FormData();
        fd.append("avatar", file);

        try {
            setAvatarBusy(true);
            const res = await api.post("/auth/profile-picture", fd, {
                headers: { "Content-Type": "multipart/form-data" }
            });

            if (!res.data?.success) {
                throw new Error(
                    res.data?.message || "Unable to upload profile picture."
                );
            }

            // Force refresh user object from server
            await refreshUser();

            // Small delay: once we have the server URL, drop the blob so
            // the browser loads the real file (avoids stale preview)
            setTimeout(() => {
                if (localPreview && localPreview.startsWith("blob:")) {
                    URL.revokeObjectURL(localPreview);
                }
                setLocalPreview("");
            }, 200);
        } catch (err) {
            setAvatarError(
                err.response?.data?.message ||
                    err.message ||
                    "Unable to upload profile picture."
            );
            // Revert preview on failure
            if (previewUrl.startsWith("blob:")) {
                URL.revokeObjectURL(previewUrl);
            }
            setLocalPreview("");
        } finally {
            setAvatarBusy(false);
        }
    };

    // ─── Avatar remove ──────────────────────────────────
    const handleRemoveAvatar = async () => {
        setAvatarError("");

        // Clear any local preview
        if (localPreview && localPreview.startsWith("blob:")) {
            URL.revokeObjectURL(localPreview);
        }
        setLocalPreview("");

        if (!user?.profilePicture) {
            // No server-side picture to remove — bail
            return;
        }

        try {
            setAvatarBusy(true);
            const res = await api.delete("/auth/profile-picture");
            if (!res.data?.success) {
                throw new Error(
                    res.data?.message ||
                        "Unable to remove profile picture."
                );
            }
            await refreshUser();
        } catch (err) {
            setAvatarError(
                err.response?.data?.message ||
                    err.message ||
                    "Unable to remove profile picture."
            );
        } finally {
            setAvatarBusy(false);
        }
    };

    // ─── Password change ────────────────────────────────
    const handlePasswordChange = async (event) => {
        event.preventDefault();
        setPasswordMessage("");
        setPasswordMessageType("");

        const { currentPassword, newPassword, confirmPassword } = passwordData;

        if (!currentPassword || !newPassword || !confirmPassword) {
            setPasswordMessage("All password fields are required.");
            setPasswordMessageType("error");
            return;
        }

        const strongPassword =
            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s])\S{12,}$/;

        if (!strongPassword.test(newPassword)) {
            setPasswordMessage(
                "Use at least 12 characters with uppercase, lowercase, number and special character. Spaces are not allowed."
            );
            setPasswordMessageType("error");
            return;
        }

        if (newPassword !== confirmPassword) {
            setPasswordMessage("New password and confirm password do not match.");
            setPasswordMessageType("error");
            return;
        }

        if (currentPassword === newPassword) {
            setPasswordMessage(
                "Your new password must be different from your current password."
            );
            setPasswordMessageType("error");
            return;
        }

        try {
            setPasswordSaving(true);
            const response = await api.put("/auth/change-password", {
                currentPassword,
                newPassword,
                confirmPassword
            });

            setPasswordData({
                currentPassword: "",
                newPassword: "",
                confirmPassword: ""
            });
            setShowPasswords({ current: false, new: false, confirm: false });
            setPasswordMessage(
                response.data.message ||
                    "Password changed successfully. Please log in again."
            );
            setPasswordMessageType("success");

            setUser(null);
            navigate("/login", { replace: true });
        } catch (error) {
            setPasswordMessage(
                error.response?.data?.message ||
                    "Unable to change your password. Please try again."
            );
            setPasswordMessageType("error");
        } finally {
            setPasswordSaving(false);
        }
    };

    if (!config) {
        return (
            <div className="user-profile-empty">
                Dashboard configuration is unavailable for this account.
            </div>
        );
    }

    // Resolve the image to display
    const serverPic = user?.profilePicture
        ? profilePicUrl(user.profilePicture)
        : "";
    const avatarSrc = localPreview || serverPic;
    const showImg = Boolean(avatarSrc) && !imageLoadFailed;
    const hasSavedPic = Boolean(user?.profilePicture);

    const accountDetails = [
        { label: "User ID", value: user?._id || user?.id },
        { label: "Role", value: user?.role?.name },
        { label: "Role Code", value: user?.role?.code },
        { label: "Account Status", value: user?.status },
        { label: "Active Account", value: user?.isActive },
        { label: "Email Verified", value: user?.isEmailVerified },
        { label: "First Login", value: user?.isFirstLogin },
        { label: "Branch Access", value: user?.branchAccess },
        {
            label: "Branch IDs",
            value: Array.isArray(user?.branchIds)
                ? user.branchIds.map((id) => String(id)).join(", ") ||
                  "None assigned"
                : "Not available"
        },
        { label: "Last Login", value: formatDate(user?.lastLoginAt) },
        {
            label: "Password Last Changed",
            value: formatDate(user?.passwordChangedAt)
        },
        { label: "Account Created", value: formatDate(user?.createdAt) },
        { label: "Last Updated", value: formatDate(user?.updatedAt) }
    ];

    return (
        <DashboardLayout config={config}>
            <div className="user-profile-page">
                {/* ── Scoped styles — guaranteed to apply ── */}
                <style>{`
                    .user-profile-avatar-block {
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                        gap: 12px;
                        text-align: center;
                    }

                    .up-avatar-circle {
                        position: relative;
                        width: 110px;
                        height: 110px;
                        border-radius: 50%;
                        background: #e8f0fb;
                        color: #2b6cb0;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        overflow: hidden;
                        border: 3px solid #d6e4f5;
                        box-shadow: 0 2px 10px rgba(15, 41, 66, 0.08);
                    }

                    .up-avatar-circle img {
                        width: 100%;
                        height: 100%;
                        object-fit: cover;
                        display: block;
                    }

                    .up-avatar-circle-overlay {
                        position: absolute;
                        inset: 0;
                        background: rgba(11, 31, 51, 0.55);
                        color: #fff;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        border-radius: 50%;
                    }

                    .up-spin {
                        animation: up-spin 0.9s linear infinite;
                    }

                    @keyframes up-spin {
                        to { transform: rotate(360deg); }
                    }

                    .up-avatar-btn-row {
                        display: flex;
                        gap: 8px;
                        flex-wrap: wrap;
                        justify-content: center;
                    }

                    .up-avatar-btn {
                        display: inline-flex;
                        align-items: center;
                        gap: 6px;
                        padding: 8px 14px;
                        border: 1px solid #cbd5e1;
                        background: #ffffff;
                        color: #1e3a5f;
                        border-radius: 8px;
                        font-size: 13px;
                        font-weight: 600;
                        cursor: pointer;
                        transition: background 0.15s ease, border-color 0.15s ease;
                    }

                    .up-avatar-btn:hover:not(:disabled) {
                        background: #f1f6fd;
                        border-color: #9db8d3;
                    }

                    .up-avatar-btn:disabled {
                        opacity: 0.55;
                        cursor: not-allowed;
                    }

                    .up-avatar-btn.up-avatar-remove {
                        color: #b91c1c;
                        border-color: #fecaca;
                    }

                    .up-avatar-btn.up-avatar-remove:hover:not(:disabled) {
                        background: #fef2f2;
                        border-color: #f8b6b6;
                    }

                    .up-avatar-err {
                        display: flex;
                        align-items: center;
                        gap: 6px;
                        background: #fef2f2;
                        border: 1px solid #fecaca;
                        color: #b91c1c;
                        padding: 6px 10px;
                        border-radius: 6px;
                        font-size: 12.5px;
                        max-width: 280px;
                    }
                `}</style>

                {/* Page Heading */}
                <div className="user-profile-heading">
                    <h1>My Profile</h1>
                    <p>View your account information and manage your personal details.</p>
                </div>

                <div className="user-profile-grid">
                    {/* Profile Summary */}
                    <section className="user-profile-card user-profile-summary">
                        <div className="user-profile-avatar-block">
                            <div className="up-avatar-circle">
                                {showImg ? (
                                    <img
                                        src={avatarSrc}
                                        alt={user?.name || "User"}
                                        onError={() => setImageLoadFailed(true)}
                                    />
                                ) : (
                                    <UserRound size={42} />
                                )}

                                {avatarBusy && (
                                    <div className="up-avatar-circle-overlay">
                                        <LoaderCircle
                                            className="up-spin"
                                            size={24}
                                        />
                                    </div>
                                )}
                            </div>

                            <div className="up-avatar-btn-row">
                                <button
                                    type="button"
                                    className="up-avatar-btn"
                                    onClick={handlePickAvatar}
                                    disabled={avatarBusy}
                                >
                                    <Camera size={15} />
                                    {hasSavedPic ? "Change" : "Upload"}
                                </button>

                                {hasSavedPic && (
                                    <button
                                        type="button"
                                        className="up-avatar-btn up-avatar-remove"
                                        onClick={handleRemoveAvatar}
                                        disabled={avatarBusy}
                                    >
                                        <Trash2 size={15} />
                                        Remove
                                    </button>
                                )}

                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
                                    onChange={handleAvatarChange}
                                    style={{ display: "none" }}
                                />
                            </div>

                            {avatarError && (
                                <div className="up-avatar-err">
                                    <AlertCircle size={14} />
                                    <span>{avatarError}</span>
                                </div>
                            )}

                            <div>
                                <h2>{user?.name || "User"}</h2>
                                <p>{user?.role?.name || "Account User"}</p>
                            </div>
                        </div>
                    </section>

                    {/* Personal Information */}
                    <section className="user-profile-card">
                        <h2 className="user-profile-section-title">
                            Personal Information
                        </h2>

                        {message && (
                            <div
                                className={`user-profile-message ${messageType}`}
                                role="alert"
                            >
                                {messageType === "success" && <CheckCircle2 size={16} />}
                                {messageType === "error" && <AlertCircle size={16} />}
                                <span>{message}</span>
                            </div>
                        )}

                        <form className="user-profile-form" onSubmit={handleSubmit}>
                            <div className="user-profile-field">
                                <label htmlFor="profile-name">Full Name</label>
                                <input
                                    id="profile-name"
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="Enter your full name"
                                    maxLength={100}
                                    required
                                />
                            </div>

                            <div className="user-profile-field">
                                <label htmlFor="profile-email">Email Address</label>
                                <input
                                    id="profile-email"
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="Enter your email address"
                                    maxLength={254}
                                    required
                                />
                            </div>

                            <div className="user-profile-actions">
                                <button
                                    type="submit"
                                    className="user-profile-save-button"
                                    disabled={saving}
                                >
                                    {saving ? "Saving..." : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    </section>
                </div>

                {/* Change Password */}
                <section className="user-profile-card" style={{ marginTop: "20px" }}>
                    <h2 className="user-profile-section-title">Change Password</h2>

                    <p className="password-security-description">
                        Choose a strong password to keep your account secure.
                    </p>

                    {passwordMessage && (
                        <div
                            className={`user-profile-message ${passwordMessageType}`}
                            role="alert"
                        >
                            {passwordMessageType === "success" && (
                                <CheckCircle2 size={16} />
                            )}
                            {passwordMessageType === "error" && (
                                <AlertCircle size={16} />
                            )}
                            <span>{passwordMessage}</span>
                        </div>
                    )}

                    <form
                        className="user-profile-form password-change-form"
                        onSubmit={handlePasswordChange}
                    >
                        <div className="user-profile-field">
                            <label htmlFor="current-password">Current Password</label>
                            <div className="password-input-container">
                                <input
                                    id="current-password"
                                    type={showPasswords.current ? "text" : "password"}
                                    autoComplete="current-password"
                                    value={passwordData.currentPassword}
                                    onChange={(event) =>
                                        setPasswordData((previous) => ({
                                            ...previous,
                                            currentPassword: event.target.value
                                        }))
                                    }
                                    placeholder="Enter current password"
                                    required
                                />
                                <button
                                    type="button"
                                    className="password-toggle-button"
                                    onClick={() =>
                                        setShowPasswords((previous) => ({
                                            ...previous,
                                            current: !previous.current
                                        }))
                                    }
                                    aria-label={
                                        showPasswords.current
                                            ? "Hide current password"
                                            : "Show current password"
                                    }
                                >
                                    {showPasswords.current ? (
                                        <EyeOff size={19} />
                                    ) : (
                                        <Eye size={19} />
                                    )}
                                </button>
                            </div>
                        </div>

                        <div className="user-profile-field">
                            <label htmlFor="new-password">New Password</label>
                            <div className="password-input-container">
                                <input
                                    id="new-password"
                                    type={showPasswords.new ? "text" : "password"}
                                    autoComplete="new-password"
                                    value={passwordData.newPassword}
                                    onChange={(event) =>
                                        setPasswordData((previous) => ({
                                            ...previous,
                                            newPassword: event.target.value
                                        }))
                                    }
                                    placeholder="Enter new password"
                                    minLength={12}
                                    required
                                />
                                <button
                                    type="button"
                                    className="password-toggle-button"
                                    onClick={() =>
                                        setShowPasswords((previous) => ({
                                            ...previous,
                                            new: !previous.new
                                        }))
                                    }
                                    aria-label={
                                        showPasswords.new
                                            ? "Hide new password"
                                            : "Show new password"
                                    }
                                >
                                    {showPasswords.new ? (
                                        <EyeOff size={19} />
                                    ) : (
                                        <Eye size={19} />
                                    )}
                                </button>
                            </div>
                        </div>

                        <div className="user-profile-field">
                            <label htmlFor="confirm-password">
                                Confirm New Password
                            </label>
                            <div className="password-input-container">
                                <input
                                    id="confirm-password"
                                    type={showPasswords.confirm ? "text" : "password"}
                                    autoComplete="new-password"
                                    value={passwordData.confirmPassword}
                                    onChange={(event) =>
                                        setPasswordData((previous) => ({
                                            ...previous,
                                            confirmPassword: event.target.value
                                        }))
                                    }
                                    placeholder="Confirm new password"
                                    minLength={12}
                                    required
                                />
                                <button
                                    type="button"
                                    className="password-toggle-button"
                                    onClick={() =>
                                        setShowPasswords((previous) => ({
                                            ...previous,
                                            confirm: !previous.confirm
                                        }))
                                    }
                                    aria-label={
                                        showPasswords.confirm
                                            ? "Hide confirm password"
                                            : "Show confirm password"
                                    }
                                >
                                    {showPasswords.confirm ? (
                                        <EyeOff size={19} />
                                    ) : (
                                        <Eye size={19} />
                                    )}
                                </button>
                            </div>
                        </div>

                        <div className="user-profile-password-requirements">
                            <strong>Password requirements</strong>
                            <ul>
                                <li>At least 12 characters</li>
                                <li>One uppercase letter (A–Z)</li>
                                <li>One lowercase letter (a–z)</li>
                                <li>At least one number (0–9)</li>
                                <li>At least one special character</li>
                                <li>No spaces</li>
                            </ul>
                        </div>

                        <div className="user-profile-actions">
                            <button
                                type="submit"
                                className="user-profile-save-button"
                                disabled={passwordSaving}
                            >
                                {passwordSaving
                                    ? "Updating Password..."
                                    : "Update Password"}
                            </button>
                        </div>
                    </form>
                </section>

                {/* Account Information */}
                <section className="user-profile-card" style={{ marginTop: "20px" }}>
                    <h2 className="user-profile-section-title">
                        Account Information
                    </h2>

                    <div className="user-profile-details-grid">
                        {accountDetails.map((item) => (
                            <div className="user-profile-detail" key={item.label}>
                                <span>{item.label}</span>
                                <strong>{displayValue(item.value)}</strong>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </DashboardLayout>
    );
}

export default UserProfile;