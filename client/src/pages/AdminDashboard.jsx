
import {
    Users,
    GraduationCap,
    ClipboardCheck,
    Wallet
} from "lucide-react";

import DashboardLayout from "../components/dashboard/DashboardLayout";
import DashboardStats from "../components/dashboard/DashboardStats";
import DashboardCard from "../components/dashboard/DashboardCard";

import { dashboardConfig } from "../config/dashboardConfig";

function AdminDashboard() {

    const config = dashboardConfig[2];

    const stats = [
        {
            title: "Total Students",
            value: "0",
            description: "Registered students",
            icon: GraduationCap
        },
        {
            title: "Total Teachers",
            value: "0",
            description: "Registered teachers",
            icon: Users
        },
        {
            title: "Attendance",
            value: "0",
            description: "Attendance records",
            icon: ClipboardCheck
        },
        {
            title: "Fee Collection",
            value: "0",
            description: "Collected fees",
            icon: Wallet
        }
    ];

    const modules = [
        {
            title: "Student Management",
            description: "Manage student records and information.",
            icon: GraduationCap
        },
        {
            title: "Teacher Management",
            description: "Manage teachers and their information.",
            icon: Users
        },
        {
            title: "Attendance Management",
            description: "Monitor daily school attendance.",
            icon: ClipboardCheck
        },
        {
            title: "Fees & Finance",
            description: "Manage school fees and financial records.",
            icon: Wallet
        }
    ];

    return (
        <DashboardLayout config={config}>

            {/* Dashboard Statistics */}
            <DashboardStats stats={stats} />

            {/* Admin Management Modules */}
            <section className="dashboard-section">

                <div className="dashboard-section-header">
                    <h2>School Management</h2>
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

export default AdminDashboard;
