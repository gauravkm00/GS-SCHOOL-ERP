import { Link } from "react-router-dom";

function Dashboard() {
  const stats = [
    {
      title: "Total Students",
      value: "1,250",
      change: "+12%",
      label: "vs last month",
      icon: "bi bi-people-fill",
      gradient: "bg-gradient-primary",
    },
    {
      title: "Total Teachers",
      value: "68",
      change: "+5%",
      label: "vs last month",
      icon: "bi bi-person-workspace",
      gradient: "bg-gradient-success",
    },
    {
      title: "Fees Collected",
      value: "₹8.45L",
      change: "+18%",
      label: "vs last month",
      icon: "bi bi-wallet2",
      gradient: "bg-gradient-warning",
    },
    {
      title: "Attendance",
      value: "94.2%",
      change: "+2.4%",
      label: "vs yesterday",
      icon: "bi bi-calendar2-check-fill",
      gradient: "bg-gradient-info",
    },
  ];

  const activities = [
    {
      icon: "bi bi-person-plus-fill",
      title: "New student admitted",
      description: "Rahul Kumar • Class 10-A",
      time: "10 min ago",
      gradient: "bg-gradient-primary",
    },
    {
      icon: "bi bi-wallet2",
      title: "Fee payment received",
      description: "₹12,500 • Amit Kumar",
      time: "35 min ago",
      gradient: "bg-gradient-success",
    },
    {
      icon: "bi bi-calendar-check-fill",
      title: "Attendance marked",
      description: "Class 10-A • 42 students",
      time: "1 hour ago",
      gradient: "bg-gradient-info",
    },
    {
      icon: "bi bi-journal-check",
      title: "Marks updated",
      description: "Mathematics • Unit Test",
      time: "2 hours ago",
      gradient: "bg-gradient-warning",
    },
  ];

  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  const studentData = [45, 58, 52, 68, 61, 76, 70, 85, 78, 88, 82, 95];

  return (
    <div className="dashboard-page">

      {/* =====================================================
          WELCOME HEADER
      ====================================================== */}
      <div className="row mb-4">
        <div className="col-12">
          <div
            className="card overflow-hidden border-0"
            style={{
              background:
                "linear-gradient(135deg, #5e72e4 0%, #825ee4 55%, #a855f7 100%)",
            }}
          >
            <div className="card-body p-4 p-lg-5">
              <div className="row align-items-center">

                <div className="col-lg-8">
                  <span className="badge bg-white text-primary mb-3 px-3 py-2">
                    <i className="bi bi-stars me-2"></i>
                    Academic Session 2026–27
                  </span>

                  <h3 className="text-white font-weight-bolder mb-2">
                    Welcome back, Gaurav kumar! 👋
                  </h3>

                  <p className="text-white opacity-8 mb-0">
                    Here's what's happening across your school today.
                    Manage students, attendance, fees and academics from one
                    place.
                  </p>
                </div>

                <div className="col-lg-4 text-lg-end mt-4 mt-lg-0">
                  <Link
                    to="/reports"
                    className="btn bg-white text-primary mb-0 px-4"
                  >
                    <i className="bi bi-file-earmark-bar-graph me-2"></i>
                    Generate Report
                  </Link>
                </div>

              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =====================================================
          STAT CARDS
      ====================================================== */}
      <div className="row">

        {stats.map((stat) => (
          <div
            className="col-xl-3 col-md-6 mb-4"
            key={stat.title}
          >
            <div className="card h-100 border-0 shadow-sm">

              <div className="card-body p-3">

                <div className="d-flex justify-content-between align-items-start">

                  <div>
                    <p className="text-sm text-secondary mb-1">
                      {stat.title}
                    </p>

                    <h4 className="font-weight-bolder mb-2">
                      {stat.value}
                    </h4>

                    <p className="text-xs mb-0">
                      <span className="text-success font-weight-bold">
                        <i className="bi bi-arrow-up me-1"></i>
                        {stat.change}
                      </span>

                      <span className="text-secondary ms-1">
                        {stat.label}
                      </span>
                    </p>
                  </div>

                  <div
                    className={`icon icon-shape ${stat.gradient} shadow border-radius-xl`}
                  >
                    <i
                      className={`${stat.icon} text-white text-lg`}
                    ></i>
                  </div>

                </div>

              </div>
            </div>
          </div>
        ))}

      </div>

      {/* =====================================================
          MAIN ANALYTICS
      ====================================================== */}
      <div className="row">

        {/* Student Analytics */}
        <div className="col-lg-8 mb-4">

          <div className="card h-100 border-0 shadow-sm">

            <div className="card-header bg-transparent pb-0">
              <div className="d-flex justify-content-between align-items-center">

                <div>
                  <h6 className="font-weight-bolder mb-1">
                    Student Overview
                  </h6>

                  <p className="text-sm text-secondary mb-0">
                    Student statistics throughout the academic year
                  </p>
                </div>

                <button
                  type="button"
                  className="btn btn-sm btn-outline-primary mb-0"
                >
                  2026–27
                  <i className="bi bi-chevron-down ms-2"></i>
                </button>

              </div>
            </div>

            <div className="card-body">

              <div className="d-flex align-items-end mb-3">

                <div>
                  <h3 className="font-weight-bolder mb-0">
                    1,250
                  </h3>

                  <span className="text-sm text-secondary">
                    Total enrolled students
                  </span>
                </div>

                <div className="ms-auto text-end">
                  <span className="text-success text-sm font-weight-bold">
                    +12%
                  </span>

                  <p className="text-xs text-secondary mb-0">
                    Growth
                  </p>
                </div>

              </div>

              {/* Chart */}
              <div
                className="d-flex align-items-end"
                style={{
                  height: "245px",
                  gap: "10px",
                  borderBottom: "1px solid #e9ecef",
                  padding: "10px 5px 0",
                }}
              >
                {studentData.map((height, index) => (
                  <div
                    key={months[index]}
                    className="flex-fill h-100 d-flex flex-column justify-content-end align-items-center"
                  >
                    <div
                      className="w-100 rounded-top"
                      style={{
                        height: `${height * 2}%`,
                        maxHeight: "205px",
                        minHeight: "30px",
                        background:
                          "linear-gradient(180deg, #5e72e4 0%, #825ee4 100%)",
                        opacity: 0.9,
                        transition: "all .3s ease",
                      }}
                      title={`${months[index]} - ${height}%`}
                    ></div>

                    <span className="text-xxs text-secondary mt-2">
                      {months[index]}
                    </span>
                  </div>
                ))}
              </div>

            </div>
          </div>

        </div>

        {/* Recent Activity */}
        <div className="col-lg-4 mb-4">

          <div className="card h-100 border-0 shadow-sm">

            <div className="card-header bg-transparent pb-0">

              <div className="d-flex justify-content-between align-items-center">

                <div>
                  <h6 className="font-weight-bolder mb-1">
                    Recent Activity
                  </h6>

                  <p className="text-sm text-secondary mb-0">
                    Latest school activities
                  </p>
                </div>

                <Link
                  to="/activity-logs"
                  className="text-primary text-sm font-weight-bold"
                >
                  View all
                </Link>

              </div>

            </div>

            <div className="card-body p-3">

              {activities.map((activity, index) => (
                <div
                  key={activity.title}
                  className={`d-flex ${
                    index !== activities.length - 1 ? "mb-4" : ""
                  }`}
                >

                  <div
                    className={`icon icon-shape icon-sm ${activity.gradient} shadow border-radius-lg`}
                    style={{ minWidth: "38px" }}
                  >
                    <i className={`${activity.icon} text-white`}></i>
                  </div>

                  <div className="ms-3">

                    <h6 className="text-sm font-weight-bold mb-1">
                      {activity.title}
                    </h6>

                    <p className="text-xs text-secondary mb-1">
                      {activity.description}
                    </p>

                    <span className="text-xxs text-secondary">
                      <i className="bi bi-clock me-1"></i>
                      {activity.time}
                    </span>

                  </div>

                </div>
              ))}

            </div>
          </div>

        </div>

      </div>

      {/* =====================================================
          BOTTOM SECTION
      ====================================================== */}
      <div className="row">

        {/* Attendance */}
        <div className="col-xl-4 col-lg-6 mb-4">

          <div className="card h-100 border-0 shadow-sm">

            <div className="card-header bg-transparent pb-0">

              <div className="d-flex justify-content-between">

                <div>
                  <h6 className="font-weight-bolder mb-1">
                    Today's Attendance
                  </h6>

                  <p className="text-sm text-secondary mb-0">
                    School-wide attendance
                  </p>
                </div>

                <Link
                  to="/attendance"
                  className="text-primary text-sm font-weight-bold"
                >
                  Details
                </Link>

              </div>

            </div>

            <div className="card-body">

              <div className="text-center py-2">

                <div
                  className="mx-auto position-relative d-flex align-items-center justify-content-center"
                  style={{
                    width: "170px",
                    height: "170px",
                    borderRadius: "50%",
                    background:
                      "conic-gradient(#5e72e4 0deg 339deg, #e9ecef 339deg 360deg)",
                  }}
                >
                  <div
                    className="bg-white d-flex flex-column align-items-center justify-content-center"
                    style={{
                      width: "128px",
                      height: "128px",
                      borderRadius: "50%",
                    }}
                  >
                    <h3 className="font-weight-bolder mb-0">
                      94.2%
                    </h3>

                    <span className="text-xs text-secondary">
                      Present
                    </span>
                  </div>
                </div>

              </div>

              <div className="mt-4">

                <AttendanceRow
                  label="Present"
                  value="1,178"
                  percentage="94.2%"
                  iconClass="text-success"
                />

                <AttendanceRow
                  label="Absent"
                  value="52"
                  percentage="4.2%"
                  iconClass="text-danger"
                />

                <AttendanceRow
                  label="On Leave"
                  value="20"
                  percentage="1.6%"
                  iconClass="text-warning"
                />

              </div>

            </div>
          </div>

        </div>

        {/* Fees */}
        <div className="col-xl-4 col-lg-6 mb-4">

          <div className="card h-100 border-0 shadow-sm">

            <div className="card-header bg-transparent pb-0">

              <div className="d-flex justify-content-between">

                <div>
                  <h6 className="font-weight-bolder mb-1">
                    Fee Collection
                  </h6>

                  <p className="text-sm text-secondary mb-0">
                    Academic session 2026–27
                  </p>
                </div>

                <Link
                  to="/fees"
                  className="text-primary text-sm font-weight-bold"
                >
                  Manage
                </Link>

              </div>

            </div>

            <div className="card-body">

              <div className="d-flex align-items-center">

                <div>
                  <span className="text-xs text-secondary">
                    Total collected
                  </span>

                  <h3 className="font-weight-bolder mb-0">
                    ₹8,45,000
                  </h3>
                </div>

                <div className="ms-auto">
                  <div
                    className="icon icon-shape bg-gradient-success shadow border-radius-lg"
                  >
                    <i className="bi bi-wallet2 text-white"></i>
                  </div>
                </div>

              </div>

              <div className="mt-4">

                <div className="d-flex justify-content-between mb-2">
                  <span className="text-xs text-secondary">
                    Collection progress
                  </span>

                  <span className="text-xs font-weight-bold">
                    76%
                  </span>
                </div>

                <div
                  className="progress"
                  style={{ height: "8px" }}
                >
                  <div
                    className="progress-bar bg-gradient-success"
                    style={{ width: "76%" }}
                  ></div>
                </div>

              </div>

              <div className="row mt-4">

                <div className="col-6">
                  <div className="border-radius-lg bg-gray-100 p-3">
                    <span className="text-xs text-secondary d-block">
                      Total Fees
                    </span>

                    <h6 className="font-weight-bolder mb-0">
                      ₹11.10L
                    </h6>
                  </div>
                </div>

                <div className="col-6">
                  <div className="border-radius-lg bg-gray-100 p-3">
                    <span className="text-xs text-secondary d-block">
                      Pending
                    </span>

                    <h6 className="font-weight-bolder text-danger mb-0">
                      ₹2.65L
                    </h6>
                  </div>
                </div>

              </div>

            </div>
          </div>

        </div>

        {/* Quick Actions */}
        <div className="col-xl-4 mb-4">

          <div className="card h-100 border-0 shadow-sm">

            <div className="card-header bg-transparent pb-0">

              <h6 className="font-weight-bolder mb-1">
                Quick Actions
              </h6>

              <p className="text-sm text-secondary mb-0">
                Frequently used modules
              </p>

            </div>

            <div className="card-body p-3">

              <QuickAction
                to="/students/admission"
                icon="bi bi-person-plus-fill"
                title="Add New Student"
              />

              <QuickAction
                to="/teachers"
                icon="bi bi-person-workspace"
                title="Manage Teachers"
              />

              <QuickAction
                to="/attendance"
                icon="bi bi-calendar-check-fill"
                title="Mark Attendance"
              />

              <QuickAction
                to="/fees"
                icon="bi bi-wallet2"
                title="Collect Fees"
              />

              <QuickAction
                to="/examinations"
                icon="bi bi-journal-text"
                title="Manage Examinations"
              />

              <QuickAction
                to="/notices"
                icon="bi bi-megaphone-fill"
                title="Create Notice"
              />

            </div>
          </div>

        </div>

      </div>

    </div>
  );
}


