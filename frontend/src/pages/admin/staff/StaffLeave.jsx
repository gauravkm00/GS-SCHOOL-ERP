import { useEffect, useMemo, useState } from "react";

import {
  getStaffLeaves,
  createStaffLeave,
  updateStaffLeave,
  deleteStaffLeave,
} from "../../../services/staffLeave";

import { getStaff } from "../../../services/staff";

import "./StaffLeave.css";


/* =========================================================
   CONSTANTS
========================================================= */

const INITIAL_FORM = {
  staff: "",
  leave_type: "casual",
  from_date: "",
  to_date: "",
  reason: "",
  status: "pending",
  approved_by: "",
  approval_remarks: "",
  remarks: "",
};


const LEAVE_TYPES = [
  {
    value: "casual",
    label: "Casual Leave",
  },
  {
    value: "sick",
    label: "Sick Leave",
  },
  {
    value: "earned",
    label: "Earned Leave",
  },
  {
    value: "maternity",
    label: "Maternity Leave",
  },
  {
    value: "paternity",
    label: "Paternity Leave",
  },
  {
    value: "unpaid",
    label: "Unpaid Leave",
  },
  {
    value: "other",
    label: "Other Leave",
  },
];


const STATUS_OPTIONS = [
  {
    value: "pending",
    label: "Pending",
  },
  {
    value: "approved",
    label: "Approved",
  },
  {
    value: "rejected",
    label: "Rejected",
  },
  {
    value: "cancelled",
    label: "Cancelled",
  },
];


/* =========================================================
   HELPERS
========================================================= */

const getArrayData = (data) => {
  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.results)) {
    return data.results;
  }

  return [];
};


const formatDate = (date) => {
  if (!date) {
    return "-";
  }

  const value = new Date(`${date}T00:00:00`);

  if (Number.isNaN(value.getTime())) {
    return date;
  }

  return value.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};


const calculateDays = (fromDate, toDate) => {
  if (!fromDate || !toDate) {
    return 0;
  }

  const start = new Date(`${fromDate}T00:00:00`);
  const end = new Date(`${toDate}T00:00:00`);

  const difference = end.getTime() - start.getTime();

  if (difference < 0) {
    return 0;
  }

  return Math.floor(
    difference / (1000 * 60 * 60 * 24)
  ) + 1;
};


/* =========================================================
   COMPONENT
========================================================= */

