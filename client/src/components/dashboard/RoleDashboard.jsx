
import { useNavigate } from "react-router-dom";

import {
    Users,
    BookOpen,
    ClipboardCheck,
    CalendarDays,
    FileText,
    BarChart3,
    Settings,
    Bell
} from "lucide-react";

import DashboardLayout from "./DashboardLayout";
import DashboardStats from "./DashboardStats";
import DashboardCard from "./DashboardCard";

import { useAuth } from "../../context/AuthContext";
import dashboardConfigs from "../../config/dashboardConfig";

const defaultStats = [
    {
        title: "Total Records",
        value: "0",
        description: "Records available",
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
        description: "Activities recorded",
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
    const navigate = useNavigate();
    const { user } = useAuth();

    const dashboardConfig = dashboardConfigs[roleId];

    if (!dashboardConfig) {
        return <p>Dashboard configuration not found.</p>;
    }

    return (
        <DashboardLayout config={dashboardConfig}>

            <section className="dashboard-section">
                <h2>
                    Welcome, {user?.name || dashboardConfig.roleName}
                </h2>

                <p>{dashboardConfig.welcomeMessage}</p>
            </section>

            <section className="dashboard-section">
                <DashboardStats stats={defaultStats} />
            </section>

            <section className="dashboard-section">

                <div className="dashboard-section-heading">
                    <div>
                        <h2>Portal Modules</h2>
                        <p>Access the tools available in your portal.</p>
                    </div>
                </div>

                <div className="dashboard-modules-grid">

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
