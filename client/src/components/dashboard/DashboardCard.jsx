
import { ArrowUpRight } from "lucide-react";

function DashboardCard({
    icon: Icon,
    title,
    description,
    value,
    linkText,
    onClick
}) {
    return (
        <div className="dashboard-module-card">

            <div className="module-card-icon">
                {Icon && <Icon size={23} />}
            </div>

            <div className="module-card-content">
                <h3>{title}</h3>

                {value !== undefined && (
                    <strong className="module-card-value">
                        {value}
                    </strong>
                )}

                <p>{description}</p>
            </div>

            {linkText && (
                <button
                    type="button"
                    className="module-card-link"
                    onClick={onClick}
                    disabled={!onClick}
                >
                    {linkText}
                    <ArrowUpRight size={16} />
                </button>
            )}

        </div>
    );
}

export default DashboardCard;
