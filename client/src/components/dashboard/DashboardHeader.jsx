
import {
    Bell,
    Search,
    ChevronDown,
    UserRound
} from "lucide-react";

function DashboardHeader({ config }) {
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

                {/* User Profile */}
                <div className="header-profile">

                    <div className="profile-avatar">
                        <UserRound size={20} />
                    </div>

                    <div className="profile-information">
                        <strong>{config.roleName}</strong>
                        <span>System User</span>
                    </div>

                    <ChevronDown size={16} className="profile-chevron" />

                </div>

            </div>

        </header>
    );
}

export default DashboardHeader;
