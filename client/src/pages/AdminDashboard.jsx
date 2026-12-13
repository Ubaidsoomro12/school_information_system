
import {
    Users,
    GraduationCap,
    ClipboardCheck,
    Wallet,
    LogOut
} from "lucide-react";
import { useNavigate } from "react-router-dom";

function AdminDashboard() {
    const navigate = useNavigate();

    const handleLogout = () => {
        navigate("/login", { replace: true });
    };

    return (
        <div style={{ minHeight: "100vh", background: "#f4f7fb" }}>

            <header style={{
                background: "#1e40af",
                color: "#fff",
                padding: "20px 35px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
            }}>
                <div>
                    <h2 style={{ margin: 0 }}>Modern School</h2>
                    <small>School Admin Portal</small>
                </div>

                <button onClick={handleLogout} style={buttonStyle}>
                    <LogOut size={17} /> Logout
                </button>
            </header>

            <main style={{ padding: "35px" }}>
                <h1>Admin Dashboard</h1>
                <p>Welcome to the school administration portal.</p>

                <div style={gridStyle}>
                    <DashboardCard
                        icon={<Users />}
                        title="Students"
                        description="Manage student records and information."
                    />

                    <DashboardCard
                        icon={<GraduationCap />}
                        title="Teachers"
                        description="Manage teachers and staff information."
                    />

                    <DashboardCard
                        icon={<ClipboardCheck />}
                        title="Attendance"
                        description="Monitor daily school attendance."
                    />

                    <DashboardCard
                        icon={<Wallet />}
                        title="Fees & Finance"
                        description="Manage school fees and financial records."
                    />
                </div>
            </main>
        </div>
    );
}

function DashboardCard({ icon, title, description }) {
    return (
        <div style={cardStyle}>
            {icon}
            <h3>{title}</h3>
            <p>{description}</p>
        </div>
    );
}

const gridStyle = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "20px",
    marginTop: "30px"
};

const cardStyle = {
    background: "#fff",
    padding: "25px",
    borderRadius: "12px",
    boxShadow: "0 3px 15px rgba(0,0,0,0.05)"
};

const buttonStyle = {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "10px 16px",
    background: "#fff",
    color: "#1e40af",
    border: "none",
    borderRadius: "7px",
    cursor: "pointer"
};

export default AdminDashboard;