function StaffLeave() {

  /* -------------------------------------------------------
     DATA
  ------------------------------------------------------- */

  const [leaves, setLeaves] = useState([]);
  const [staffList, setStaffList] = useState([]);

  /* -------------------------------------------------------
     LOADING / ERROR
  ------------------------------------------------------- */

  const [loading, setLoading] = useState(true);
  const [staffLoading, setStaffLoading] = useState(true);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  /* -------------------------------------------------------
     FILTERS
  ------------------------------------------------------- */

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [leaveTypeFilter, setLeaveTypeFilter] = useState("");
  const [staffFilter, setStaffFilter] = useState("");

  /* -------------------------------------------------------
     MODAL
  ------------------------------------------------------- */

  const [showModal, setShowModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);

  const [editingLeave, setEditingLeave] = useState(null);
  const [viewingLeave, setViewingLeave] = useState(null);

  /* -------------------------------------------------------
     FORM
  ------------------------------------------------------- */

  const [formData, setFormData] = useState(INITIAL_FORM);

  const [formErrors, setFormErrors] = useState({});

  const [saving, setSaving] = useState(false);

  /* -------------------------------------------------------
     DELETE
  ------------------------------------------------------- */

  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  /* -------------------------------------------------------
     PAGINATION
  ------------------------------------------------------- */

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;


  /* =======================================================
     LOAD STAFF
  ======================================================= */

  const loadStaff = async () => {

    try {

      setStaffLoading(true);

      const data = await getStaff({
        status: "active",
      });

      setStaffList(
        getArrayData(data)
      );

    } catch (err) {

      console.error(
        "Staff loading error:",
        err
      );

    } finally {

      setStaffLoading(false);

    }
  };


  /* =======================================================
     LOAD LEAVES
  ======================================================= */

  const loadLeaves = async () => {

    try {

      setLoading(true);
      setError("");

      const params = {};

      if (search.trim()) {
        params.search = search.trim();
      }

      if (statusFilter) {
        params.status = statusFilter;
      }

      if (leaveTypeFilter) {
        params.leave_type = leaveTypeFilter;
      }

      if (staffFilter) {
        params.staff = staffFilter;
      }

      const data = await getStaffLeaves(
        params
      );

      setLeaves(
        getArrayData(data)
      );

    } catch (err) {

      console.error(
        "Leave loading error:",
        err
      );

      setError(
        err?.response?.data?.detail ||
        "Failed to load staff leaves."
      );

    } finally {

      setLoading(false);

    }
  };


  /* =======================================================
     INITIAL LOAD
  ======================================================= */

  useEffect(() => {

    loadStaff();

  }, []);


  useEffect(() => {

    const timer = setTimeout(() => {
      loadLeaves();
    }, 300);

    return () => clearTimeout(timer);

  }, [
    search,
    statusFilter,
    leaveTypeFilter,
    staffFilter,
  ]);


  /* =======================================================
     STATS
  ======================================================= */

  const stats = useMemo(() => {

    return {
      total: leaves.length,

      pending: leaves.filter(
        (item) =>
          item.status === "pending"
      ).length,

      approved: leaves.filter(
        (item) =>
          item.status === "approved"
      ).length,

      rejected: leaves.filter(
        (item) =>
          item.status === "rejected"
      ).length,
    };

  }, [leaves]);


  /* =======================================================
     PAGINATION
  ======================================================= */

  const totalPages = Math.ceil(
    leaves.length / itemsPerPage
  );

  const paginatedLeaves = leaves.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );


  useEffect(() => {

    setCurrentPage(1);

  }, [
    search,
    statusFilter,
    leaveTypeFilter,
    staffFilter,
  ]);


  /* =======================================================
     FORM CHANGE
  ======================================================= */

  const handleChange = (event) => {

    const {
      name,
      value,
    } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setFormErrors((previous) => ({
      ...previous,
      [name]: "",
    }));
  };


  /* =======================================================
     OPEN ADD
  ======================================================= */

  const openAddModal = () => {

    setEditingLeave(null);

    setFormData({
      ...INITIAL_FORM,
    });

    setFormErrors({});

    setShowModal(true);
  };


  /* =======================================================
     OPEN EDIT
  ======================================================= */

  const openEditModal = (leave) => {

    setEditingLeave(leave);

    setFormData({
      staff: leave.staff || "",
      leave_type: leave.leave_type || "casual",
      from_date: leave.from_date || "",
      to_date: leave.to_date || "",
      reason: leave.reason || "",
      status: leave.status || "pending",
      approved_by: leave.approved_by || "",
      approval_remarks:
        leave.approval_remarks || "",
      remarks: leave.remarks || "",
    });

    setFormErrors({});

    setShowModal(true);
  };


  /* =======================================================
     OPEN VIEW
  ======================================================= */

  const openViewModal = (leave) => {

    setViewingLeave(leave);

    setShowViewModal(true);
  };


  /* =======================================================
     CLOSE MODAL
  ======================================================= */

  const closeModal = () => {

    if (saving) {
      return;
    }

    setShowModal(false);
    setEditingLeave(null);
    setFormErrors({});
  };


  const closeViewModal = () => {

    setShowViewModal(false);
    setViewingLeave(null);
  };


  /* =======================================================
     VALIDATE
  ======================================================= */

  const validateForm = () => {

    const errors = {};

    if (!formData.staff) {
      errors.staff =
        "Please select a staff member.";
    }

    if (!formData.leave_type) {
      errors.leave_type =
        "Please select leave type.";
    }

    if (!formData.from_date) {
      errors.from_date =
        "From date is required.";
    }

    if (!formData.to_date) {
      errors.to_date =
        "To date is required.";
    }

    if (
      formData.from_date &&
      formData.to_date &&
      formData.to_date <
        formData.from_date
    ) {
      errors.to_date =
        "To date cannot be earlier than from date.";
    }

    if (!formData.reason.trim()) {
      errors.reason =
        "Leave reason is required.";
    }

    if (
      ["approved", "rejected"].includes(
        formData.status
      ) &&
      !formData.approved_by
    ) {
      errors.approved_by =
        "Approved By is required.";
    }

    setFormErrors(errors);

    return (
      Object.keys(errors).length === 0
    );
  };


  /* =======================================================
     SAVE
  ======================================================= */

  const handleSubmit = async (event) => {

    event.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {

      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        staff: Number(formData.staff),
        leave_type: formData.leave_type,
        from_date: formData.from_date,
        to_date: formData.to_date,
        reason: formData.reason.trim(),
        status: formData.status,
        approved_by:
          formData.approved_by
            ? Number(formData.approved_by)
            : null,
        approval_remarks:
          formData.approval_remarks.trim(),
        remarks:
          formData.remarks.trim(),
      };


      if (editingLeave) {

        await updateStaffLeave(
          editingLeave.id,
          payload
        );

        setSuccess(
          "Leave application updated successfully."
        );

      } else {

        await createStaffLeave(
          payload
        );

        setSuccess(
          "Leave application created successfully."
        );
      }


      closeModal();

      await loadLeaves();

    } catch (err) {

      console.error(
        "Leave save error:",
        err
      );

      const responseData =
        err?.response?.data;

      if (
        responseData &&
        typeof responseData === "object"
      ) {

        const backendErrors = {};

        Object.entries(
          responseData
        ).forEach(
          ([key, value]) => {

            backendErrors[key] =
              Array.isArray(value)
                ? value.join(" ")
                : String(value);

          }
        );

        setFormErrors(
          backendErrors
        );

      } else {

        setError(
          "Failed to save leave application."
        );
      }

    } finally {

      setSaving(false);

    }
  };


  /* =======================================================
     DELETE
  ======================================================= */

  const confirmDelete = async () => {

    if (!deleteId) {
      return;
    }

    try {

      setDeleting(true);
      setError("");

      await deleteStaffLeave(
        deleteId
      );

      setDeleteId(null);

      setSuccess(
        "Leave application deleted successfully."
      );

      await loadLeaves();

    } catch (err) {

      console.error(
        "Delete leave error:",
        err
      );

      setError(
        err?.response?.data?.detail ||
        "Failed to delete leave application."
      );

    } finally {

      setDeleting(false);

    }
  };


  /* =======================================================
     RESET FILTERS
  ======================================================= */

  const resetFilters = () => {

    setSearch("");
    setStatusFilter("");
    setLeaveTypeFilter("");
    setStaffFilter("");
    setCurrentPage(1);
  };


  /* =======================================================
     STATUS CLASS
  ======================================================= */

  const getStatusClass = (status) => {

    switch (status) {

      case "approved":
        return "leave-status approved";

      case "rejected":
        return "leave-status rejected";

      case "cancelled":
        return "leave-status cancelled";

      default:
        return "leave-status pending";
    }
  };


  /* =======================================================
     RENDER
  ======================================================= */

  return (

    <div className="staff-leave-page">

      {/* =================================================
          HEADER
      ================================================= */}

      <div className="staff-leave-header">

        <div>

          <h4 className="mb-1">
            Staff Leave Management
          </h4>

          <p className="text-sm text-secondary mb-0">
            Manage staff leave applications,
            approvals and leave records.
          </p>

        </div>

        <button
          type="button"
          className="btn bg-gradient-primary mb-0"
          onClick={openAddModal}
        >
          <i className="bi bi-plus-lg me-2"></i>
          Apply Leave
        </button>

      </div>


      {/* =================================================
          ALERTS
      ================================================= */}

      {success && (

        <div className="alert alert-success leave-alert">

          <i className="bi bi-check-circle me-2"></i>

          {success}

          <button
            type="button"
            className="btn-close"
            onClick={() => setSuccess("")}
          ></button>

        </div>

      )}


      {error && (

        <div className="alert alert-danger leave-alert">

          <i className="bi bi-exclamation-triangle me-2"></i>

          {error}

          <button
            type="button"
            className="btn-close"
            onClick={() => setError("")}
          ></button>

        </div>

      )}


      {/* =================================================
          STATS
      ================================================= */}

      <div className="row g-4 mb-4">

        <div className="col-xl-3 col-md-6">

          <div className="leave-stat-card">

            <div className="leave-stat-icon total">
              <i className="bi bi-calendar2-week"></i>
            </div>

            <div>
              <p>Total Applications</p>
              <h5>{stats.total}</h5>
            </div>

          </div>

        </div>


        <div className="col-xl-3 col-md-6">

          <div className="leave-stat-card">

            <div className="leave-stat-icon pending">
              <i className="bi bi-hourglass-split"></i>
            </div>

            <div>
              <p>Pending</p>
              <h5>{stats.pending}</h5>
            </div>

          </div>

        </div>


        <div className="col-xl-3 col-md-6">

          <div className="leave-stat-card">

            <div className="leave-stat-icon approved">
              <i className="bi bi-check-circle"></i>
            </div>

            <div>
              <p>Approved</p>
              <h5>{stats.approved}</h5>
            </div>

          </div>

        </div>


        <div className="col-xl-3 col-md-6">

          <div className="leave-stat-card">

            <div className="leave-stat-icon rejected">
              <i className="bi bi-x-circle"></i>
            </div>

            <div>
              <p>Rejected</p>
              <h5>{stats.rejected}</h5>
            </div>

          </div>

        </div>

      </div>


      {/* =================================================
          FILTER CARD
      ================================================= */}

      <div className="card leave-filter-card mb-4">

        <div className="card-body">

          <div className="row g-3">

            <div className="col-xl-4 col-lg-6">

              <label className="form-label">
                Search
              </label>

              <div className="leave-search">

                <i className="bi bi-search"></i>

                <input
                  type="text"
                  className="form-control"
                  placeholder="Search staff, employee ID, reason..."
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                />

              </div>

            </div>


            <div className="col-xl-2 col-lg-3 col-md-6">

              <label className="form-label">
                Staff
              </label>

              <select
                className="form-select"
                value={staffFilter}
                onChange={(event) =>
                  setStaffFilter(
                    event.target.value
                  )
                }
              >

                <option value="">
                  All Staff
                </option>

                {staffList.map((staff) => (

                  <option
                    key={staff.id}
                    value={staff.id}
                  >
                    {staff.full_name}
                    {" - "}
                    {staff.employee_id}
                  </option>

                ))}

              </select>

            </div>


            <div className="col-xl-2 col-lg-3 col-md-6">

              <label className="form-label">
                Leave Type
              </label>

              <select
                className="form-select"
                value={leaveTypeFilter}
                onChange={(event) =>
                  setLeaveTypeFilter(
                    event.target.value
                  )
                }
              >

                <option value="">
                  All Types
                </option>

                {LEAVE_TYPES.map((type) => (

                  <option
                    key={type.value}
                    value={type.value}
                  >
                    {type.label}
                  </option>

                ))}

              </select>

            </div>


            <div className="col-xl-2 col-lg-3 col-md-6">

              <label className="form-label">
                Status
              </label>

              <select
                className="form-select"
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(
                    event.target.value
                  )
                }
              >

                <option value="">
                  All Status
                </option>

                {STATUS_OPTIONS.map((status) => (

                  <option
                    key={status.value}
                    value={status.value}
                  >
                    {status.label}
                  </option>

                ))}

              </select>

            </div>


            <div className="col-xl-2 col-lg-3 col-md-6 d-flex align-items-end">

              <button
                type="button"
                className="btn btn-outline-secondary w-100 mb-0"
                onClick={resetFilters}
              >
                <i className="bi bi-arrow-counterclockwise me-2"></i>
                Reset
              </button>

            </div>

          </div>

        </div>

      </div>


      {/* =================================================
          TABLE
      ================================================= */}

      <div className="card leave-table-card">

        <div className="card-header pb-0">

          <div className="d-flex justify-content-between align-items-center">

            <div>

              <h6 className="mb-1">
                Leave Applications
              </h6>

              <p className="text-sm text-secondary mb-0">
                {leaves.length} application
                {leaves.length !== 1 ? "s" : ""}
              </p>

            </div>

            <button
              type="button"
              className="btn btn-sm btn-outline-primary mb-0"
              onClick={loadLeaves}
              disabled={loading}
            >
              <i className="bi bi-arrow-clockwise me-1"></i>
              Refresh
            </button>

          </div>

        </div>


        <div className="card-body px-0 pb-0">

          {loading ? (

            <div className="leave-loading">

              <div
                className="spinner-border text-primary"
                role="status"
              ></div>

              <p className="mt-3 mb-0 text-secondary">
                Loading leave applications...
              </p>

            </div>

          ) : paginatedLeaves.length === 0 ? (

            <div className="leave-empty">

              <div className="leave-empty-icon">
                <i className="bi bi-calendar-x"></i>
              </div>

              <h6>
                No Leave Applications Found
              </h6>

              <p className="text-secondary text-sm">
                Try changing your filters or
                create a new leave application.
              </p>

              <button
                type="button"
                className="btn bg-gradient-primary btn-sm"
                onClick={openAddModal}
              >
                <i className="bi bi-plus-lg me-2"></i>
                Apply Leave
              </button>

            </div>

          ) : (

            <div className="table-responsive">

              <table className="table align-items-center mb-0">

                <thead>

                  <tr>

                    <th>
                      Staff
                    </th>

                    <th>
                      Leave Type
                    </th>

                    <th>
                      Duration
                    </th>

                    <th>
                      Days
                    </th>

                    <th>
                      Status
                    </th>

                    <th className="text-end">
                      Actions
                    </th>

                  </tr>

                </thead>


                <tbody>

                  {paginatedLeaves.map(
                    (leave) => (

                      <tr key={leave.id}>

                        {/* STAFF */}

                        <td>

                          <div className="leave-staff">

                            <div className="leave-avatar">

                              {leave.staff_name
                                ?.charAt(0)
                                ?.toUpperCase() || "S"}

                            </div>

                            <div>

                              <h6 className="mb-0 text-sm">
                                {leave.staff_name || "-"}
                              </h6>

                              <p className="text-xs text-secondary mb-0">
                                {leave.employee_id || "-"}
                              </p>

                            </div>

                          </div>

                        </td>


                        {/* TYPE */}

                        <td>

                          <span className="text-sm font-weight-bold">
                            {leave.leave_type_display ||
                              leave.leave_type}
                          </span>

                        </td>


                        {/* DURATION */}

                        <td>

                          <div>

                            <span className="text-sm">
                              {formatDate(
                                leave.from_date
                              )}
                            </span>

                            <span className="mx-1 text-secondary">
                              →
                            </span>

                            <span className="text-sm">
                              {formatDate(
                                leave.to_date
                              )}
                            </span>

                          </div>

                        </td>


                        {/* DAYS */}

                        <td>

                          <span className="days-badge">
                            {leave.total_days}
                            {" "}
                            {leave.total_days === 1
                              ? "Day"
                              : "Days"}
                          </span>

                        </td>


                        {/* STATUS */}

                        <td>

                          <span
                            className={getStatusClass(
                              leave.status
                            )}
                          >
                            {leave.status_display ||
                              leave.status}
                          </span>

                        </td>


                        {/* ACTIONS */}

                        <td>

                          <div className="leave-actions">

                            <button
                              type="button"
                              className="action-btn view"
                              title="View"
                              onClick={() =>
                                openViewModal(
                                  leave
                                )
                              }
                            >
                              <i className="bi bi-eye"></i>
                            </button>


                            <button
                              type="button"
                              className="action-btn edit"
                              title="Edit"
                              onClick={() =>
                                openEditModal(
                                  leave
                                )
                              }
                            >
                              <i className="bi bi-pencil"></i>
                            </button>


                            <button
                              type="button"
                              className="action-btn delete"
                              title="Delete"
                              onClick={() =>
                                setDeleteId(
                                  leave.id
                                )
                              }
                            >
                              <i className="bi bi-trash"></i>
                            </button>

                          </div>

                        </td>

                      </tr>

                    )
                  )}

                </tbody>

              </table>

            </div>

          )}

        </div>


        {/* =================================================
            PAGINATION
        ================================================= */}

        {!loading &&
          totalPages > 1 && (

            <div className="leave-pagination">

              <button
                type="button"
                className="btn btn-sm btn-outline-secondary mb-0"
                disabled={currentPage === 1}
                onClick={() =>
                  setCurrentPage(
                    (page) => page - 1
                  )
                }
              >
                <i className="bi bi-chevron-left"></i>
              </button>


              <span>
                Page{" "}
                <strong>{currentPage}</strong>
                {" "}of{" "}
                <strong>{totalPages}</strong>
              </span>


              <button
                type="button"
                className="btn btn-sm btn-outline-secondary mb-0"
                disabled={
                  currentPage === totalPages
                }
                onClick={() =>
                  setCurrentPage(
                    (page) => page + 1
                  )
                }
              >
                <i className="bi bi-chevron-right"></i>
              </button>

            </div>

          )}

      </div>


      {/* =================================================
          ADD / EDIT MODAL
      ================================================= */}

      {showModal && (

        <div
          className="leave-modal-backdrop"
          onMouseDown={(event) => {

            if (
              event.target ===
              event.currentTarget
            ) {
              closeModal();
            }

          }}
        >

          <div className="leave-modal">

            <div className="leave-modal-header">

              <div>

                <h5 className="mb-1">
                  {editingLeave
                    ? "Edit Leave Application"
                    : "Apply Staff Leave"}
                </h5>

                <p className="text-sm text-secondary mb-0">
                  Enter leave application details.
                </p>

              </div>

              <button
                type="button"
                className="leave-modal-close"
                onClick={closeModal}
              >
                <i className="bi bi-x-lg"></i>
              </button>

            </div>


            <form onSubmit={handleSubmit}>

              <div className="leave-modal-body">

                {/* ---------------------------------------
                    STAFF & TYPE
                --------------------------------------- */}

                <div className="leave-section-title">

                  <i className="bi bi-person-badge"></i>

                  <span>
                    Leave Details
                  </span>

                </div>


                <div className="row g-3">

                  <div className="col-md-6">

                    <label className="form-label">
                      Staff
                      <span className="required">*</span>
                    </label>

                    <select
                      name="staff"
                      className={`form-select ${
                        formErrors.staff
                          ? "is-invalid"
                          : ""
                      }`}
                      value={formData.staff}
                      onChange={handleChange}
                      disabled={
                        staffLoading
                      }
                    >

                      <option value="">
                        {staffLoading
                          ? "Loading staff..."
                          : "Select Staff"}
                      </option>

                      {staffList.map(
                        (staff) => (

                          <option
                            key={staff.id}
                            value={staff.id}
                          >
                            {staff.full_name}
                            {" - "}
                            {staff.employee_id}
                          </option>

                        )
                      )}

                    </select>

                    {formErrors.staff && (
                      <div className="invalid-feedback">
                        {formErrors.staff}
                      </div>
                    )}

                  </div>


                  <div className="col-md-6">

                    <label className="form-label">
                      Leave Type
                      <span className="required">*</span>
                    </label>

                    <select
                      name="leave_type"
                      className={`form-select ${
                        formErrors.leave_type
                          ? "is-invalid"
                          : ""
                      }`}
                      value={
                        formData.leave_type
                      }
                      onChange={handleChange}
                    >

                      {LEAVE_TYPES.map(
                        (type) => (

                          <option
                            key={type.value}
                            value={type.value}
                          >
                            {type.label}
                          </option>

                        )
                      )}

                    </select>

                    {formErrors.leave_type && (
                      <div className="invalid-feedback">
                        {formErrors.leave_type}
                      </div>
                    )}

                  </div>


                  {/* -------------------------------------
                      DATES
                  ------------------------------------- */}

                  <div className="col-md-5">

                    <label className="form-label">
                      From Date
                      <span className="required">*</span>
                    </label>

                    <input
                      type="date"
                      name="from_date"
                      className={`form-control ${
                        formErrors.from_date
                          ? "is-invalid"
                          : ""
                      }`}
                      value={
                        formData.from_date
                      }
                      onChange={handleChange}
                    />

                    {formErrors.from_date && (
                      <div className="invalid-feedback">
                        {formErrors.from_date}
                      </div>
                    )}

                  </div>


                  <div className="col-md-5">

                    <label className="form-label">
                      To Date
                      <span className="required">*</span>
                    </label>

                    <input
                      type="date"
                      name="to_date"
                      className={`form-control ${
                        formErrors.to_date
                          ? "is-invalid"
                          : ""
                      }`}
                      value={
                        formData.to_date
                      }
                      onChange={handleChange}
                    />

                    {formErrors.to_date && (
                      <div className="invalid-feedback">
                        {formErrors.to_date}
                      </div>
                    )}

                  </div>


                  <div className="col-md-2">

                    <label className="form-label">
                      Days
                    </label>

                    <div className="leave-days-preview">

                      {calculateDays(
                        formData.from_date,
                        formData.to_date
                      ) || 0}

                    </div>

                  </div>


                  {/* -------------------------------------
                      REASON
                  ------------------------------------- */}

                  <div className="col-12">

                    <label className="form-label">
                      Reason
                      <span className="required">*</span>
                    </label>

                    <textarea
                      name="reason"
                      rows="3"
                      className={`form-control ${
                        formErrors.reason
                          ? "is-invalid"
                          : ""
                      }`}
                      placeholder="Enter reason for leave..."
                      value={
                        formData.reason
                      }
                      onChange={handleChange}
                    ></textarea>

                    {formErrors.reason && (
                      <div className="invalid-feedback">
                        {formErrors.reason}
                      </div>
                    )}

                  </div>


                  {/* -------------------------------------
                      STATUS
                  ------------------------------------- */}

                  <div className="col-md-6">

                    <label className="form-label">
                      Status
                    </label>

                    <select
                      name="status"
                      className="form-select"
                      value={
                        formData.status
                      }
                      onChange={handleChange}
                    >

                      {STATUS_OPTIONS.map(
                        (status) => (

                          <option
                            key={status.value}
                            value={status.value}
                          >
                            {status.label}
                          </option>

                        )
                      )}

                    </select>

                  </div>


                  <div className="col-md-6">

                    <label className="form-label">
                      Approved / Reviewed By
                    </label>

                    <select
                      name="approved_by"
                      className={`form-select ${
                        formErrors.approved_by
                          ? "is-invalid"
                          : ""
                      }`}
                      value={
                        formData.approved_by
                      }
                      onChange={handleChange}
                    >

                      <option value="">
                        Select Staff
                      </option>

                      {staffList.map(
                        (staff) => (

                          <option
                            key={staff.id}
                            value={staff.id}
                          >
                            {staff.full_name}
                            {" - "}
                            {staff.employee_id}
                          </option>

                        )
                      )}

                    </select>

                    {formErrors.approved_by && (
                      <div className="invalid-feedback">
                        {formErrors.approved_by}
                      </div>
                    )}

                  </div>


                  {/* -------------------------------------
                      APPROVAL REMARKS
                  ------------------------------------- */}

                  <div className="col-12">

                    <label className="form-label">
                      Approval Remarks
                    </label>

                    <textarea
                      name="approval_remarks"
                      rows="2"
                      className="form-control"
                      placeholder="Enter approval/rejection remarks..."
                      value={
                        formData.approval_remarks
                      }
                      onChange={handleChange}
                    ></textarea>

                  </div>


                  {/* -------------------------------------
                      GENERAL REMARKS
                  ------------------------------------- */}

                  <div className="col-12">

                    <label className="form-label">
                      Remarks
                    </label>

                    <textarea
                      name="remarks"
                      rows="2"
                      className="form-control"
                      placeholder="Additional remarks..."
                      value={
                        formData.remarks
                      }
                      onChange={handleChange}
                    ></textarea>

                  </div>

                </div>

              </div>


              {/* -----------------------------------------
                  FOOTER
              ----------------------------------------- */}

              <div className="leave-modal-footer">

                <button
                  type="button"
                  className="btn btn-light mb-0"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="btn bg-gradient-primary mb-0"
                  disabled={saving}
                >

                  {saving ? (

                    <>
                      <span
                        className="spinner-border spinner-border-sm me-2"
                        role="status"
                      ></span>

                      Saving...
                    </>

                  ) : (

                    <>
                      <i className="bi bi-check-lg me-2"></i>

                      {editingLeave
                        ? "Update Leave"
                        : "Apply Leave"}
                    </>

                  )}

                </button>

              </div>

            </form>

          </div>

        </div>

      )}


      {/* =================================================
          VIEW MODAL
      ================================================= */}

      {showViewModal &&
        viewingLeave && (

          <div
            className="leave-modal-backdrop"
            onMouseDown={(event) => {

              if (
                event.target ===
                event.currentTarget
              ) {
                closeViewModal();
              }

            }}
          >

            <div className="leave-modal leave-view-modal">

              <div className="leave-modal-header">

                <div>

                  <h5 className="mb-1">
                    Leave Application
                  </h5>

                  <p className="text-sm text-secondary mb-0">
                    Complete leave application details.
                  </p>

                </div>

                <button
                  type="button"
                  className="leave-modal-close"
                  onClick={closeViewModal}
                >
                  <i className="bi bi-x-lg"></i>
                </button>

              </div>


              <div className="leave-modal-body">

                <div className="leave-view-profile">

                  <div className="leave-view-avatar">
                    {viewingLeave.staff_name
                      ?.charAt(0)
                      ?.toUpperCase() || "S"}
                  </div>

                  <div>

                    <h5 className="mb-1">
                      {viewingLeave.staff_name}
                    </h5>

                    <p className="text-sm text-secondary mb-0">
                      {viewingLeave.employee_id}
                    </p>

                  </div>

                </div>


                <div className="row g-3 mt-2">

                  <div className="col-md-6">

                    <div className="leave-detail-box">

                      <span>
                        Leave Type
                      </span>

                      <strong>
                        {viewingLeave.leave_type_display}
                      </strong>

                    </div>

                  </div>


                  <div className="col-md-6">

                    <div className="leave-detail-box">

                      <span>
                        Status
                      </span>

                      <strong>
                        <span
                          className={getStatusClass(
                            viewingLeave.status
                          )}
                        >
                          {viewingLeave.status_display}
                        </span>
                      </strong>

                    </div>

                  </div>


                  <div className="col-md-4">

                    <div className="leave-detail-box">

                      <span>
                        From Date
                      </span>

                      <strong>
                        {formatDate(
                          viewingLeave.from_date
                        )}
                      </strong>

                    </div>

                  </div>


                  <div className="col-md-4">

                    <div className="leave-detail-box">

                      <span>
                        To Date
                      </span>

                      <strong>
                        {formatDate(
                          viewingLeave.to_date
                        )}
                      </strong>

                    </div>

                  </div>


                  <div className="col-md-4">

                    <div className="leave-detail-box">

                      <span>
                        Total Days
                      </span>

                      <strong>
                        {viewingLeave.total_days}
                      </strong>

                    </div>

                  </div>


                  <div className="col-12">

                    <div className="leave-detail-box">

                      <span>
                        Reason
                      </span>

                      <strong className="normal-text">
                        {viewingLeave.reason ||
                          "-"}

                      </strong>

                    </div>

                  </div>


                  <div className="col-md-6">

                    <div className="leave-detail-box">

                      <span>
                        Reviewed By
                      </span>

                      <strong>
                        {viewingLeave.approved_by_name ||
                          "-"}
                      </strong>

                    </div>

                  </div>


                  <div className="col-md-6">

                    <div className="leave-detail-box">

                      <span>
                        Created
                      </span>

                      <strong>
                        {formatDate(
                          viewingLeave.created_at?.split(
                            "T"
                          )[0]
                        )}
                      </strong>

                    </div>

                  </div>


                  <div className="col-12">

                    <div className="leave-detail-box">

                      <span>
                        Approval Remarks
                      </span>

                      <strong className="normal-text">
                        {viewingLeave.approval_remarks ||
                          "-"}
                      </strong>

                    </div>

                  </div>


                  <div className="col-12">

                    <div className="leave-detail-box">

                      <span>
                        Remarks
                      </span>

                      <strong className="normal-text">
                        {viewingLeave.remarks ||
                          "-"}
                      </strong>

                    </div>

                  </div>

                </div>

              </div>


              <div className="leave-modal-footer">

                <button
                  type="button"
                  className="btn btn-light mb-0"
                  onClick={closeViewModal}
                >
                  Close
                </button>

                <button
                  type="button"
                  className="btn bg-gradient-primary mb-0"
                  onClick={() => {

                    closeViewModal();

                    openEditModal(
                      viewingLeave
                    );

                  }}
                >
                  <i className="bi bi-pencil me-2"></i>
                  Edit
                </button>

              </div>

            </div>

          </div>

        )}


      {/* =================================================
          DELETE MODAL
      ================================================= */}

      {deleteId && (

        <div className="leave-modal-backdrop">

          <div className="leave-delete-modal">

            <div className="delete-icon">

              <i className="bi bi-trash3"></i>

            </div>

            <h5>
              Delete Leave Application?
            </h5>

            <p className="text-secondary text-sm">
              This action cannot be undone.
              Are you sure you want to delete
              this leave application?
            </p>

            <div className="delete-actions">

              <button
                type="button"
                className="btn btn-light mb-0"
                onClick={() =>
                  setDeleteId(null)
                }
                disabled={deleting}
              >
                Cancel
              </button>

              <button
                type="button"
                className="btn btn-danger mb-0"
                onClick={confirmDelete}
                disabled={deleting}
              >

                {deleting ? (

                  <>
                    <span
                      className="spinner-border spinner-border-sm me-2"
                    ></span>
                    Deleting...
                  </>

                ) : (

                  <>
                    <i className="bi bi-trash me-2"></i>
                    Delete
                  </>

                )}

              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}


export default StaffLeave;