
import {
    Users,
    GraduationCap,
    BookOpen,
    ShieldCheck,
    UserCog,
    Settings,
    BarChart3
} from "lucide-react";

import DashboardLayout from "../components/dashboard/DashboardLayout";
import DashboardStats from "../components/dashboard/DashboardStats";
import DashboardCard from "../components/dashboard/DashboardCard";

import { dashboardConfig } from "../config/dashboardConfig";

function SuperAdminDashboard() {

    // Super Admin dashboard configuration
    const config = dashboardConfig[1];

    // Temporary dashboard statistics
    // Real database values will be connected later.
    const stats = [
        {
            title: "Total Users",
            value: "1,250",
            change: "+12%",
            changeType: "positive",
            description: "Registered system users",
            icon: Users
        },
        {
            title: "Total Students",
            value: "980",
            change: "+8%",
            changeType: "positive",
            description: "Registered students",
            icon: GraduationCap
        },
        {
            title: "Total Teachers",
            value: "85",
            change: "+5%",
            changeType: "positive",
            description: "Registered teachers",
            icon: UserCog
        },
        {
            title: "Active Modules",
            value: "17",
            description: "Available system modules",
            icon: BookOpen
        }
    ];

    // Super Admin management modules
    const modules = [
        {
            title: "User Management",
            description: "Create, update and manage system users and their access.",
            icon: Users
        },
        {
            title: "Role Management",
            description: "Manage user roles and role-based permissions.",
            icon: ShieldCheck
        },
        {
            title: "School Management",
            description: "Manage school information and administrative settings.",
            icon: GraduationCap
        },
        {
            title: "Module Management",
            description: "Manage and monitor available school system modules.",
            icon: BookOpen
        },
        {
            title: "Reports & Analytics",
            description: "Review system statistics and operational reports.",
            icon: BarChart3
        },
        {
            title: "System Settings",
            description: "Configure general system preferences and settings.",
            icon: Settings
        }
    ];

    return (
        <DashboardLayout config={config}>

            {/* Dashboard Statistics */}
            <DashboardStats stats={stats} />

            {/* Management Modules */}
            <section className="dashboard-section">

                <div className="dashboard-section-header">
                    <h2>System Management</h2>
                </div>

                <div className="dashboard-section-grid">

                    {modules.map((module, index) => (
                        <DashboardCard
                            key={index}
                            icon={module.icon}
                            title={module.title}
                            description={module.description}
                        />
                    ))}

                </div>

            </section>

        </DashboardLayout>
    );
}

export default SuperAdminDashboard;
    