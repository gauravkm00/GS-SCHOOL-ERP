import { Navigate, Route, Routes } from "react-router-dom";

import DashboardLayout from "./layouts/DashboardLayout";

import Dashboard from "./pages/admin/dashboard/Dashboard";
import Login from "./pages/admin/auth/Login";
import SchoolProfile from "./pages/admin/school/SchoolProfile";
import AcademicSessions from "./pages/admin/school/AcademicSessions";
import Departments from "./pages/admin/school/Departments";
import Houses from "./pages/admin/school/Houses";
import Students from "./pages/admin/school/Students";
import Admissions from "./pages/admin/admissions/Admissions";
import StudentPromotion from "./pages/admin/students/StudentPromotion";
import StudentDocuments from "./pages/admin/students/StudentDocuments";
import Alumni from "./pages/admin/alumni/Alumni";
import Parents from "./pages/admin/parents/Parents";
import Teachers from "./pages/admin/teachers/Teachers";
import Staff from "./pages/admin/staff/Staff";
import StaffDepartments from "./pages/admin/staff/StaffDepartments";
import StaffLeave from "./pages/admin/staff/StaffLeave";
import ProtectedRoute from "./components/ProtectedRoute";
import Classes from "./pages/admin/academics/Classes";
import Sections from "./pages/admin/academics/Sections";
import Subjects from "./pages/admin/academics/Subjects";
import ClassSubjects from "./pages/admin/academics/ClassSubjects";
import Timetable from "./pages/admin/academics/Timetable";

/* =========================================================
   PLACEHOLDER
========================================================= */

