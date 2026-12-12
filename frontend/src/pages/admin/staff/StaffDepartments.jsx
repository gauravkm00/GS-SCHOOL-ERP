import { useEffect, useMemo, useState } from "react";

import {
  createStaffDepartment,
  deleteStaffDepartment,
  getStaffDepartments,
  updateStaffDepartment,
} from "../../../services/staffDepartments";

import "./StaffDepartments.css";


const initialForm = {
  name: "",
  code: "",
  description: "",
  status: "active",
};


function getErrorMessage(error) {
  if (error?.response?.data) {
    const data = error.response.data;

    if (typeof data === "string") {
      return data;
    }

    if (data.detail) {
      return data.detail;
    }

    const firstError = Object.values(data)[0];

    if (Array.isArray(firstError)) {
      return firstError[0];
    }

    if (typeof firstError === "string") {
      return firstError;
    }
  }

  return "Something went wrong. Please try again.";
}


function formatDate(date) {
  if (!date) return "-";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "-";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}


function StatusBadge({ status }) {
  const isActive = status === "active";

  return (
    <span
      className={`staff-department-status ${
        isActive ? "active" : "inactive"
      }`}
    >
      <span className="staff-department-status-dot" />
      {isActive ? "Active" : "Inactive"}
    </span>
  );
}


