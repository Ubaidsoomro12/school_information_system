
function DashboardStats({ stats = [] }) {
    return (
        <div className="dashboard-stats-grid">

            {stats.map((stat, index) => {
                const Icon = stat.icon;

                return (
                    <div className="dashboard-stat-card" key={index}>

                        <div className="stat-card-top">
                            <div className="stat-icon">
                                <Icon size={22} />
                            </div>

                            {stat.change && (
                                <span className={`stat-change ${stat.changeType || "positive"}`}>
                                    {stat.change}
                                </span>
                            )}
                        </div>

                        <div className="stat-card-content">
                            <span>{stat.title}</span>
                            <h2>{stat.value}</h2>

                            {stat.description && (
                                <p>{stat.description}</p>
                            )}
                        </div>

                    </div>
                );
            })}

        </div>
    );
}

export default DashboardStats;
