import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { UserRound, Eye, EyeOff } from "lucide-react";

import { useAuth } from "../../context/useAuth";
import api from "../../services/api";
import DashboardLayout from "./DashboardLayout";
import dashboardConfig from "../../config/dashboardConfig.js";

function formatDate(value) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleString();
}

function displayValue(value) {
  if (value === null || value === undefined || value === "") {
    return "Not available";
  }

  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }

  return String(value);
}

function UserProfile() {
  const { user, refreshUser, setUser } = useAuth();
  const navigate = useNavigate();

  // Personal information
  const [formData, setFormData] = useState({
    name: "",
    email: "",
  });

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  // Password information
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
const [showPasswords, setShowPasswords] = useState({
  current: false,
  new: false,
  confirm: false,
});

  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordMessageType, setPasswordMessageType] = useState("");

  // Synchronize profile form with authenticated user
  useEffect(() => {
    setFormData({
      name: user?.name || "",
      email: user?.email || "",
    });
  }, [user]);

  const roleId = user?.role?.roleId;
  const config = dashboardConfig[roleId];

  // Personal information input handler
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Update only the currently authenticated user's profile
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
        email: formData.email.trim().toLowerCase(),
      });

      const updatedUser = await refreshUser();

      if (updatedUser) {
        setFormData({
          name: updatedUser.name || "",
          email: updatedUser.email || "",
        });
      }

      setMessage("Your profile has been updated successfully.");
      setMessageType("success");
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Unable to update your profile. Please try again.",
      );
      setMessageType("error");
    } finally {
      setSaving(false);
    }
  };

  // Change password for the currently authenticated user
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
        "Use at least 12 characters with uppercase, lowercase, number and special character. Spaces are not allowed.",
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
        "Your new password must be different from your current password.",
      );
      setPasswordMessageType("error");
      return;
    }

    try {
      setPasswordSaving(true);

      const response = await api.put("/auth/change-password", {
        currentPassword,
        newPassword,
        confirmPassword,
      });

      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      const [showPasswords, setShowPasswords] = useState({
        current: false,
        new: false,
        confirm: false,
      });

      setPasswordMessage(
        response.data.message ||
          "Password changed successfully. Please log in again.",
      );
      setPasswordMessageType("success");

      // Backend invalidates existing sessions.
      setUser(null);

      // Require login with the new password.
      navigate("/login", { replace: true });
    } catch (error) {
      setPasswordMessage(
        error.response?.data?.message ||
          "Unable to change your password. Please try again.",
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

  // Read-only account information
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
        ? user.branchIds.map((id) => String(id)).join(", ") || "None assigned"
        : "Not available",
    },
    { label: "Last Login", value: formatDate(user?.lastLoginAt) },
    {
      label: "Password Last Changed",
      value: formatDate(user?.passwordChangedAt),
    },
    { label: "Account Created", value: formatDate(user?.createdAt) },
    { label: "Last Updated", value: formatDate(user?.updatedAt) },
  ];

  return (
    <DashboardLayout config={config}>
      <div className="user-profile-page">
        {/* Page Heading */}
        <div className="user-profile-heading">
          <h1>My Profile</h1>
          <p>View your account information and manage your personal details.</p>
        </div>

        <div className="user-profile-grid">
          {/* Profile Summary */}
          <section className="user-profile-card user-profile-summary">
            <div className="user-profile-avatar">
              <UserRound size={34} />
            </div>

            <div>
              <h2>{user?.name || "User"}</h2>
              <p>{user?.role?.name || "Account User"}</p>
            </div>
          </section>

          {/* Personal Information */}
          <section className="user-profile-card">
            <h2 className="user-profile-section-title">Personal Information</h2>

            {message && (
              <div
                className={`user-profile-message ${messageType}`}
                role="alert"
              >
                {message}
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

        {/* Change Password - Separate Form */}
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
              {passwordMessage}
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
          currentPassword: event.target.value,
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
          current: !previous.current,
        }))
      }
      aria-label={showPasswords.current ? "Hide current password" : "Show current password"}
    >
      {showPasswords.current ? <EyeOff size={19} /> : <Eye size={19} />}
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
          newPassword: event.target.value,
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
          new: !previous.new,
        }))
      }
      aria-label={showPasswords.new ? "Hide new password" : "Show new password"}
    >
      {showPasswords.new ? <EyeOff size={19} /> : <Eye size={19} />}
    </button>
  </div>
</div>

           <div className="user-profile-field">
  <label htmlFor="confirm-password">Confirm New Password</label>

  <div className="password-input-container">
    <input
      id="confirm-password"
      type={showPasswords.confirm ? "text" : "password"}
      autoComplete="new-password"
      value={passwordData.confirmPassword}
      onChange={(event) =>
        setPasswordData((previous) => ({
          ...previous,
          confirmPassword: event.target.value,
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
          confirm: !previous.confirm,
        }))
      }
      aria-label={showPasswords.confirm ? "Hide confirm password" : "Show confirm password"}
    >
      {showPasswords.confirm ? <EyeOff size={19} /> : <Eye size={19} />}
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
                {passwordSaving ? "Updating Password..." : "Update Password"}
              </button>
            </div>
          </form>
        </section>

        {/* Read-only Account Information */}
        <section className="user-profile-card" style={{ marginTop: "20px" }}>
          <h2 className="user-profile-section-title">Account Information</h2>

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