function Placeholder({ title }) {
  return (
    <div className="container-fluid py-2">
      <div className="card border-0 shadow-sm border-radius-xl">
        <div className="card-body p-4">
          <div className="d-flex align-items-center justify-content-between">
            <div>
              <h5 className="mb-1 text-dark">
                {title}
              </h5>

              <p className="text-sm text-secondary mb-0">
                Manage {title.toLowerCase()} from this section.
              </p>
            </div>

            <span className="badge bg-gradient-primary">
              Coming Soon
            </span>
          </div>

          <hr className="horizontal dark my-4" />

          <div className="text-center py-5">
            <div
              className="mx-auto d-flex align-items-center justify-content-center"
              style={{
                width: "72px",
                height: "72px",
                borderRadius: "20px",
                background: "rgba(94, 114, 228, 0.1)",
              }}
            >
              <i
                className="bi bi-tools text-primary"
                style={{
                  fontSize: "28px",
                }}
              />
            </div>

            <h6 className="mt-3 mb-2 text-dark">
              {title} Module
            </h6>

            <p className="text-sm text-secondary mb-0">
              This module will be developed in the upcoming phase.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   APP
========================================================= */

function App() {
  return (
    <Routes>

      {/* =====================================================
          PUBLIC AUTH ROUTES
      ===================================================== */}

      <Route
        path="/login"
        element={<Login />}
      />


      {/* =====================================================
          PROTECTED ERP ROUTES
      ===================================================== */}

      <Route element={<ProtectedRoute />}>

        <Route element={<DashboardLayout />}>

          {/* =================================================
              DASHBOARD
          ================================================= */}

          <Route
            path="/dashboard"
            element={<Dashboard />}
          />


          {/* =================================================
              SCHOOL SETUP
          ================================================= */}

          <Route
            path="/school/profile"
            element={<SchoolProfile />}
          />

          <Route
            path="/school/academic-sessions"
            element={
              <AcademicSessions />
            }
          />

          <Route
            path="/school/departments"
            element={
              <Departments />
            }
          />

          <Route
            path="/school/houses"
            element={
              <Houses />
            }
          />


          {/* =================================================
              STUDENTS
          ================================================= */}

          <Route
            path="/students"
            element={
              <Students />
            }
          />

          <Route
            path="/students/admission"
            element={
              <Admissions />
            }
          />

         <Route
            path="/students/promotion"
            element={<StudentPromotion />}
          />

          <Route
            path="/students/documents"
            element={
              <StudentDocuments />
            }
          />

        <Route
          path="/students/alumni"
          element={<Alumni />}
        />


          {/* =================================================
              PARENTS
          ================================================= */}

          <Route
            path="/students/parents"
            element={
              <Parents />
            }
          />


          {/* =================================================
              TEACHERS & STAFF
          ================================================= */}

          <Route
            path="/teachers"
            element={<Teachers />}
          />

          <Route
            path="/staff"
            element={<Staff />}
          />

         <Route
          path="/staff/departments"
          element={<StaffDepartments />}
        />

          <Route
            path="/staff/leave"
            element={<StaffLeave />}
          />


        {/* =================================================
                ACADEMICS
            ================================================= */}

            <Route
              path="/academics/classes"
              element={<Classes />}
            />

            <Route
              path="/academics/sections"
              element={<Sections />}
            />

            <Route
              path="/academics/subjects"
              element={<Subjects />}
            />

            <Route
              path="/academics/class-subjects"
              element={<ClassSubjects />}
            />

            <Route
              path="/academics/timetable"
              element={<Timetable />}
            />


          {/* =================================================
              ATTENDANCE
          ================================================= */}

          <Route
            path="/attendance"
            element={
              <Placeholder title="Attendance Management" />
            }
          />

          <Route
            path="/attendance/students"
            element={
              <Placeholder title="Student Attendance" />
            }
          />

          <Route
            path="/attendance/teachers"
            element={
              <Placeholder title="Teacher Attendance" />
            }
          />

          <Route
            path="/attendance/reports"
            element={
              <Placeholder title="Attendance Reports" />
            }
          />


          {/* =================================================
              FEES & FINANCE
          ================================================= */}

          <Route
            path="/fees"
            element={
              <Placeholder title="Fees Management" />
            }
          />

          <Route
            path="/fees/structure"
            element={
              <Placeholder title="Fee Structure" />
            }
          />

          <Route
            path="/fees/collect"
            element={
              <Placeholder title="Collect Fees" />
            }
          />

          <Route
            path="/fees/due"
            element={
              <Placeholder title="Due Fees" />
            }
          />

          <Route
            path="/fees/discounts"
            element={
              <Placeholder title="Fee Discounts" />
            }
          />

          <Route
            path="/fees/receipts"
            element={
              <Placeholder title="Fee Receipts" />
            }
          />

          <Route
            path="/fees/reports"
            element={
              <Placeholder title="Fee Reports" />
            }
          />


          {/* =================================================
              EXAMINATIONS
          ================================================= */}

          <Route
            path="/examinations"
            element={
              <Placeholder title="Examinations" />
            }
          />

          <Route
            path="/examinations/types"
            element={
              <Placeholder title="Exam Types" />
            }
          />

          <Route
            path="/examinations/schedule"
            element={
              <Placeholder title="Exam Schedule" />
            }
          />

          <Route
            path="/examinations/marks"
            element={
              <Placeholder title="Marks Entry" />
            }
          />


          {/* =================================================
              RESULTS
          ================================================= */}

          <Route
            path="/results"
            element={
              <Placeholder title="Results" />
            }
          />

          <Route
            path="/results/marksheet"
            element={
              <Placeholder title="Marksheet" />
            }
          />

          <Route
            path="/results/class"
            element={
              <Placeholder title="Class Result" />
            }
          />

          <Route
            path="/results/reports"
            element={
              <Placeholder title="Result Reports" />
            }
          />


          {/* =================================================
              MANAGEMENT
          ================================================= */}

          <Route
            path="/notices"
            element={
              <Placeholder title="Notices" />
            }
          />

          <Route
            path="/reports"
            element={
              <Placeholder title="Reports" />
            }
          />

          <Route
            path="/import"
            element={
              <Placeholder title="Import Data" />
            }
          />

          <Route
            path="/exports"
            element={
              <Placeholder title="Export / Downloads" />
            }
          />

          <Route
            path="/users-roles"
            element={
              <Placeholder title="Users & Roles" />
            }
          />

          <Route
            path="/notifications"
            element={
              <Placeholder title="Notifications" />
            }
          />

          <Route
            path="/activity-logs"
            element={
              <Placeholder title="Activity Logs" />
            }
          />


          {/* =================================================
              SYSTEM
          ================================================= */}

          <Route
            path="/settings"
            element={
              <Placeholder title="Settings" />
            }
          />

          <Route
            path="/support"
            element={
              <Placeholder title="Support" />
            }
          />


          {/* =================================================
              OLD ROUTE REDIRECTS
          ================================================= */}

          <Route
            path="/school/sessions"
            element={
              <Navigate
                to="/school/academic-sessions"
                replace
              />
            }
          />

          <Route
            path="/leave"
            element={
              <Navigate
                to="/staff/leave"
                replace
              />
            }
          />

          <Route
            path="/users"
            element={
              <Navigate
                to="/users-roles"
                replace
              />
            }
          />

        </Route>
      </Route>


      {/* =====================================================
          DEFAULT
      ===================================================== */}

      <Route
        path="/"
        element={
          <Navigate
            to="/dashboard"
            replace
          />
        }
      />


      {/* =====================================================
          404
      ===================================================== */}

      <Route
        path="*"
        element={
          <Navigate
            to="/dashboard"
            replace
          />
        }
      />

    </Routes>
  );
}

export default App;

