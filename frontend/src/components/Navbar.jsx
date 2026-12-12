import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";


function Navbar() {
  const navigate = useNavigate();

  const {
    user,
    logout,
    loading,
  } = useAuth();

  const [profileOpen, setProfileOpen] =
    useState(false);

  const [notificationOpen, setNotificationOpen] =
    useState(false);

  const [showLogoutModal, setShowLogoutModal] =
    useState(false);


  /* =====================================================
     DYNAMIC USER INFORMATION
  ====================================================== */

  const fullName =
    [
      user?.first_name,
      user?.last_name,
    ]
      .filter(Boolean)
      .join(" ")
      .trim() ||
    user?.username ||
    "Administrator";


  const initials = fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((name) =>
      name.charAt(0).toUpperCase()
    )
    .join("");


  const userRole = user?.is_superuser
    ? "Super Administrator"
    : user?.is_staff
    ? "Administrator"
    : "User";


  /* =====================================================
     LOGOUT
  ====================================================== */

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error(
        "Logout failed:",
        error
      );
    } finally {
      setShowLogoutModal(false);
      setProfileOpen(false);
      setNotificationOpen(false);

      navigate(
        "/login",
        {
          replace: true,
        }
      );
    }
  };


  /* =====================================================
     OPEN LOGOUT MODAL
  ====================================================== */

  const openLogoutModal = () => {
    setProfileOpen(false);
    setNotificationOpen(false);
    setShowLogoutModal(true);
  };


  /* =====================================================
     MOBILE SIDEBAR TOGGLE
  ====================================================== */

  const toggleSidebar = () => {
    const sidebar =
      document.getElementById(
        "sidenav-main"
      );

    if (sidebar) {
      sidebar.classList.toggle("show");
    }
  };


  return (
    <>
      <nav
        className="navbar navbar-main navbar-expand-lg px-0 mx-4 shadow-none border-radius-xl"
        id="navbarBlur"
      >

        <div className="container-fluid py-1 px-3">


          {/* =====================================================
              LEFT SIDE
              Mobile Toggle + Breadcrumb
          ===================================================== */}

          <div className="gs-navbar-left d-flex align-items-center">


            {/* Mobile Menu Toggle */}

            <button
              type="button"
              className="gs-mobile-menu-btn d-xl-none"
              id="iconNavbarSidenav"
              onClick={toggleSidebar}
              aria-label="Open navigation menu"
            >
              <span></span>
              <span></span>
              <span></span>
            </button>


            {/* Breadcrumb */}

            <nav aria-label="breadcrumb">

              <ol className="breadcrumb bg-transparent mb-0 pb-0 pt-1 px-0">

                <li className="breadcrumb-item text-sm">

                  <Link
                    to="/dashboard"
                    className="opacity-5 text-dark"
                  >
                    GS School ERP
                  </Link>

                </li>


                <li
                  className="breadcrumb-item text-sm text-dark active"
                  aria-current="page"
                >
                  Dashboard
                </li>

              </ol>


              <h6 className="font-weight-bolder mb-0">
                Dashboard
              </h6>

            </nav>

          </div>


          {/* =====================================================
              RIGHT SIDE
          ===================================================== */}

          <div
            className="collapse navbar-collapse mt-sm-0 mt-2 me-md-0 me-sm-4"
            id="navbar"
          >


            {/* Search */}

            <div className="ms-md-auto pe-md-3 d-flex align-items-center">

              <div className="input-group">

                <span className="input-group-text text-body">
                  <i className="fas fa-search"></i>
                </span>


                <input
                  type="text"
                  className="form-control"
                  placeholder="Search..."
                />

              </div>

            </div>


            <ul className="navbar-nav justify-content-end align-items-center">


              {/* =====================================================
                  USER PROFILE
              ===================================================== */}

              <li className="nav-item dropdown d-flex align-items-center gs-profile-wrapper">

                <button
                  type="button"
                  className="gs-profile-button"
                  onClick={() => {
                    setProfileOpen(
                      !profileOpen
                    );

                    setNotificationOpen(false);
                  }}
                  aria-expanded={
                    profileOpen
                  }
                >


                  {/* Dynamic Avatar */}

                  <span className="gs-profile-avatar">
                    {initials || "U"}
                  </span>


                  {/* Dynamic Name + Role */}

                  <span className="gs-profile-info d-none d-sm-flex">

                    <strong>
                      {fullName}
                    </strong>

                    <small>
                      {userRole}
                    </small>

                  </span>


                  <i
                    className={`fas fa-chevron-down gs-profile-arrow ${
                      profileOpen
                        ? "rotate"
                        : ""
                    }`}
                  ></i>

                </button>


                {/* =================================================
                    PROFILE DROPDOWN
                ================================================== */}

                {profileOpen && (
                  <div className="gs-profile-dropdown">


                    {/* Profile Header */}

                    <div className="gs-profile-header">

                      <div className="gs-profile-large-avatar">
                        {initials || "U"}
                      </div>


                      <div>

                        <h6>
                          {fullName}
                        </h6>

                        <span>

                          <i className="fas fa-circle"></i>

                          {userRole}

                        </span>

                      </div>

                    </div>


                    <div className="gs-profile-divider"></div>


                    {/* My Profile */}

                    <Link
                      to="/school/profile"
                      className="gs-profile-menu-item"
                      onClick={() =>
                        setProfileOpen(false)
                      }
                    >

                      <span className="gs-profile-menu-icon primary">
                        <i className="fas fa-user"></i>
                      </span>


                      <span>

                        <strong>
                          My Profile
                        </strong>

                        <small>
                          View school profile
                        </small>

                      </span>


                      <i className="fas fa-chevron-right ms-auto"></i>

                    </Link>


                    {/* Settings */}

                    <Link
                      to="/settings"
                      className="gs-profile-menu-item"
                      onClick={() =>
                        setProfileOpen(false)
                      }
                    >

                      <span className="gs-profile-menu-icon settings">
                        <i className="fas fa-cog"></i>
                      </span>


                      <span>

                        <strong>
                          Settings
                        </strong>

                        <small>
                          Account settings
                        </small>

                      </span>


                      <i className="fas fa-chevron-right ms-auto"></i>

                    </Link>


                    <div className="gs-profile-divider"></div>


                    {/* Logout */}

                    <button
                      type="button"
                      className="gs-profile-logout"
                      onClick={
                        openLogoutModal
                      }
                    >

                      <span className="gs-profile-menu-icon danger">

                        <i className="fas fa-sign-out-alt"></i>

                      </span>


                      <span>

                        <strong>
                          Logout
                        </strong>

                        <small>
                          Sign out from account
                        </small>

                      </span>


                      <i className="fas fa-chevron-right ms-auto"></i>

                    </button>

                  </div>
                )}

              </li>


              {/* =====================================================
                  SETTINGS
              ===================================================== */}

              <li className="nav-item px-3 d-flex align-items-center">

                <Link
                  to="/settings"
                  className="nav-link text-body p-0"
                >

                  <i className="fa fa-cog cursor-pointer"></i>

                </Link>

              </li>


              {/* =====================================================
                  NOTIFICATIONS
              ===================================================== */}

              <li className="nav-item dropdown pe-2 d-flex align-items-center gs-notification-wrapper">

                <button
                  type="button"
                  className="nav-link text-body p-0 border-0 bg-transparent gs-notification-button"
                  onClick={() => {
                    setNotificationOpen(
                      !notificationOpen
                    );

                    setProfileOpen(false);
                  }}
                >

                  <i className="fa fa-bell cursor-pointer"></i>


                  <span className="gs-notification-badge">
                    3
                  </span>

                </button>


                {notificationOpen && (
                  <div className="gs-notification-dropdown">


                    {/* Notification Header */}

                    <div className="gs-notification-header">

                      <div>

                        <h6>
                          Notifications
                        </h6>

                        <span>
                          You have 3 new notifications
                        </span>

                      </div>


                      <Link
                        to="/notifications"
                        onClick={() =>
                          setNotificationOpen(
                            false
                          )
                        }
                      >
                        View all
                      </Link>

                    </div>


                    {/* Notification 1 */}

                    <Link
                      to="/notifications"
                      className="gs-notification-item"
                      onClick={() =>
                        setNotificationOpen(
                          false
                        )
                      }
                    >

                      <div className="gs-notification-icon primary">

                        <i className="ni ni-single-02"></i>

                      </div>


                      <div>

                        <strong>
                          New admission
                        </strong>

                        <p>
                          A new student has been admitted.
                        </p>

                        <small>

                          <i className="fa fa-clock me-1"></i>

                          10 minutes ago

                        </small>

                      </div>

                    </Link>


                    {/* Notification 2 */}

                    <Link
                      to="/notifications"
                      className="gs-notification-item"
                      onClick={() =>
                        setNotificationOpen(
                          false
                        )
                      }
                    >

                      <div className="gs-notification-icon success">

                        <i className="ni ni-money-coins"></i>

                      </div>


                      <div>

                        <strong>
                          Fee payment received
                        </strong>

                        <p>
                          Student fee payment was received.
                        </p>

                        <small>

                          <i className="fa fa-clock me-1"></i>

                          1 hour ago

                        </small>

                      </div>

                    </Link>


                    {/* Notification 3 */}

                    <Link
                      to="/notifications"
                      className="gs-notification-item"
                      onClick={() =>
                        setNotificationOpen(
                          false
                        )
                      }
                    >

                      <div className="gs-notification-icon warning">

                        <i className="ni ni-calendar-grid-58"></i>

                      </div>


                      <div>

                        <strong>
                          Upcoming examination
                        </strong>

                        <p>
                          Mathematics exam is scheduled.
                        </p>

                        <small>

                          <i className="fa fa-clock me-1"></i>

                          2 hours ago

                        </small>

                      </div>

                    </Link>

                  </div>
                )}

              </li>

            </ul>

          </div>

        </div>

      </nav>


      {/* =========================================================
          LOGOUT CONFIRMATION MODAL
      ========================================================= */}

      {showLogoutModal && (

        <div
          className="gs-logout-overlay"
          onClick={() => {
            if (!loading) {
              setShowLogoutModal(false);
            }
          }}
        >

          <div
            className="gs-logout-modal"
            onClick={(e) =>
              e.stopPropagation()
            }
          >


            {/* Close */}

            <button
              type="button"
              className="gs-logout-close"
              onClick={() =>
                setShowLogoutModal(false)
              }
              disabled={loading}
            >

              <i className="fas fa-times"></i>

            </button>


            {/* Icon */}

            <div className="gs-logout-modal-icon">

              <i className="fas fa-sign-out-alt"></i>

            </div>


            <h5>
              Logout Confirmation
            </h5>


            <p>

              Are you sure you want to logout from

              <strong>
                {" "}GS School ERP
              </strong>
              ?

            </p>


            <div className="gs-logout-actions">


              {/* Cancel */}

              <button
                type="button"
                className="gs-logout-cancel"
                onClick={() =>
                  setShowLogoutModal(false)
                }
                disabled={loading}
              >
                Cancel
              </button>


              {/* Confirm Logout */}

              <button
                type="button"
                className="gs-logout-confirm"
                onClick={handleLogout}
                disabled={loading}
              >

                {loading ? (
                  <>
                    <span
                      className="spinner-border spinner-border-sm me-2"
                      role="status"
                      aria-hidden="true"
                    ></span>

                    Logging out...
                  </>
                ) : (
                  <>
                    <i className="fas fa-sign-out-alt me-1"></i>

                    Yes, Logout
                  </>
                )}

              </button>

            </div>

          </div>

        </div>

      )}

    </>
  );
}


export default Navbar;

