
import DashboardSidebar from "./DashboardSidebar";
import DashboardHeader from "./DashboardHeader";

import "../../assets/css/dashboard/dashboard-layout.css";
import "../../assets/css/dashboard/dashboard-responsive.css";

function DashboardLayout({
    config,
    children
}) {
    return (
        <div className="dashboard-layout">

            {/* Sidebar */}
            <DashboardSidebar config={config} />

            {/* Main Dashboard Area */}
            <div className="dashboard-main">

                {/* Header */}
                <DashboardHeader config={config} />

                {/* Dashboard Content */}
                <main className="dashboard-content">
                    <div className="dashboard-welcome">
                        <h1>{config.title}</h1>
                        {/* <p>{config.subtitle}</p> */}
                    </div>

                    {children}
                </main>

            </div>

        </div>
    );
}

export default DashboardLayout;
