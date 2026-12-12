import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

import logo from "../assets/img/logo-ct.png";
import curvedBackground from "../assets/img/curved-images/white-curved.jpeg";


/* =========================================================
   MENU ITEM
========================================================= */

function MenuItem({
  to,
  icon,
  label,
  end = false,
  badge = null,
}) {
  return (
    <li className="nav-item">
      <NavLink
        to={to}
        end={end}
        className={({ isActive }) =>
          `nav-link ${isActive ? "active" : ""}`
        }
      >
        <div className="icon icon-shape icon-sm shadow border-radius-md bg-white text-center me-2 d-flex align-items-center justify-content-center">
          <i
            className={`${icon} text-dark text-sm opacity-10`}
          ></i>
        </div>

        <span className="nav-link-text ms-1">
          {label}
        </span>

        {badge && (
          <span className="badge bg-gradient-danger ms-auto">
            {badge}
          </span>
        )}
      </NavLink>
    </li>
  );
}


/* =========================================================
   SIDEBAR
========================================================= */

function Sidebar() {
  const navigate = useNavigate();

  const {
    user,
    logout,
    loading,
  } = useAuth();

  const [showLogoutModal, setShowLogoutModal] =
    useState(false);


  /* =========================================================
     DYNAMIC USER
  ========================================================= */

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


  const userRole = user?.is_superuser
    ? "Super Administrator"
    : user?.is_staff
    ? "Administrator"
    : "User";


  /* =========================================================
     LOGOUT
  ========================================================= */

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

      navigate(
        "/login",
        {
          replace: true,
        }
      );
    }
  };


  return (
    <>
      <aside
        className="sidenav navbar navbar-vertical navbar-expand-xs border-0 border-radius-xl my-3 fixed-start ms-3"
        id="sidenav-main"
      >

        {/* =====================================================
            BRAND
        ====================================================== */}

        <div className="sidenav-header">

          <i
            className="fas fa-times p-3 cursor-pointer text-secondary opacity-5 position-absolute end-0 top-0 d-xl-none"
            id="iconSidenav"
          ></i>


          <NavLink
            className="navbar-brand m-0"
            to="/dashboard"
          >

            <img
              src={logo}
              className="navbar-brand-img h-100"
              alt="GS School ERP"
            />


            <span className="ms-1 font-weight-bold">
              GS School ERP
            </span>

          </NavLink>

        </div>


        <hr className="horizontal dark mt-0" />


        {/* =====================================================
            MENU
        ====================================================== */}

        <div
          className="collapse navbar-collapse w-auto max-height-vh-100 h-100"
          id="sidenav-collapse-main"
        >

          <ul className="navbar-nav">


            {/* =================================================
                DASHBOARD
            ================================================== */}

            <MenuItem
              to="/dashboard"
              end
              icon="ni ni-shop"
              label="Dashboard"
            />


            {/* =================================================
                SCHOOL SETUP
            ================================================== */}

            <li className="nav-item mt-3">

              <h6 className="ps-4 ms-2 text-uppercase text-xs font-weight-bolder opacity-6">
                School Setup
              </h6>

            </li>


            <MenuItem
              to="/school/profile"
              icon="ni ni-building"
              label="School Profile"
            />

            <MenuItem
              to="/school/academic-sessions"
              icon="ni ni-calendar-grid-58"
              label="Academic Sessions"
            />

            <MenuItem
              to="/school/departments"
              icon="ni ni-collection"
              label="Departments"
            />

            <MenuItem
              to="/school/houses"
              icon="ni ni-bullet-list-67"
              label="Houses"
            />


            {/* =================================================
                STUDENTS
            ================================================== */}

            <li className="nav-item mt-3">

              <h6 className="ps-4 ms-2 text-uppercase text-xs font-weight-bolder opacity-6">
                Students
              </h6>

            </li>


            <MenuItem
              to="/students"
              icon="ni ni-single-02"
              label="All Students"
            />

            <MenuItem
              to="/students/admission"
              icon="ni ni-single-copy-04"
              label="Admission"
            />

            <MenuItem
              to="/students/promotion"
              icon="ni ni-bold-up"
              label="Student Promotion"
            />

            <MenuItem
              to="/students/documents"
              icon="ni ni-folder-17"
              label="Student Documents"
            />

            <MenuItem
              to="/students/alumni"
              icon="ni ni-hat-3"
              label="Alumni"
            />


            {/* =================================================
                PARENTS
            ================================================== */}

            <li className="nav-item mt-3">

              <h6 className="ps-4 ms-2 text-uppercase text-xs font-weight-bolder opacity-6">
                Parents
              </h6>

            </li>


           <MenuItem
            to="/students/parents"
            icon="ni ni-single-02"
            label="Parents"
          />


            {/* =================================================
                TEACHERS & STAFF
            ================================================== */}

            <li className="nav-item mt-3">

              <h6 className="ps-4 ms-2 text-uppercase text-xs font-weight-bolder opacity-6">
                Teachers & Staff
              </h6>

            </li>


            <MenuItem
              to="/teachers"
              icon="ni ni-hat-3"
              label="Teachers"
            />

            <MenuItem
              to="/staff"
              icon="ni ni-badge"
              label="Staff"
            />

            <MenuItem
              to="/staff/departments"
              icon="ni ni-briefcase-24"
              label="Departments"
            />

            <MenuItem
              to="/staff/leave"
              icon="ni ni-calendar-grid-58"
              label="Leave"
            />


            {/* =================================================
                ACADEMICS
            ================================================== */}

            <li className="nav-item mt-3">

              <h6 className="ps-4 ms-2 text-uppercase text-xs font-weight-bolder opacity-6">
                Academics
              </h6>

            </li>


            <MenuItem
              to="/academics/classes"
              icon="ni ni-building"
              label="Classes"
            />

            <MenuItem
              to="/academics/sections"
              icon="ni ni-app"
              label="Sections"
            />

            <MenuItem
              to="/academics/subjects"
              icon="ni ni-books"
              label="Subjects"
            />

            <MenuItem
              to="/academics/class-subjects"
              icon="ni ni-book-bookmark"
              label="Class Subjects"
            />

            <MenuItem
              to="/academics/timetable"
              icon="ni ni-watch-time"
              label="Timetable"
            />


            {/* =================================================
                ATTENDANCE
            ================================================== */}

            <li className="nav-item mt-3">

              <h6 className="ps-4 ms-2 text-uppercase text-xs font-weight-bolder opacity-6">
                Attendance
              </h6>

            </li>


            <MenuItem
              to="/attendance/students"
              icon="ni ni-check-bold"
              label="Student Attendance"
            />

            <MenuItem
              to="/attendance/teachers"
              icon="ni ni-single-02"
              label="Teacher Attendance"
            />

            <MenuItem
              to="/attendance/reports"
              icon="ni ni-chart-bar-32"
              label="Reports"
            />


            {/* =================================================
                FEES
            ================================================== */}

            <li className="nav-item mt-3">

              <h6 className="ps-4 ms-2 text-uppercase text-xs font-weight-bolder opacity-6">
                Fees
              </h6>

            </li>


            <MenuItem
              to="/fees/structure"
              icon="ni ni-credit-card"
              label="Fee Structure"
            />

            <MenuItem
              to="/fees/collect"
              icon="ni ni-money-coins"
              label="Collect Fees"
            />

            <MenuItem
              to="/fees/due"
              icon="ni ni-time-alarm"
              label="Due Fees"
            />

            <MenuItem
              to="/fees/discounts"
              icon="ni ni-tag"
              label="Discounts"
            />

            <MenuItem
              to="/fees/receipts"
              icon="ni ni-single-copy-04"
              label="Receipts"
            />

            <MenuItem
              to="/fees/reports"
              icon="ni ni-chart-pie-35"
              label="Reports"
            />


            {/* =================================================
                EXAMINATIONS
            ================================================== */}

            <li className="nav-item mt-3">

              <h6 className="ps-4 ms-2 text-uppercase text-xs font-weight-bolder opacity-6">
                Examinations
              </h6>

            </li>


            <MenuItem
              to="/examinations/types"
              icon="ni ni-collection"
              label="Exam Types"
            />

            <MenuItem
              to="/examinations"
              icon="ni ni-paper-diploma"
              label="Exams"
            />

            <MenuItem
              to="/examinations/schedule"
              icon="ni ni-calendar-grid-58"
              label="Exam Schedule"
            />

            <MenuItem
              to="/examinations/marks"
              icon="ni ni-chart-bar-32"
              label="Marks Entry"
            />


            {/* =================================================
                RESULTS
            ================================================== */}

            <li className="nav-item mt-3">

              <h6 className="ps-4 ms-2 text-uppercase text-xs font-weight-bolder opacity-6">
                Results
              </h6>

            </li>


            <MenuItem
              to="/results"
              icon="ni ni-chart-bar-32"
              label="Results"
            />

            <MenuItem
              to="/results/marksheet"
              icon="ni ni-paper-diploma"
              label="Marksheet"
            />

            <MenuItem
              to="/results/class"
              icon="ni ni-building"
              label="Class Result"
            />

            <MenuItem
              to="/results/reports"
              icon="ni ni-chart-pie-35"
              label="Result Reports"
            />


            {/* =================================================
                MANAGEMENT
            ================================================== */}

            <li className="nav-item mt-3">

              <h6 className="ps-4 ms-2 text-uppercase text-xs font-weight-bolder opacity-6">
                Management
              </h6>

            </li>


            <MenuItem
              to="/notices"
              icon="ni ni-notification-70"
              label="Notices"
            />

            <MenuItem
              to="/reports"
              icon="ni ni-chart-bar-32"
              label="Reports"
            />

            <MenuItem
              to="/import"
              icon="ni ni-cloud-upload-96"
              label="Import Data"
            />

            <MenuItem
              to="/exports"
              icon="ni ni-cloud-download-95"
              label="Export / Downloads"
            />

            <MenuItem
              to="/users-roles"
              icon="ni ni-single-02"
              label="Users & Roles"
            />

            <MenuItem
              to="/notifications"
              icon="ni ni-bell-55"
              label="Notifications"
            />

            <MenuItem
              to="/activity-logs"
              icon="ni ni-time-alarm"
              label="Activity Logs"
            />


            {/* =================================================
                SYSTEM
            ================================================== */}

            <li className="nav-item mt-3">

              <h6 className="ps-4 ms-2 text-uppercase text-xs font-weight-bolder opacity-6">
                System
              </h6>

            </li>


            <MenuItem
              to="/settings"
              icon="ni ni-settings-gear-65"
              label="Settings"
            />

          </ul>

        </div>


        {/* =====================================================
            SIDEBAR FOOTER
        ====================================================== */}

        <div className="sidenav-footer mx-3">


          {/* Help Card */}

          <div
            className="card card-background shadow-none card-background-mask-secondary"
            id="sidenavCard"
          >

            <div
              className="full-background"
              style={{
                backgroundImage:
                  `url(${curvedBackground})`,
              }}
            ></div>


            <div className="card-body text-start p-3 w-100">


              <div className="icon icon-shape icon-sm bg-white shadow text-center mb-3 d-flex align-items-center justify-content-center border-radius-md">

                <i className="ni ni-diamond text-dark text-gradient text-lg"></i>

              </div>


              <div className="docs-info">

                <h6 className="text-white up mb-0">
                  Need Help?
                </h6>


                <p className="text-xs font-weight-bold">
                  GS School ERP Support
                </p>


                <button
                  type="button"
                  className="btn btn-white btn-sm w-100 mb-0"
                  onClick={() =>
                    navigate("/support")
                  }
                >
                  Documentation
                </button>

              </div>

            </div>

          </div>


          {/* =================================================
              LOGOUT BUTTON
          ================================================== */}

          <button
            type="button"
            className="gs-logout-btn"
            onClick={() =>
              setShowLogoutModal(true)
            }
            disabled={loading}
          >

            <span className="gs-logout-icon">

              <i className="ni ni-button-power"></i>

            </span>


            <span className="gs-logout-text">
              {loading
                ? "Logging out..."
                : "Logout"}
            </span>


            <i className="ni ni-bold-right gs-logout-arrow"></i>

          </button>


          {/* =================================================
              COMPANY
          ================================================== */}

          <button
            type="button"
            className="btn bg-gradient-primary mt-4 w-100"
            onClick={() =>
              navigate("/dashboard")
            }
          >
            GS Tech Solutions
          </button>


          {/* =================================================
              LOGGED-IN USER INFO
          ================================================== */}

          <div className="text-center mt-3 mb-2">

            <small className="text-secondary d-block">
              Signed in as
            </small>

            <strong className="text-dark text-sm">
              {fullName}
            </strong>

            <small className="text-secondary d-block">
              {userRole}
            </small>

          </div>

        </div>

      </aside>


      {/* =====================================================
          LOGOUT CONFIRMATION MODAL
      ====================================================== */}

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
              aria-label="Close"
            >

              <i className="ni ni-fat-remove"></i>

            </button>


            {/* Icon */}

            <div className="gs-logout-modal-icon">

              <i className="ni ni-button-power"></i>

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


              {/* Confirm */}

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
                    <i className="ni ni-button-power me-1"></i>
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


export default Sidebar;