/* =========================================================
   ATTENDANCE ROW
========================================================= */

function AttendanceRow({
  label,
  value,
  percentage,
  iconClass,
}) {
  return (
    <div className="d-flex align-items-center mb-3">

      <i
        className={`bi bi-circle-fill ${iconClass}`}
        style={{ fontSize: "7px" }}
      ></i>

      <span className="text-sm ms-2">
        {label}
      </span>

      <span className="text-xs text-secondary ms-auto me-3">
        {percentage}
      </span>

      <strong className="text-sm">
        {value}
      </strong>

    </div>
  );
}


/* =========================================================
   QUICK ACTION
========================================================= */

function QuickAction({
  to,
  icon,
  title,
}) {
  return (
    <Link
      to={to}
      className="d-flex align-items-center p-2 mb-2 border-radius-lg text-decoration-none"
      style={{
        transition: "all .2s ease",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = "#f8f9fe";
        e.currentTarget.style.transform = "translateX(3px)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = "transparent";
        e.currentTarget.style.transform = "translateX(0)";
      }}
    >

      <div
        className="icon icon-shape icon-sm bg-gradient-primary shadow border-radius-lg"
        style={{ minWidth: "38px" }}
      >
        <i className={`${icon} text-white`}></i>
      </div>

      <span className="text-sm font-weight-bold text-dark ms-3">
        {title}
      </span>

      <i className="bi bi-arrow-right text-secondary ms-auto"></i>

    </Link>
  );
}

export default Dashboard;