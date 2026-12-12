import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  getDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  updateDepartmentStatus,
} from "../../../services/departments";


const initialForm = {
  name: "",
  code: "",
  description: "",
  head_name: "",
  status: "active",
};


function Departments() {
  const [departments, setDepartments] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [deleting, setDeleting] =
    useState(false);

  const [changingStatus, setChangingStatus] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const [search, setSearch] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState("all");

  const [showModal, setShowModal] =
    useState(false);

  const [showViewModal, setShowViewModal] =
    useState(false);

  const [showDeleteModal, setShowDeleteModal] =
    useState(false);

  const [editingDepartment, setEditingDepartment] =
    useState(null);

  const [viewingDepartment, setViewingDepartment] =
    useState(null);

  const [deletingDepartment, setDeletingDepartment] =
    useState(null);

  const [form, setForm] =
    useState(initialForm);


  /* =========================
     LOAD DEPARTMENTS
  ========================== */

  const loadDepartments = async () => {
    setLoading(true);
    setError("");

    try {
      const response =
        await getDepartments();

      setDepartments(
        response?.data || []
      );
    } catch (err) {
      console.error(err);

      setError(
        err.message ||
          "Failed to load departments."
      );
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    loadDepartments();
  }, []);


  /* =========================
     ALERT AUTO CLEAR
  ========================== */

  useEffect(() => {
    if (!success) return;

    const timer =
      setTimeout(() => {
        setSuccess("");
      }, 4000);

    return () =>
      clearTimeout(timer);
  }, [success]);


  /* =========================
     FILTER
  ========================== */

  const filteredDepartments =
    useMemo(() => {
      const keyword =
        search
          .trim()
          .toLowerCase();

      return departments.filter(
        (department) => {
          const matchesSearch =
            !keyword ||
            department.name
              ?.toLowerCase()
              .includes(keyword) ||
            department.code
              ?.toLowerCase()
              .includes(keyword) ||
            department.head_name
              ?.toLowerCase()
              .includes(keyword);

          const matchesStatus =
            statusFilter === "all" ||
            department.status ===
              statusFilter;

          return (
            matchesSearch &&
            matchesStatus
          );
        }
      );
    }, [
      departments,
      search,
      statusFilter,
    ]);


  /* =========================
     STATS
  ========================== */

  const totalDepartments =
    departments.length;

  const activeDepartments =
    departments.filter(
      (item) =>
        item.status === "active"
    ).length;

  const inactiveDepartments =
    departments.filter(
      (item) =>
        item.status === "inactive"
    ).length;


  /* =========================
     FORM
  ========================== */

  const handleInputChange = (
    event
  ) => {
    const {
      name,
      value,
    } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };


  const openAddModal = () => {
    setEditingDepartment(null);

    setForm(
      initialForm
    );

    setError("");
    setShowModal(true);
  };


  const openEditModal = (
    department
  ) => {
    setEditingDepartment(
      department
    );

    setForm({
      name:
        department.name || "",
      code:
        department.code || "",
      description:
        department.description || "",
      head_name:
        department.head_name || "",
      status:
        department.status || "active",
    });

    setError("");
    setShowModal(true);
  };


  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingDepartment(null);
    setForm(initialForm);
  };


  /* =========================
     VALIDATION
  ========================== */

  const validateForm = () => {
    if (!form.name.trim()) {
      return "Department name is required.";
    }

    if (!form.code.trim()) {
      return "Department code is required.";
    }

    if (
      form.code.trim().length >
      50
    ) {
      return "Department code cannot exceed 50 characters.";
    }

    return null;
  };


  /* =========================
     SAVE
  ========================== */

  const handleSubmit = async (
    event
  ) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const validationError =
      validateForm();

    if (validationError) {
      setError(
        validationError
      );
      return;
    }

    setSaving(true);

    const payload = {
      name:
        form.name.trim(),

      code:
        form.code
          .trim()
          .toUpperCase(),

      description:
        form.description.trim(),

      head_name:
        form.head_name.trim(),

      status:
        form.status,
    };

    try {
      if (editingDepartment) {
        const response =
          await updateDepartment(
            editingDepartment.id,
            payload
          );

        setSuccess(
          response?.message ||
            "Department updated successfully."
        );
      } else {
        const response =
          await createDepartment(
            payload
          );

        setSuccess(
          response?.message ||
            "Department created successfully."
        );
      }

      closeModal();

      await loadDepartments();
    } catch (err) {
      console.error(err);

      setError(
        err.message ||
          "Unable to save department."
      );
    } finally {
      setSaving(false);
    }
  };


  /* =========================
     VIEW
  ========================== */

  const openViewModal = (
    department
  ) => {
    setViewingDepartment(
      department
    );

    setShowViewModal(true);
  };


  const closeViewModal = () => {
    setShowViewModal(false);
    setViewingDepartment(null);
  };


  /* =========================
     DELETE
  ========================== */

  const openDeleteModal = (
    department
  ) => {
    setDeletingDepartment(
      department
    );

    setShowDeleteModal(true);
  };


  const closeDeleteModal = () => {
    if (deleting) return;

    setShowDeleteModal(false);
    setDeletingDepartment(null);
  };


  const handleDelete = async () => {
    if (!deletingDepartment) {
      return;
    }

    setDeleting(true);
    setError("");
    setSuccess("");

    try {
      const response =
        await deleteDepartment(
          deletingDepartment.id
        );

      setSuccess(
        response?.message ||
          "Department deleted successfully."
      );

      closeDeleteModal();

      await loadDepartments();
    } catch (err) {
      console.error(err);

      setError(
        err.message ||
          "Unable to delete department."
      );
    } finally {
      setDeleting(false);
    }
  };


  /* =========================
     STATUS
  ========================== */

  const handleStatusChange =
    async (
      department
    ) => {
      const newStatus =
        department.status ===
        "active"
          ? "inactive"
          : "active";

      setChangingStatus(true);
      setError("");
      setSuccess("");

      try {
        const response =
          await updateDepartmentStatus(
            department.id,
            newStatus
          );

        setSuccess(
          response?.message ||
            "Department status updated successfully."
        );

        await loadDepartments();
      } catch (err) {
        console.error(err);

        setError(
          err.message ||
            "Unable to update department status."
        );
      } finally {
        setChangingStatus(false);
      }
    };


  return (
    <>
      {/* PAGE HEADER */}

      <div className="row">
        <div className="col-12">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">

            <div>
              <h4 className="font-weight-bolder mb-1">
                Departments
              </h4>

              <p className="text-sm text-secondary mb-0">
                Manage school departments,
                department heads and status.
              </p>
            </div>

            <button
              type="button"
              className="btn bg-gradient-primary mb-0"
              onClick={openAddModal}
            >
              <i className="bi bi-plus-lg me-2"></i>
              Add Department
            </button>

          </div>
        </div>
      </div>


      {/* ALERTS */}

      {success && (
        <div
          className="alert alert-success alert-dismissible fade show text-white"
          role="alert"
        >
          <i className="bi bi-check-circle me-2"></i>

          {success}

          <button
            type="button"
            className="btn-close"
            onClick={() =>
              setSuccess("")
            }
          ></button>
        </div>
      )}


      {error && (
        <div
          className="alert alert-danger alert-dismissible fade show"
          role="alert"
        >
          <i className="bi bi-exclamation-triangle me-2"></i>

          {error}

          <button
            type="button"
            className="btn-close"
            onClick={() =>
              setError("")
            }
          ></button>
        </div>
      )}


      {/* STAT CARDS */}

      <div className="row mb-4">

        <div className="col-xl-4 col-sm-6 mb-xl-0 mb-4">
          <div className="card">
            <div className="card-body p-3">
              <div className="row">

                <div className="col-8">
                  <div className="numbers">
                    <p className="text-sm mb-0 text-capitalize font-weight-bold">
                      Total Departments
                    </p>

                    <h5 className="font-weight-bolder mb-0">
                      {totalDepartments}
                    </h5>
                  </div>
                </div>

                <div className="col-4 text-end">
                  <div className="icon icon-shape bg-gradient-primary shadow text-center border-radius-md">
                    <i className="bi bi-building text-lg opacity-10"></i>
                  </div>
                </div>

              </div>
            </div>
          </div>
        </div>


        <div className="col-xl-4 col-sm-6 mb-xl-0 mb-4">
          <div className="card">
            <div className="card-body p-3">
              <div className="row">

                <div className="col-8">
                  <div className="numbers">
                    <p className="text-sm mb-0 text-capitalize font-weight-bold">
                      Active Departments
                    </p>

                    <h5 className="font-weight-bolder mb-0">
                      {activeDepartments}
                    </h5>
                  </div>
                </div>

                <div className="col-4 text-end">
                  <div className="icon icon-shape bg-gradient-success shadow text-center border-radius-md">
                    <i className="bi bi-check-circle text-lg opacity-10"></i>
                  </div>
                </div>

              </div>
            </div>
          </div>
        </div>


        <div className="col-xl-4 col-sm-6">
          <div className="card">
            <div className="card-body p-3">
              <div className="row">

                <div className="col-8">
                  <div className="numbers">
                    <p className="text-sm mb-0 text-capitalize font-weight-bold">
                      Inactive Departments
                    </p>

                    <h5 className="font-weight-bolder mb-0">
                      {inactiveDepartments}
                    </h5>
                  </div>
                </div>

                <div className="col-4 text-end">
                  <div className="icon icon-shape bg-gradient-secondary shadow text-center border-radius-md">
                    <i className="bi bi-pause-circle text-lg opacity-10"></i>
                  </div>
                </div>

              </div>
            </div>
          </div>
        </div>

      </div>


      {/* MAIN CARD */}

      <div className="card">

        <div className="card-header pb-0">
          <div className="d-flex flex-column flex-md-row justify-content-between gap-3">

            <div>
              <h6 className="mb-1">
                Department List
              </h6>

              <p className="text-sm text-secondary mb-0">
                {filteredDepartments.length} department
                {filteredDepartments.length !== 1
                  ? "s"
                  : ""} found
              </p>
            </div>


            {/* SEARCH */}

            <div className="d-flex flex-column flex-sm-row gap-2">

              <div className="input-group">
                <span className="input-group-text">
                  <i className="bi bi-search"></i>
                </span>

                <input
                  type="text"
                  className="form-control"
                  placeholder="Search department..."
                  value={search}
                  onChange={(event) =>
                    setSearch(
                      event.target.value
                    )
                  }
                />
              </div>


              <select
                className="form-select"
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(
                    event.target.value
                  )
                }
              >
                <option value="all">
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
        </div>


        <div className="card-body px-0 pt-0">

          {loading ? (
            <div className="text-center py-6">
              <div
                className="spinner-border text-primary"
                role="status"
              ></div>

              <p className="text-sm text-secondary mt-3 mb-0">
                Loading departments...
              </p>
            </div>
          ) : filteredDepartments.length === 0 ? (

            <div className="text-center py-6 px-3">

              <div className="icon icon-shape icon-lg bg-gradient-primary shadow text-center border-radius-lg mx-auto mb-3">
                <i className="bi bi-building text-white text-lg"></i>
              </div>

              <h6>
                No departments found
              </h6>

              <p className="text-sm text-secondary mb-3">
                {search ||
                statusFilter !== "all"
                  ? "Try changing your search or filter."
                  : "Create your first department to get started."}
              </p>

              {!search &&
                statusFilter ===
                  "all" && (
                  <button
                    type="button"
                    className="btn bg-gradient-primary btn-sm"
                    onClick={
                      openAddModal
                    }
                  >
                    <i className="bi bi-plus-lg me-2"></i>
                    Add Department
                  </button>
                )}

            </div>

          ) : (

            <div className="table-responsive p-0">

              <table className="table align-items-center mb-0">

                <thead>
                  <tr>

                    <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                      Department
                    </th>

                    <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                      Code
                    </th>

                    <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                      Department Head
                    </th>

                    <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                      Status
                    </th>

                    <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7 text-center">
                      Actions
                    </th>

                  </tr>
                </thead>


                <tbody>

                  {filteredDepartments.map(
                    (department) => (
                      <tr
                        key={
                          department.id
                        }
                      >

                        <td>
                          <div className="d-flex px-3 py-1">

                            <div>
                              <div className="icon icon-shape icon-sm bg-gradient-primary shadow text-center border-radius-md">
                                <i className="bi bi-building text-white"></i>
                              </div>
                            </div>

                            <div className="d-flex flex-column justify-content-center ms-3">

                              <h6 className="mb-0 text-sm">
                                {
                                  department.name
                                }
                              </h6>

                              <p className="text-xs text-secondary mb-0">
                                {department.description ||
                                  "No description"}
                              </p>

                            </div>

                          </div>
                        </td>


                        <td>
                          <span className="badge badge-sm bg-gradient-info">
                            {
                              department.code
                            }
                          </span>
                        </td>


                        <td>
                          <p className="text-sm font-weight-bold mb-0">
                            {department.head_name ||
                              "Not assigned"}
                          </p>
                        </td>


                        <td>
                          <button
                            type="button"
                            className={`badge border-0 badge-sm ${
                              department.status ===
                              "active"
                                ? "bg-gradient-success"
                                : "bg-gradient-secondary"
                            }`}
                            onClick={() =>
                              handleStatusChange(
                                department
                              )
                            }
                            disabled={
                              changingStatus
                            }
                          >
                            {department.status ===
                            "active"
                              ? "Active"
                              : "Inactive"}
                          </button>
                        </td>


                        <td className="align-middle text-center">

                          <div className="d-flex justify-content-center gap-2">

                            <button
                              type="button"
                              className="btn btn-link text-info p-2 mb-0"
                              title="View"
                              onClick={() =>
                                openViewModal(
                                  department
                                )
                              }
                            >
                              <i className="bi bi-eye"></i>
                            </button>


                            <button
                              type="button"
                              className="btn btn-link text-primary p-2 mb-0"
                              title="Edit"
                              onClick={() =>
                                openEditModal(
                                  department
                                )
                              }
                            >
                              <i className="bi bi-pencil-square"></i>
                            </button>


                            <button
                              type="button"
                              className="btn btn-link text-danger p-2 mb-0"
                              title="Delete"
                              onClick={() =>
                                openDeleteModal(
                                  department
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
      </div>


      {/* ADD / EDIT MODAL */}

      {showModal && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          role="dialog"
          style={{
            backgroundColor:
              "rgba(0,0,0,0.5)",
          }}
        >
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content">

              <div className="modal-header">
                <h5 className="modal-title">
                  {editingDepartment
                    ? "Edit Department"
                    : "Add Department"}
                </h5>

                <button
                  type="button"
                  className="btn-close"
                  onClick={
                    closeModal
                  }
                  disabled={saving}
                ></button>
              </div>


              <form
                onSubmit={
                  handleSubmit
                }
              >

                <div className="modal-body">

                  <div className="row">

                    <div className="col-md-8 mb-3">
                      <label className="form-label text-sm font-weight-bold">
                        Department Name
                        <span className="text-danger">
                          *
                        </span>
                      </label>

                      <input
                        type="text"
                        name="name"
                        className="form-control"
                        placeholder="e.g. Science Department"
                        value={
                          form.name
                        }
                        onChange={
                          handleInputChange
                        }
                        maxLength="150"
                      />
                    </div>


                    <div className="col-md-4 mb-3">
                      <label className="form-label text-sm font-weight-bold">
                        Department Code
                        <span className="text-danger">
                          *
                        </span>
                      </label>

                      <input
                        type="text"
                        name="code"
                        className="form-control"
                        placeholder="e.g. SCI"
                        value={
                          form.code
                        }
                        onChange={
                          handleInputChange
                        }
                        maxLength="50"
                      />
                    </div>


                    <div className="col-md-6 mb-3">
                      <label className="form-label text-sm font-weight-bold">
                        Department Head
                      </label>

                      <input
                        type="text"
                        name="head_name"
                        className="form-control"
                        placeholder="Enter department head name"
                        value={
                          form.head_name
                        }
                        onChange={
                          handleInputChange
                        }
                        maxLength="150"
                      />
                    </div>


                    <div className="col-md-6 mb-3">
                      <label className="form-label text-sm font-weight-bold">
                        Status
                      </label>

                      <select
                        name="status"
                        className="form-select"
                        value={
                          form.status
                        }
                        onChange={
                          handleInputChange
                        }
                      >
                        <option value="active">
                          Active
                        </option>

                        <option value="inactive">
                          Inactive
                        </option>
                      </select>
                    </div>


                    <div className="col-12 mb-3">
                      <label className="form-label text-sm font-weight-bold">
                        Description
                      </label>

                      <textarea
                        name="description"
                        className="form-control"
                        rows="4"
                        placeholder="Enter department description"
                        value={
                          form.description
                        }
                        onChange={
                          handleInputChange
                        }
                      ></textarea>
                    </div>

                  </div>

                </div>


                <div className="modal-footer">

                  <button
                    type="button"
                    className="btn btn-light"
                    onClick={
                      closeModal
                    }
                    disabled={
                      saving
                    }
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="btn bg-gradient-primary"
                    disabled={
                      saving
                    }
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

                        {editingDepartment
                          ? "Update Department"
                          : "Save Department"}
                      </>
                    )}
                  </button>

                </div>

              </form>

            </div>
          </div>
        </div>
      )}


      {/* VIEW MODAL */}

      {showViewModal &&
        viewingDepartment && (
          <div
            className="modal fade show d-block"
            tabIndex="-1"
            style={{
              backgroundColor:
                "rgba(0,0,0,0.5)",
            }}
          >
            <div className="modal-dialog modal-dialog-centered">

              <div className="modal-content">

                <div className="modal-header">

                  <h5 className="modal-title">
                    Department Details
                  </h5>

                  <button
                    type="button"
                    className="btn-close"
                    onClick={
                      closeViewModal
                    }
                  ></button>

                </div>


                <div className="modal-body">

                  <div className="text-center mb-4">

                    <div className="icon icon-shape icon-lg bg-gradient-primary shadow text-center border-radius-lg mx-auto mb-3">
                      <i className="bi bi-building text-white text-lg"></i>
                    </div>

                    <h5 className="mb-1">
                      {
                        viewingDepartment.name
                      }
                    </h5>

                    <span className="badge bg-gradient-info">
                      {
                        viewingDepartment.code
                      }
                    </span>

                  </div>


                  <div className="row">

                    <div className="col-6 mb-3">
                      <small className="text-secondary d-block">
                        Department Head
                      </small>

                      <strong className="text-sm">
                        {viewingDepartment.head_name ||
                          "Not assigned"}
                      </strong>
                    </div>


                    <div className="col-6 mb-3">
                      <small className="text-secondary d-block">
                        Status
                      </small>

                      <span
                        className={`badge badge-sm ${
                          viewingDepartment.status ===
                          "active"
                            ? "bg-gradient-success"
                            : "bg-gradient-secondary"
                        }`}
                      >
                        {viewingDepartment.status ===
                        "active"
                          ? "Active"
                          : "Inactive"}
                      </span>
                    </div>


                    <div className="col-12">
                      <small className="text-secondary d-block mb-1">
                        Description
                      </small>

                      <p className="text-sm mb-0">
                        {viewingDepartment.description ||
                          "No description available."}
                      </p>
                    </div>

                  </div>

                </div>


                <div className="modal-footer">

                  <button
                    type="button"
                    className="btn btn-light"
                    onClick={
                      closeViewModal
                    }
                  >
                    Close
                  </button>

                  <button
                    type="button"
                    className="btn bg-gradient-primary"
                    onClick={() => {
                      closeViewModal();

                      openEditModal(
                        viewingDepartment
                      );
                    }}
                  >
                    <i className="bi bi-pencil-square me-2"></i>
                    Edit
                  </button>

                </div>

              </div>

            </div>
          </div>
        )}


      {/* DELETE MODAL */}

      {showDeleteModal &&
        deletingDepartment && (
          <div
            className="modal fade show d-block"
            tabIndex="-1"
            style={{
              backgroundColor:
                "rgba(0,0,0,0.5)",
            }}
          >
            <div className="modal-dialog modal-dialog-centered">

              <div className="modal-content">

                <div className="modal-header">

                  <h5 className="modal-title">
                    Delete Department
                  </h5>

                  <button
                    type="button"
                    className="btn-close"
                    onClick={
                      closeDeleteModal
                    }
                    disabled={
                      deleting
                    }
                  ></button>

                </div>


                <div className="modal-body text-center">

                  <div className="icon icon-shape icon-lg bg-gradient-danger shadow text-center border-radius-lg mx-auto mb-3">
                    <i className="bi bi-trash text-white text-lg"></i>
                  </div>

                  <h6>
                    Delete "
                    {
                      deletingDepartment.name
                    }
                    "?
                  </h6>

                  <p className="text-sm text-secondary mb-0">
                    This action cannot be undone.
                  </p>

                </div>


                <div className="modal-footer justify-content-center">

                  <button
                    type="button"
                    className="btn btn-light"
                    onClick={
                      closeDeleteModal
                    }
                    disabled={
                      deleting
                    }
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    className="btn bg-gradient-danger"
                    onClick={
                      handleDelete
                    }
                    disabled={
                      deleting
                    }
                  >
                    {deleting ? (
                      <>
                        <span
                          className="spinner-border spinner-border-sm me-2"
                          role="status"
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
          </div>
        )}

    </>
  );
}


export default Departments;

