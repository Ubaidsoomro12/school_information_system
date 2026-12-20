
import {
    Bell,
    Search,
    ChevronDown,
    UserRound,
    LogOut
} from "lucide-react";

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";

function DashboardHeader({ config }) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [logoutError, setLogoutError] = useState("");

    // Logout the current account through the backend
    const handleLogout = async () => {
        setLogoutError("");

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

                {/* Authenticated User Profile */}
                <div className="header-profile">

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
