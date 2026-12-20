
import {
    Users,
    BookOpen,
    ClipboardCheck,
    CalendarDays,
    BarChart3,
    FileText,
    Settings,
    Bell
} from "lucide-react";

import DashboardLayout from "./DashboardLayout";
import DashboardStats from "./DashboardStats";
import DashboardCard from "./DashboardCard";

import dashboardConfigs from "../../config/dashboardConfig";

const defaultStats = [
    {
        title: "Total Records",
        value: "0",
        description: "Available records",
        icon: Users
    },
    {
        title: "Pending Tasks",
        value: "0",
        description: "Tasks requiring attention",
        icon: ClipboardCheck
    },
    {
        title: "Activities",
        value: "0",
        description: "Recorded activities",
        icon: CalendarDays
    },
    {
        title: "Reports",
        value: "0",
        description: "Available reports",
        icon: BarChart3
    }
];

const defaultModules = [
    {
        title: "Management",
        description: "Manage your assigned records and information.",
        icon: Users
    },
    {
        title: "Academic Records",
        description: "Access relevant academic information.",
        icon: BookOpen
    },
    {
        title: "Tasks & Activities",
        description: "View and manage your activities.",
        icon: ClipboardCheck
    },
    {
        title: "Reports",
        description: "Review available reports and summaries.",
        icon: FileText
    },
    {
        title: "Notifications",
        description: "Stay updated with important information.",
        icon: Bell
    },
    {
        title: "Settings",
        description: "Manage your portal preferences.",
        icon: Settings
    }
];

function RoleDashboard({ roleId }) {

    const config = dashboardConfigs[roleId];

    if (!config) {
        return <p>Dashboard configuration not found.</p>;
    }

    return (
        <DashboardLayout config={config}>

            {/* Dashboard Statistics */}
            <DashboardStats stats={defaultStats} />

            {/* Role Management Modules */}
            <section className="dashboard-section">

                <div className="dashboard-section-header">
                    <h2>{config.roleName} Management</h2>
                </div>

                <div className="dashboard-section-grid">

                    {defaultModules.map((module, index) => (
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

export default RoleDashboard;
