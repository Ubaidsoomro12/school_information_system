
import { NavLink } from "react-router-dom";
import {
    GraduationCap,
    ChevronLeft,
    ChevronRight
} from "lucide-react";

function DashboardSidebar({ config }) {
    return (
        <aside className="dashboard-sidebar">

            {/* Sidebar Brand */}
            <div className="sidebar-brand">
                <div className="sidebar-brand-icon">
                    <GraduationCap size={25} />
                </div>

                <div className="sidebar-brand-text">
                    <h2>Modern School</h2>
                    <span>Information System</span>
                </div>
            </div>

            {/* Portal Name */}
            <div className="sidebar-portal">
                <span>YOUR PORTAL</span>
                <h3>{config.portalName}</h3>
            </div>

            {/* Navigation */}
            <nav className="sidebar-navigation">

                <span className="sidebar-section-title">
                    MAIN MENU
                </span>

                {config.navigation.map((item, index) => {
                    const Icon = item.icon;

                    return (
                        <NavLink
                            key={index}
                            to={item.path}
                            end
                            className={({ isActive }) =>
                                isActive
                                    ? "sidebar-nav-link active"
                                    : "sidebar-nav-link"
                            }
                        >
                            <Icon size={19} />

                            <span>{item.title}</span>
                        </NavLink>
                    );
                })}

            </nav>

            {/* Sidebar Footer */}
            <div className="sidebar-footer">
                <div className="sidebar-footer-icon">
                    <GraduationCap size={18} />
                </div>

                <div>
                    <strong>Modern School</strong>
                    <span>Management System</span>
                </div>
            </div>

        </aside>
    );
}

export default DashboardSidebar;
