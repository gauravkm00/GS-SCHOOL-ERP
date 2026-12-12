import { NavLink } from "react-router-dom";

const menuSections = [
  {
    title: "MAIN",
    items: [
      {
        name: "Dashboard",
        path: "/dashboard",
        icon: "bi bi-speedometer2",
      },
    ],
  },
  {
    title: "SCHOOL SETUP",
    items: [
      {
        name: "School Profile",
        path: "/school/profile",
        icon: "bi bi-building",
      },
      {
        name: "Academic Sessions",
        path: "/school/sessions",
        icon: "bi bi-calendar3",
      },
      {
        name: "Departments",
        path: "/school/departments",
        icon: "bi bi-diagram-3",
      },
      {
        name: "Houses",
        path: "/school/houses",
        icon: "bi bi-house",
      },
    ],
  },
  {
    title: "STUDENTS",
    items: [
      {
        name: "All Students",
        path: "/students",
        icon: "bi bi-people",
      },
      {
        name: "Admission",
        path: "/students/admission",
        icon: "bi bi-person-plus",
      },
      {
        name: "Promotion",
        path: "/students/promotion",
        icon: "bi bi-arrow-up-circle",
      },
      {
        name: "Documents",
        path: "/students/documents",
        icon: "bi bi-file-earmark-text",
      },
      {
        name: "Alumni",
        path: "/students/alumni",
        icon: "bi bi-mortarboard",
      },
    ],
  },
  {
    title: "TEACHERS & STAFF",
    items: [
      {
        name: "Teachers",
        path: "/teachers",
        icon: "bi bi-person-workspace",
      },
      {
        name: "Staff",
        path: "/staff",
        icon: "bi bi-person-badge",
      },
      {
        name: "Leave",
        path: "/leave",
        icon: "bi bi-calendar-x",
      },
    ],
  },
  {
    title: "ACADEMICS",
    items: [
      {
        name: "Classes",
        path: "/academics/classes",
        icon: "bi bi-grid",
      },
      {
        name: "Sections",
        path: "/academics/sections",
        icon: "bi bi-layout-three-columns",
      },
      {
        name: "Subjects",
        path: "/academics/subjects",
        icon: "bi bi-book",
      },
      {
        name: "Class Subjects",
        path: "/academics/class-subjects",
        icon: "bi bi-journal-bookmark",
      },
      {
        name: "Timetable",
        path: "/academics/timetable",
        icon: "bi bi-clock",
      },
    ],
  },
  {
    title: "MANAGEMENT",
    items: [
      {
        name: "Attendance",
        path: "/attendance",
        icon: "bi bi-calendar-check",
      },
      {
        name: "Fees",
        path: "/fees",
        icon: "bi bi-cash-stack",
      },
      {
        name: "Examinations",
        path: "/examinations",
        icon: "bi bi-pencil-square",
      },
      {
        name: "Results",
        path: "/results",
        icon: "bi bi-award",
      },
      {
        name: "Notices",
        path: "/notices",
        icon: "bi bi-megaphone",
      },
      {
        name: "Reports",
        path: "/reports",
        icon: "bi bi-bar-chart",
      },
    ],
  },
  {
    title: "SYSTEM",
    items: [
      {
        name: "Users & Roles",
        path: "/users",
        icon: "bi bi-shield-lock",
      },
      {
        name: "Notifications",
        path: "/notifications",
        icon: "bi bi-bell",
      },
      {
        name: "Activity Logs",
        path: "/activity-logs",
        icon: "bi bi-clock-history",
      },
      {
        name: "Settings",
        path: "/settings",
        icon: "bi bi-gear",
      },
    ],
  },
];

function Sidebar({ mobileOpen, onClose }) {
  return (
    <>
      {mobileOpen && (
        <div
          className="sidebar-backdrop d-xl-none"
          onClick={onClose}
        />
      )}

      <aside
        className={`sidebar ${
          mobileOpen ? "sidebar-mobile-open" : ""
        }`}
      >
        <div className="sidebar-header">
          <NavLink to="/dashboard" className="brand">
            <div className="brand-icon">
              <i className="bi bi-mortarboard-fill"></i>
            </div>

            <div>
              <div className="brand-title">GS SCHOOL</div>
              <div className="brand-subtitle">ERP</div>
            </div>
          </NavLink>

          <button
            className="mobile-close d-xl-none"
            onClick={onClose}
          >
            <i className="bi bi-x-lg"></i>
          </button>
        </div>

        <div className="sidebar-menu">
          {menuSections.map((section) => (
            <div className="menu-section" key={section.title}>
              <div className="menu-title">{section.title}</div>

              {section.items.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `sidebar-link ${isActive ? "active" : ""}`
                  }
                >
                  <div className="sidebar-icon">
                    <i className={item.icon}></i>
                  </div>

                  <span>{item.name}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </div>

        <div className="sidebar-footer">
          <div className="support-card">
            <div className="support-icon">
              <i className="bi bi-headset"></i>
            </div>

            <div>
              <strong>Need Help?</strong>
              <small>Contact Support</small>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;