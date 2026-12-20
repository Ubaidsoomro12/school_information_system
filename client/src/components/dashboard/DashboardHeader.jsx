
import {
    Bell,
    Search,
    ChevronDown,
    UserRound,
    LogOut,
    UserCircle,
    Mail
} from "lucide-react";

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";

function DashboardHeader({ config }) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [logoutError, setLogoutError] = useState("");
    const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

    // Open or close profile dropdown
    const handleProfileDropdown = () => {
        setProfileDropdownOpen((previous) => !previous);
    };

    // Navigate to the authenticated user's profile
    const handleViewProfile = () => {
        setProfileDropdownOpen(false);
        navigate("/profile");
    };

    // Logout the current account through the backend
    const handleLogout = async () => {
        setLogoutError("");
        setProfileDropdownOpen(false);

        try {
            await logout();
            navigate("/login", { replace: true });
        } catch (error) {
            setLogoutError(
                error.response?.data?.message ||
                "Unable to log out. Please try again."
            );
        }
    };

    return (
        <header className="dashboard-header">

            {/* Left Section */}
            <div className="header-left">
                <div className="header-page-info">
                    <span className="header-portal-label">
                        {config.portalName}
                    </span>

                    <h2>{config.roleName} Workspace</h2>
                </div>
            </div>

            {/* Right Section */}
            <div className="header-right">

                {/* Search */}
                <button
                    type="button"
                    className="header-icon-button"
                    aria-label="Search"
                    title="Search"
                >
                    <Search size={19} />
                </button>

                {/* Notifications */}
                <button
                    type="button"
                    className="header-icon-button notification-button"
                    aria-label="Notifications"
                    title="Notifications"
                >
                    <Bell size={19} />
                    <span className="notification-dot"></span>
                </button>

                {/* Authenticated User Profile Dropdown */}
                <div className="header-profile-container">

                    <button
                        type="button"
                        className="header-profile"
                        onClick={handleProfileDropdown}
                        aria-expanded={profileDropdownOpen}
                        aria-haspopup="true"
                        aria-label="Open user profile menu"
                    >
                        <div className="profile-avatar">
                            <UserRound size={20} />
                        </div>

                        <div className="profile-information">
                            <strong>{user?.name || "User"}</strong>

                            <span>
                                {user?.role?.name || config.roleName}
                            </span>
                        </div>

                        <ChevronDown
                            size={16}
                            className="profile-chevron"
                        />
                    </button>

                    {/* Dropdown Menu */}
                    {profileDropdownOpen && (
                        <div className="profile-dropdown">

                            <div className="profile-dropdown-header">

                                <strong>
                                    {user?.name || "User"}
                                </strong>

                                <span>
                                    {user?.role?.name || config.roleName}
                                </span>

                                <small>
                                    <Mail size={13} />
                                    {user?.email || "No email available"}
                                </small>

                            </div>

                            <div className="profile-dropdown-divider"></div>

                            <button
                                type="button"
                                className="profile-dropdown-item"
                                onClick={handleViewProfile}
                            >
                                <UserCircle size={17} />
                                <span>View Profile</span>
                            </button>

                        </div>
                    )}

                </div>

                {/* Logout */}
                <button
                    type="button"
                    className="header-icon-button header-logout-button"
                    onClick={handleLogout}
                    aria-label="Logout"
                    title="Logout"
                >
                    <LogOut size={19} />
                </button>

                {/* Logout Error */}
                {logoutError && (
                    <span className="logout-error" role="alert">
                        {logoutError}
                    </span>
                )}

            </div>

        </header>
    );
}

export default DashboardHeader;
