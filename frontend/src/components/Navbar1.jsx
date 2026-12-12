import { useState } from "react";

function Navbar({ onMenuClick }) {
  const [notificationOpen, setNotificationOpen] = useState(false);

  return (
    <nav className="top-navbar">
      <div className="navbar-left">
        <button
          className="mobile-menu-btn d-xl-none"
          onClick={onMenuClick}
        >
          <i className="bi bi-list"></i>
        </button>

        <div>
          <div className="breadcrumb-text">
            Pages / Dashboard
          </div>

          <h6 className="page-heading">Dashboard</h6>
        </div>
      </div>

      <div className="navbar-right">
        <div className="search-box">
          <i className="bi bi-search"></i>
          <input
            type="text"
            placeholder="Search..."
          />
        </div>

        <div className="notification-wrapper">
          <button
            className="icon-button"
            onClick={() =>
              setNotificationOpen(!notificationOpen)
            }
          >
            <i className="bi bi-bell"></i>
            <span className="notification-dot"></span>
          </button>

          {notificationOpen && (
            <div className="notification-dropdown">
              <div className="dropdown-header">
                Notifications
              </div>

              <div className="notification-item">
                <i className="bi bi-person-plus"></i>
                <div>
                  <strong>New admission</strong>
                  <small>2 minutes ago</small>
                </div>
              </div>

              <div className="notification-item">
                <i className="bi bi-cash-stack"></i>
                <div>
                  <strong>Fee payment received</strong>
                  <small>10 minutes ago</small>
                </div>
              </div>

              <div className="notification-item">
                <i className="bi bi-calendar-event"></i>
                <div>
                  <strong>Exam scheduled</strong>
                  <small>1 hour ago</small>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="user-profile">
          <div className="avatar">
            GK
          </div>

          <div className="user-info">
            <strong>Gaurav Kumar</strong>
            <small>Administrator</small>
          </div>

          <i className="bi bi-chevron-down user-arrow"></i>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;