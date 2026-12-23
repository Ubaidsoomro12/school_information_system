import { NavLink } from "react-router-dom";
import { GraduationCap } from "lucide-react";

function DashboardSidebar({ config }) {
  return (
    <aside className="dashboard-sidebar">
      {/* Sidebar Brand */}
      <div className="sidebar-brand">
        <div className="sidebar-brand-icon">
          <img
            src="/uploads/logos/main_logo_white.png"
            alt="School Logo"
            style={{
              width: "85px",
              height: "85px",
              objectFit: "contain",
              display: "block",
            }}
          />
        </div>

        <div className="sidebar-brand-text">
          <h2>Modern School</h2>
          <span>Information System</span>
        </div>
      </div>

      {/* Portal Name */}
      {/* <div className="sidebar-portal">
                <span>YOUR PORTAL</span>
                <h3>{config.portalName}</h3>
            </div> */}

      {/* Navigation */}
      <nav className="sidebar-navigation">
        <span className="sidebar-section-title">MAIN MENU</span>

        {config.navigation.map((item, index) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={index}
              to={item.path}
              end
              className={({ isActive }) =>
                isActive ? "sidebar-nav-link active" : "sidebar-nav-link"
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
        <span>
          {" "}
          © All Rights Reserved By. <br /> <br /> " METAWAVE INNOVATIONS LTD
          "{" "}
        </span>
      </div>
    </aside>
  );
}

export default DashboardSidebar;