function DepartmentModal({
  open,
  editingDepartment,
  form,
  setForm,
  saving,
  onClose,
  onSubmit,
}) {
  if (!open) return null;

  const isEdit = Boolean(editingDepartment);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  return (
    <div
      className="staff-department-modal-backdrop"
      onMouseDown={onClose}
    >
      <div
        className="staff-department-modal"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="staff-department-modal-header">
          <div>
            <span className="staff-department-modal-icon">
              <i className="ni ni-building" />
            </span>

            <div>
              <h5>
                {isEdit
                  ? "Edit Department"
                  : "Add Staff Department"}
              </h5>

              <p>
                {isEdit
                  ? "Update department information"
                  : "Create a new staff department"}
              </p>
            </div>
          </div>

          <button
            type="button"
            className="staff-department-close-btn"
            onClick={onClose}
            disabled={saving}
            aria-label="Close"
          >
            <i className="ni ni-fat-remove" />
          </button>
        </div>

        <form onSubmit={onSubmit}>
          <div className="staff-department-modal-body">

            {/* Department Information */}

            <div className="staff-department-section-title">
              <i className="ni ni-collection" />
              <span>Department Information</span>
            </div>

            <div className="staff-department-form-grid">

              <div className="staff-department-field">
                <label>
                  Department Name
                  <span>*</span>
                </label>

                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. Accounts"
                  required
                  autoFocus
                />
              </div>

              <div className="staff-department-field">
                <label>
                  Department Code
                </label>

                <input
                  type="text"
                  name="code"
                  value={form.code}
                  onChange={handleChange}
                  placeholder="e.g. ACC"
                  maxLength={30}
                />

                <small>
                  Code will automatically be saved in uppercase.
                </small>
              </div>

              <div className="staff-department-field full">
                <label>
                  Description
                </label>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Enter department description..."
                  rows="4"
                />
              </div>

              <div className="staff-department-field">
                <label>
                  Status
                </label>

                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                >
                  <option value="active">
                    Active
                  </option>

                  <option value="inactive">
                    Inactive
                  </option>
                </select>
              </div>

            </div>
          </div>

          <div className="staff-department-modal-footer">
            <button
              type="button"
              className="staff-department-btn secondary"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="staff-department-btn primary"
              disabled={saving}
            >
              {saving ? (
                <>
                  <span className="staff-department-spinner" />
                  Saving...
                </>
              ) : (
                <>
                  <i className="ni ni-check-bold" />
                  {isEdit
                    ? "Update Department"
                    : "Save Department"}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}


function ViewDepartmentModal({
  department,
  onClose,
  onEdit,
}) {
  if (!department) return null;

  return (
    <div
      className="staff-department-modal-backdrop"
      onMouseDown={onClose}
    >
      <div
        className="staff-department-view-modal"
        onMouseDown={(event) => event.stopPropagation()}
      >

        <div className="staff-department-view-header">
          <div className="staff-department-view-icon">
            <i className="ni ni-building" />
          </div>

          <div className="staff-department-view-heading">
            <div>
              <h4>{department.name}</h4>

              <StatusBadge status={department.status} />
            </div>

            <p>
              {department.code || "No department code"}
            </p>
          </div>

          <button
            type="button"
            className="staff-department-close-btn"
            onClick={onClose}
            aria-label="Close"
          >
            <i className="ni ni-fat-remove" />
          </button>
        </div>

        <div className="staff-department-view-body">

          <div className="staff-department-info-card">
            <span className="info-icon">
              <i className="ni ni-tag" />
            </span>

            <div>
              <small>Department Code</small>
              <strong>
                {department.code || "-"}
              </strong>
            </div>
          </div>

          <div className="staff-department-info-card">
            <span className="info-icon">
              <i className="ni ni-calendar-grid-58" />
            </span>

            <div>
              <small>Created On</small>
              <strong>
                {formatDate(department.created_at)}
              </strong>
            </div>
          </div>

          <div className="staff-department-description-card">
            <div className="description-title">
              <i className="ni ni-align-left-2" />
              Description
            </div>

            <p>
              {department.description ||
                "No description available."}
            </p>
          </div>

        </div>

        <div className="staff-department-modal-footer">
          <button
            type="button"
            className="staff-department-btn secondary"
            onClick={onClose}
          >
            Close
          </button>

          <button
            type="button"
            className="staff-department-btn primary"
            onClick={() => {
              onClose();
              onEdit(department);
            }}
          >
            <i className="ni ni-settings-gear-65" />
            Edit Department
          </button>
        </div>

      </div>
    </div>
  );
}


function DeleteDepartmentModal({
  department,
  deleting,
  onClose,
  onConfirm,
}) {
  if (!department) return null;

  return (
    <div
      className="staff-department-modal-backdrop"
      onMouseDown={onClose}
    >
      <div
        className="staff-department-delete-modal"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="staff-department-delete-icon">
          <i className="ni ni-fat-remove" />
        </div>

        <h4>Delete Department?</h4>

        <p>
          Are you sure you want to delete{" "}
          <strong>{department.name}</strong>?
        </p>

        <span className="staff-department-warning">
          This action cannot be undone.
        </span>

        <div className="staff-department-delete-actions">
          <button
            type="button"
            className="staff-department-btn secondary"
            onClick={onClose}
            disabled={deleting}
          >
            Cancel
          </button>

          <button
            type="button"
            className="staff-department-btn danger"
            onClick={onConfirm}
            disabled={deleting}
          >
            {deleting ? (
              <>
                <span className="staff-department-spinner" />
                Deleting...
              </>
            ) : (
              <>
                <i className="ni ni-fat-remove" />
                Delete
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}


export default function StaffDepartments() {

  const [departments, setDepartments] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] = useState("");

  const [currentPage, setCurrentPage] = useState(1);

  const [pageSize] = useState(8);

  const [showFormModal, setShowFormModal] =
    useState(false);

  const [editingDepartment, setEditingDepartment] =
    useState(null);

  const [form, setForm] =
    useState({ ...initialForm });

  const [saving, setSaving] = useState(false);

  const [viewDepartment, setViewDepartment] =
    useState(null);

  const [deleteDepartment, setDeleteDepartment] =
    useState(null);

  const [deleting, setDeleting] = useState(false);

  const [successMessage, setSuccessMessage] =
    useState("");


  // =======================================================
  // LOAD DEPARTMENTS
  // =======================================================

  const loadDepartments = async () => {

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

      const data = await getStaffDepartments(params);

      setDepartments(
        Array.isArray(data)
          ? data
          : data?.results || []
      );

    } catch (err) {
      console.error(err);

      setError(
        getErrorMessage(err)
      );

    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {

    const timer = setTimeout(() => {
      loadDepartments();
    }, 300);

    return () => clearTimeout(timer);

  }, [search, statusFilter]);


  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter]);


  // =======================================================
  // STATISTICS
  // =======================================================

  const statistics = useMemo(() => {

    const total = departments.length;

    const active = departments.filter(
      (department) =>
        department.status === "active"
    ).length;

    const inactive = departments.filter(
      (department) =>
        department.status === "inactive"
    ).length;

    return {
      total,
      active,
      inactive,
    };

  }, [departments]);


  // =======================================================
  // PAGINATION
  // =======================================================

  const totalPages = Math.max(
    1,
    Math.ceil(
      departments.length / pageSize
    )
  );

  const paginatedDepartments =
    departments.slice(
      (currentPage - 1) * pageSize,
      currentPage * pageSize
    );


  useEffect(() => {

    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }

  }, [currentPage, totalPages]);


  // =======================================================
  // FORM
  // =======================================================

  const resetForm = () => {

    setForm({
      ...initialForm,
    });

    setEditingDepartment(null);
  };


  const openAddModal = () => {

    resetForm();

    setShowFormModal(true);
  };


  const openEditModal = (department) => {

    setEditingDepartment(department);

    setForm({
      name: department.name || "",
      code: department.code || "",
      description:
        department.description || "",
      status:
        department.status || "active",
    });

    setShowFormModal(true);
  };


  const closeFormModal = () => {

    if (saving) return;

    setShowFormModal(false);

    resetForm();
  };


  // =======================================================
  // SUBMIT
  // =======================================================

  const handleSubmit = async (event) => {

    event.preventDefault();

    if (!form.name.trim()) {
      setError(
        "Department name is required."
      );

      return;
    }

    try {

      setSaving(true);
      setError("");

      const payload = {
        name: form.name.trim(),
        code: form.code.trim().toUpperCase(),
        description:
          form.description.trim(),
        status: form.status,
      };

      if (editingDepartment) {

        await updateStaffDepartment(
          editingDepartment.id,
          payload
        );

        setSuccessMessage(
          "Department updated successfully."
        );

      } else {

        await createStaffDepartment(
          payload
        );

        setSuccessMessage(
          "Department created successfully."
        );
      }

      setShowFormModal(false);

      resetForm();

      await loadDepartments();

    } catch (err) {

      console.error(err);

      setError(
        getErrorMessage(err)
      );

    } finally {

      setSaving(false);
    }
  };


  // =======================================================
  // DELETE
  // =======================================================

  const handleDelete = async () => {

    if (!deleteDepartment) return;

    try {

      setDeleting(true);
      setError("");

      await deleteStaffDepartment(
        deleteDepartment.id
      );

      setDeleteDepartment(null);

      setSuccessMessage(
        "Department deleted successfully."
      );

      await loadDepartments();

    } catch (err) {

      console.error(err);

      setError(
        getErrorMessage(err)
      );

    } finally {

      setDeleting(false);
    }
  };


  // =======================================================
  // RESET FILTERS
  // =======================================================

  const resetFilters = () => {

    setSearch("");

    setStatusFilter("");

    setCurrentPage(1);
  };


  // =======================================================
  // SUCCESS MESSAGE
  // =======================================================

  useEffect(() => {

    if (!successMessage) return;

    const timer = setTimeout(() => {
      setSuccessMessage("");
    }, 3500);

    return () => clearTimeout(timer);

  }, [successMessage]);


  return (
    <div className="staff-departments-page">

      {/* ===================================================
          PAGE HEADER
      =================================================== */}

      <div className="staff-department-page-header">

        <div>
          <div className="staff-department-breadcrumb">
            <span>Staff</span>
            <i className="ni ni-bold-right" />
            <span>Departments</span>
          </div>

          <h3>Staff Departments</h3>

          <p>
            Manage departments for teaching and
            non-teaching staff.
          </p>
        </div>

        <button
          type="button"
          className="staff-department-add-btn"
          onClick={openAddModal}
        >
          <i className="ni ni-fat-add" />
          Add Department
        </button>

      </div>


      {/* ===================================================
          SUCCESS
      =================================================== */}

      {successMessage && (
        <div className="staff-department-alert success">
          <i className="ni ni-check-bold" />

          <span>{successMessage}</span>

          <button
            type="button"
            onClick={() => setSuccessMessage("")}
          >
            <i className="ni ni-fat-remove" />
          </button>
        </div>
      )}


      {/* ===================================================
          ERROR
      =================================================== */}

      {error && (
        <div className="staff-department-alert error">
          <i className="ni ni-notification-70" />

          <span>{error}</span>

          <button
            type="button"
            onClick={() => setError("")}
          >
            <i className="ni ni-fat-remove" />
          </button>
        </div>
      )}


      {/* ===================================================
          STAT CARDS
      =================================================== */}

      <div className="staff-department-stat-grid">

        <div className="staff-department-stat-card">

          <div className="stat-content">
            <span>Total Departments</span>

            <h4>{statistics.total}</h4>

            <small>
              Departments found
            </small>
          </div>

          <div className="stat-icon purple">
            <i className="ni ni-building" />
          </div>

        </div>


        <div className="staff-department-stat-card">

          <div className="stat-content">
            <span>Active</span>

            <h4>{statistics.active}</h4>

            <small>
              Currently active
            </small>
          </div>

          <div className="stat-icon green">
            <i className="ni ni-check-bold" />
          </div>

        </div>


        <div className="staff-department-stat-card">

          <div className="stat-content">
            <span>Inactive</span>

            <h4>{statistics.inactive}</h4>

            <small>
              Currently inactive
            </small>
          </div>

          <div className="stat-icon orange">
            <i className="ni ni-time-alarm" />
          </div>

        </div>

      </div>


      {/* ===================================================
          FILTERS
      =================================================== */}

      <div className="staff-department-filter-card">

        <div className="staff-department-filter-title">
          <div>
            <i className="ni ni-settings-gear-65" />

            <div>
              <h6>Department Filters</h6>
              <span>
                Search and filter departments
              </span>
            </div>
          </div>

          {(search || statusFilter) && (
            <button
              type="button"
              className="staff-department-reset-btn"
              onClick={resetFilters}
            >
              <i className="ni ni-refresh-02" />
              Reset Filters
            </button>
          )}
        </div>


        <div className="staff-department-filter-grid">

          <div className="staff-department-search">
            <i className="ni ni-zoom-split-in" />

            <input
              type="text"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search by name, code or description..."
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                <i className="ni ni-fat-remove" />
              </button>
            )}
          </div>


          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value)
            }
            className="staff-department-filter-select"
          >
            <option value="">
              All Status
            </option>

            <option value="active">
              Active
            </option>

            <option value="inactive">
              Inactive
            </option>
          </select>

        </div>

      </div>


      {/* ===================================================
          TABLE
      =================================================== */}

      <div className="staff-department-table-card">

        <div className="staff-department-table-header">

          <div>
            <h5>Departments</h5>

            <p>
              {departments.length} department
              {departments.length !== 1 ? "s" : ""}
            </p>
          </div>

          <button
            type="button"
            className="staff-department-refresh-btn"
            onClick={loadDepartments}
            disabled={loading}
          >
            <i
              className={
                loading
                  ? "ni ni-curved-next staff-department-spin"
                  : "ni ni-curved-next"
              }
            />
            Refresh
          </button>

        </div>


        {loading ? (

          <div className="staff-department-state">
            <div className="staff-department-loader" />

            <h6>Loading departments...</h6>

            <p>
              Please wait while departments are loaded.
            </p>
          </div>

        ) : paginatedDepartments.length === 0 ? (

          <div className="staff-department-state empty">

            <div className="staff-department-empty-icon">
              <i className="ni ni-building" />
            </div>

            <h6>
              No departments found
            </h6>

            <p>
              {search || statusFilter
                ? "Try changing your filters."
                : "Start by adding your first staff department."}
            </p>

            {!search && !statusFilter && (
              <button
                type="button"
                className="staff-department-btn primary"
                onClick={openAddModal}
              >
                <i className="ni ni-fat-add" />
                Add Department
              </button>
            )}

          </div>

        ) : (

          <>
            <div className="staff-department-table-wrapper">

              <table className="staff-department-table">

                <thead>
                  <tr>
                    <th>#</th>
                    <th>Department</th>
                    <th>Code</th>
                    <th>Description</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th className="text-right">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody>

                  {paginatedDepartments.map(
                    (department, index) => {

                      const serialNumber =
                        (currentPage - 1) *
                          pageSize +
                        index +
                        1;

                      return (
                        <tr key={department.id}>

                          <td>
                            <span className="row-number">
                              {serialNumber}
                            </span>
                          </td>

                          <td>
                            <div className="department-name-cell">

                              <div className="department-avatar">
                                <i className="ni ni-building" />
                              </div>

                              <div>
                                <strong>
                                  {department.name}
                                </strong>

                                <small>
                                  Staff Department
                                </small>
                              </div>

                            </div>
                          </td>

                          <td>
                            {department.code ? (
                              <span className="department-code">
                                {department.code}
                              </span>
                            ) : (
                              <span className="muted">
                                —
                              </span>
                            )}
                          </td>

                          <td>
                            <span className="description-text">
                              {department.description ||
                                "No description"}
                            </span>
                          </td>

                          <td>
                            <StatusBadge
                              status={
                                department.status
                              }
                            />
                          </td>

                          <td>
                            <span className="date-text">
                              {formatDate(
                                department.created_at
                              )}
                            </span>
                          </td>

                          <td>

                            <div className="department-actions">

                              <button
                                type="button"
                                className="action-btn view"
                                title="View"
                                onClick={() =>
                                  setViewDepartment(
                                    department
                                  )
                                }
                              >
                                <i className="ni ni-single-copy-04" />
                              </button>

                              <button
                                type="button"
                                className="action-btn edit"
                                title="Edit"
                                onClick={() =>
                                  openEditModal(
                                    department
                                  )
                                }
                              >
                                <i className="ni ni-settings-gear-65" />
                              </button>

                              <button
                                type="button"
                                className="action-btn delete"
                                title="Delete"
                                onClick={() =>
                                  setDeleteDepartment(
                                    department
                                  )
                                }
                              >
                                <i className="ni ni-fat-remove" />
                              </button>

                            </div>

                          </td>

                        </tr>
                      );
                    }
                  )}

                </tbody>

              </table>

            </div>


            {/* =================================================
                PAGINATION
            ================================================= */}

            <div className="staff-department-pagination">

              <span>
                Showing{" "}
                <strong>
                  {departments.length === 0
                    ? 0
                    : (currentPage - 1) *
                        pageSize +
                      1}
                </strong>{" "}
                to{" "}
                <strong>
                  {Math.min(
                    currentPage * pageSize,
                    departments.length
                  )}
                </strong>{" "}
                of{" "}
                <strong>
                  {departments.length}
                </strong>
              </span>


              <div className="pagination-buttons">

                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() =>
                    setCurrentPage(
                      (page) => page - 1
                    )
                  }
                >
                  <i className="ni ni-bold-left" />
                </button>


                {Array.from(
                  { length: totalPages },
                  (_, index) => index + 1
                ).map((page) => (

                  <button
                    key={page}
                    type="button"
                    className={
                      currentPage === page
                        ? "active"
                        : ""
                    }
                    onClick={() =>
                      setCurrentPage(page)
                    }
                  >
                    {page}
                  </button>

                ))}


                <button
                  type="button"
                  disabled={
                    currentPage === totalPages
                  }
                  onClick={() =>
                    setCurrentPage(
                      (page) => page + 1
                    )
                  }
                >
                  <i className="ni ni-bold-right" />
                </button>

              </div>

            </div>
          </>

        )}

      </div>


      {/* =====================================================
          ADD / EDIT MODAL
      ===================================================== */}

      <DepartmentModal
        open={showFormModal}
        editingDepartment={
          editingDepartment
        }
        form={form}
        setForm={setForm}
        saving={saving}
        onClose={closeFormModal}
        onSubmit={handleSubmit}
      />


      {/* =====================================================
          VIEW MODAL
      ===================================================== */}

      <ViewDepartmentModal
        department={viewDepartment}
        onClose={() =>
          setViewDepartment(null)
        }
        onEdit={openEditModal}
      />


      {/* =====================================================
          DELETE MODAL
      ===================================================== */}

      <DeleteDepartmentModal
        department={deleteDepartment}
        deleting={deleting}
        onClose={() =>
          setDeleteDepartment(null)
        }
        onConfirm={handleDelete}
      />

    </div>
  );
}