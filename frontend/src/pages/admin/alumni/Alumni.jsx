import { useEffect, useMemo, useState } from "react";

import {
  createAlumni,
  deleteAlumni,
  getAlumni,
  updateAlumni,
} from "../../../services/alumni";

import { getStudents } from "../../../services/students";


/* =========================================================
   EMPTY FORM
========================================================= */

const EMPTY_FORM = {
  student: "",
  passing_session: "",
  passing_class: "",
  leaving_date: "",
  leaving_reason: "",
  status: "passed_out",

  current_occupation: "",
  organization: "",
  designation: "",

  higher_education: "",
  college_university: "",

  city: "",
  state: "",
  country: "India",

  phone: "",
  email: "",
  linkedin_url: "",
  website_url: "",

  remarks: "",
};


/* =========================================================
   STATUS OPTIONS
========================================================= */

const STATUS_OPTIONS = [
  {
    value: "passed_out",
    label: "Passed Out",
  },
  {
    value: "transferred",
    label: "Transferred",
  },
  {
    value: "left_school",
    label: "Left School",
  },
  {
    value: "inactive",
    label: "Inactive",
  },
];


/* =========================================================
   COMPONENT
========================================================= */

function Alumni() {
  const [alumni, setAlumni] = useState([]);
  const [students, setStudents] = useState([]);

  const [loading, setLoading] = useState(true);
  const [studentsLoading, setStudentsLoading] = useState(true);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [sessionFilter, setSessionFilter] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const [editingAlumni, setEditingAlumni] = useState(null);
  const [selectedAlumni, setSelectedAlumni] = useState(null);
  const [deletingAlumni, setDeletingAlumni] = useState(null);

  const [formData, setFormData] = useState(EMPTY_FORM);

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);

  const ITEMS_PER_PAGE = 10;


  /* =========================================================
     BODY SCROLL LOCK WHEN MODAL IS OPEN
  ========================================================= */

  useEffect(() => {
    const modalOpen =
      showModal ||
      showViewModal ||
      showDeleteModal;

    if (modalOpen) {
      document.body.classList.add("modal-open");
      document.body.style.overflow = "hidden";
    } else {
      document.body.classList.remove("modal-open");
      document.body.style.overflow = "";
    }

    return () => {
      document.body.classList.remove("modal-open");
      document.body.style.overflow = "";
    };
  }, [
    showModal,
    showViewModal,
    showDeleteModal,
  ]);


  /* =========================================================
     LOAD ALUMNI
  ========================================================= */

  const loadAlumni = async () => {
    try {
      setLoading(true);
      setError("");

      const params = {};

      if (search.trim()) {
        params.search = search.trim();
      }

      if (sessionFilter) {
        params.passing_session = sessionFilter;
      }

      if (classFilter) {
        params.passing_class = classFilter;
      }

      if (statusFilter) {
        params.status = statusFilter;
      }

      const response = await getAlumni(params);

      const data =
        Array.isArray(response)
          ? response
          : response?.results ||
            response?.data ||
            [];

      setAlumni(data);

      setCurrentPage((page) => {
        const pages = Math.max(
          1,
          Math.ceil(
            data.length / ITEMS_PER_PAGE
          )
        );

        return Math.min(page, pages);
      });
    } catch (err) {
      console.error(
        "Failed to load alumni:",
        err
      );

      setError(
        err?.response?.data?.detail ||
          "Failed to load alumni."
      );
    } finally {
      setLoading(false);
    }
  };


  /* =========================================================
     LOAD STUDENTS
  ========================================================= */

  const loadStudents = async () => {
    try {
      setStudentsLoading(true);

      const response = await getStudents();

      const data =
        Array.isArray(response)
          ? response
          : response?.results ||
            response?.data ||
            [];

      setStudents(data);
    } catch (err) {
      console.error(
        "Failed to load students:",
        err
      );

      setError(
        err?.response?.data?.detail ||
          "Failed to load students."
      );
    } finally {
      setStudentsLoading(false);
    }
  };


  /* =========================================================
     EFFECTS
  ========================================================= */

  useEffect(() => {
    loadAlumni();
  }, [
    search,
    sessionFilter,
    classFilter,
    statusFilter,
  ]);


  useEffect(() => {
    loadStudents();
  }, []);


  /* =========================================================
     RESET FORM
  ========================================================= */

  const resetForm = () => {
    setFormData({
      ...EMPTY_FORM,
    });

    setEditingAlumni(null);
  };


  /* =========================================================
     CLOSE FORM MODAL
  ========================================================= */

  const closeFormModal = () => {
    if (saving) {
      return;
    }

    setShowModal(false);
    resetForm();
  };


  /* =========================================================
     OPEN ADD
  ========================================================= */

  const handleAdd = () => {
    setError("");
    setSuccess("");

    resetForm();

    setShowModal(true);
  };


  /* =========================================================
     OPEN EDIT
  ========================================================= */

  const handleEdit = (item) => {
    setError("");
    setSuccess("");

    setEditingAlumni(item);

    setFormData({
      student: item.student || "",

      passing_session:
        item.passing_session || "",

      passing_class:
        item.passing_class || "",

      leaving_date:
        item.leaving_date || "",

      leaving_reason:
        item.leaving_reason || "",

      status:
        item.status || "passed_out",

      current_occupation:
        item.current_occupation || "",

      organization:
        item.organization || "",

      designation:
        item.designation || "",

      higher_education:
        item.higher_education || "",

      college_university:
        item.college_university || "",

      city:
        item.city || "",

      state:
        item.state || "",

      country:
        item.country || "India",

      phone:
        item.phone || "",

      email:
        item.email || "",

      linkedin_url:
        item.linkedin_url || "",

      website_url:
        item.website_url || "",

      remarks:
        item.remarks || "",
    });

    setShowModal(true);
  };


  /* =========================================================
     FORM CHANGE
  ========================================================= */

  const handleChange = (event) => {
    const {
      name,
      value,
    } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };


  /* =========================================================
     SUBMIT
  ========================================================= */

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.student) {
      setError("Please select a student.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (editingAlumni) {
        await updateAlumni(
          editingAlumni.id,
          formData
        );

        setSuccess(
          "Alumni profile updated successfully."
        );
      } else {
        await createAlumni(formData);

        setSuccess(
          "Alumni profile created successfully."
        );
      }

      setShowModal(false);
      resetForm();

      await loadAlumni();
    } catch (err) {
      console.error(
        "Failed to save alumni:",
        err
      );

      const detail =
        err?.response?.data?.detail;

      const errors =
        err?.response?.data;

      if (detail) {
        setError(detail);
      } else if (errors) {
        const firstError =
          Object.values(errors)
            .flat()
            .find(Boolean);

        setError(
          firstError ||
            "Failed to save alumni profile."
        );
      } else {
        setError(
          "Failed to save alumni profile."
        );
      }
    } finally {
      setSaving(false);
    }
  };


  /* =========================================================
     VIEW
  ========================================================= */

  const handleView = (item) => {
    setSelectedAlumni(item);
    setShowViewModal(true);
  };


  /* =========================================================
     DELETE
  ========================================================= */

  const handleDeleteClick = (item) => {
    setDeletingAlumni(item);
    setShowDeleteModal(true);
  };


  const closeDeleteModal = () => {
    if (deleting) {
      return;
    }

    setShowDeleteModal(false);
    setDeletingAlumni(null);
  };


  const handleDelete = async () => {
    if (!deletingAlumni) {
      return;
    }

    try {
      setDeleting(true);
      setError("");
      setSuccess("");

      await deleteAlumni(
        deletingAlumni.id
      );

      setSuccess(
        "Alumni profile deleted successfully."
      );

      setShowDeleteModal(false);
      setDeletingAlumni(null);

      await loadAlumni();
    } catch (err) {
      console.error(
        "Failed to delete alumni:",
        err
      );

      setError(
        err?.response?.data?.detail ||
          "Failed to delete alumni profile."
      );
    } finally {
      setDeleting(false);
    }
  };


  /* =========================================================
     CLEAR FILTERS
  ========================================================= */

  const clearFilters = () => {
    setSearch("");
    setSessionFilter("");
    setClassFilter("");
    setStatusFilter("");
    setCurrentPage(1);
  };


  /* =========================================================
     UNIQUE FILTER VALUES
  ========================================================= */

  const sessions = useMemo(() => {
    return [
      ...new Set(
        alumni
          .map(
            (item) =>
              item.passing_session
          )
          .filter(Boolean)
      ),
    ].sort();
  }, [alumni]);


  const classes = useMemo(() => {
    return [
      ...new Set(
        alumni
          .map(
            (item) =>
              item.passing_class
          )
          .filter(Boolean)
      ),
    ].sort();
  }, [alumni]);


  /* =========================================================
     SUMMARY
  ========================================================= */

  const summary = useMemo(() => {
    return {
      total: alumni.length,

      passedOut: alumni.filter(
        (item) =>
          item.status === "passed_out"
      ).length,

      transferred: alumni.filter(
        (item) =>
          item.status === "transferred"
      ).length,

      leftSchool: alumni.filter(
        (item) =>
          item.status === "left_school"
      ).length,
    };
  }, [alumni]);


  /* =========================================================
     PAGINATION
  ========================================================= */

  const totalPages = Math.max(
    1,
    Math.ceil(
      alumni.length /
        ITEMS_PER_PAGE
    )
  );

  const paginatedAlumni =
    alumni.slice(
      (currentPage - 1) *
        ITEMS_PER_PAGE,
      currentPage *
        ITEMS_PER_PAGE
    );


  /* =========================================================
     STATUS BADGE
  ========================================================= */

  const getStatusBadge = (status) => {
    const statusMap = {
      passed_out: {
        className:
          "bg-gradient-success",
        label: "Passed Out",
      },

      transferred: {
        className:
          "bg-gradient-info",
        label: "Transferred",
      },

      left_school: {
        className:
          "bg-gradient-warning",
        label: "Left School",
      },

      inactive: {
        className:
          "bg-gradient-secondary",
        label: "Inactive",
      },
    };

    const current =
      statusMap[status] ||
      statusMap.inactive;

    return (
      <span
        className={`badge ${current.className}`}
      >
        {current.label}
      </span>
    );
  };


  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <>
      {/* =====================================================
          PAGE HEADER
      ===================================================== */}

      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div>
          <h4 className="font-weight-bolder mb-1">
            Alumni
          </h4>

          <p className="text-sm text-secondary mb-0">
            Manage former students and alumni profiles.
          </p>
        </div>

        <button
          type="button"
          className="btn bg-gradient-primary mb-0"
          onClick={handleAdd}
        >
          <i className="bi bi-person-plus-fill me-2" />
          Add Alumni
        </button>
      </div>


      {/* =====================================================
          ALERTS
      ===================================================== */}

      {success && (
        <div
          className="alert alert-success alert-dismissible fade show"
          role="alert"
        >
          <i className="bi bi-check-circle me-2" />

          {success}

          <button
            type="button"
            className="btn-close"
            onClick={() =>
              setSuccess("")
            }
          />
        </div>
      )}


      {error && (
        <div
          className="alert alert-danger alert-dismissible fade show"
          role="alert"
        >
          <i className="bi bi-exclamation-triangle me-2" />

          {error}

          <button
            type="button"
            className="btn-close"
            onClick={() =>
              setError("")
            }
          />
        </div>
      )}


      {/* =====================================================
          SUMMARY CARDS
      ===================================================== */}

      <div className="row mb-4">

        <SummaryCard
          title="Total Alumni"
          value={summary.total}
          icon="bi bi-people-fill"
          gradient="bg-gradient-primary"
        />

        <SummaryCard
          title="Passed Out"
          value={summary.passedOut}
          icon="bi bi-mortarboard-fill"
          gradient="bg-gradient-success"
        />

        <SummaryCard
          title="Transferred"
          value={summary.transferred}
          icon="bi bi-arrow-left-right"
          gradient="bg-gradient-info"
        />

        <SummaryCard
          title="Left School"
          value={summary.leftSchool}
          icon="bi bi-box-arrow-right"
          gradient="bg-gradient-warning"
        />

      </div>


      {/* =====================================================
          FILTER CARD
      ===================================================== */}

      <div className="card mb-4">

        <div className="card-body">

          <div className="row g-3">

            <div className="col-lg-4">

              <label className="form-label text-sm">
                Search Alumni
              </label>

              <div className="input-group">

                <span className="input-group-text">
                  <i className="bi bi-search" />
                </span>

                <input
                  type="text"
                  className="form-control"
                  placeholder="Name, admission no, organization..."
                  value={search}
                  onChange={(event) => {
                    setSearch(
                      event.target.value
                    );

                    setCurrentPage(1);
                  }}
                />

              </div>

            </div>


            <div className="col-lg-2">

              <label className="form-label text-sm">
                Session
              </label>

              <select
                className="form-select"
                value={sessionFilter}
                onChange={(event) => {
                  setSessionFilter(
                    event.target.value
                  );

                  setCurrentPage(1);
                }}
              >
                <option value="">
                  All Sessions
                </option>

                {sessions.map(
                  (session) => (
                    <option
                      key={session}
                      value={session}
                    >
                      {session}
                    </option>
                  )
                )}
              </select>

            </div>


            <div className="col-lg-2">

              <label className="form-label text-sm">
                Class
              </label>

              <select
                className="form-select"
                value={classFilter}
                onChange={(event) => {
                  setClassFilter(
                    event.target.value
                  );

                  setCurrentPage(1);
                }}
              >
                <option value="">
                  All Classes
                </option>

                {classes.map(
                  (itemClass) => (
                    <option
                      key={itemClass}
                      value={itemClass}
                    >
                      {itemClass}
                    </option>
                  )
                )}
              </select>

            </div>


            <div className="col-lg-2">

              <label className="form-label text-sm">
                Status
              </label>

              <select
                className="form-select"
                value={statusFilter}
                onChange={(event) => {
                  setStatusFilter(
                    event.target.value
                  );

                  setCurrentPage(1);
                }}
              >
                <option value="">
                  All Status
                </option>

                {STATUS_OPTIONS.map(
                  (item) => (
                    <option
                      key={item.value}
                      value={item.value}
                    >
                      {item.label}
                    </option>
                  )
                )}
              </select>

            </div>


            <div className="col-lg-2 d-flex align-items-end">

              <button
                type="button"
                className="btn btn-outline-secondary w-100 mb-0"
                onClick={clearFilters}
              >
                <i className="bi bi-arrow-clockwise me-2" />
                Clear
              </button>

            </div>

          </div>

        </div>

      </div>


      {/* =====================================================
          TABLE
      ===================================================== */}

      <div className="card">

        <div className="card-header pb-0">

          <div className="d-flex justify-content-between align-items-center">

            <div>
              <h6 className="mb-1">
                Alumni Records
              </h6>

              <p className="text-sm text-secondary mb-0">
                {alumni.length} record
                {alumni.length !== 1
                  ? "s"
                  : ""}
              </p>
            </div>

            <button
              type="button"
              className="btn btn-sm btn-outline-primary mb-0"
              onClick={loadAlumni}
            >
              <i className="bi bi-arrow-clockwise me-1" />
              Refresh
            </button>

          </div>

        </div>


        <div className="card-body px-0 pt-0">

          {loading ? (
            <div className="text-center py-5">

              <div
                className="spinner-border text-primary"
                role="status"
              />

              <p className="text-sm text-secondary mt-3 mb-0">
                Loading alumni...
              </p>

            </div>
          ) : alumni.length === 0 ? (
            <div className="text-center py-5">

              <i className="bi bi-people display-4 text-secondary" />

              <h6 className="mt-3">
                No alumni found
              </h6>

              <p className="text-sm text-secondary">
                Try changing your filters or add a new alumni profile.
              </p>

              <button
                type="button"
                className="btn bg-gradient-primary btn-sm"
                onClick={handleAdd}
              >
                <i className="bi bi-person-plus me-2" />
                Add Alumni
              </button>

            </div>
          ) : (
            <div className="table-responsive">

              <table className="table align-items-center mb-0">

                <thead>
                  <tr>

                    <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7 ps-4">
                      Alumni
                    </th>

                    <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                      Passing
                    </th>

                    <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                      Career
                    </th>

                    <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                      Location
                    </th>

                    <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                      Status
                    </th>

                    <th className="text-secondary opacity-7">
                      Actions
                    </th>

                  </tr>
                </thead>


                <tbody>

                  {paginatedAlumni.map(
                    (item) => (
                      <tr key={item.id}>

                        <td className="ps-4">

                          <div className="d-flex align-items-center">

                            <div className="avatar avatar-sm bg-gradient-primary me-3 d-flex align-items-center justify-content-center">

                              <i className="bi bi-person-fill text-white" />

                            </div>

                            <div>

                              <h6 className="mb-0 text-sm">
                                {item.student_name ||
                                  "Unknown Student"}
                              </h6>

                              <p className="text-xs text-secondary mb-0">
                                {item.admission_number ||
                                  "—"}
                              </p>

                              <p className="text-xs text-secondary mb-0">
                                {item.student_id ||
                                  "—"}
                              </p>

                            </div>

                          </div>

                        </td>


                        <td>

                          <p className="text-sm font-weight-bold mb-0">
                            {item.passing_class ||
                              "—"}
                          </p>

                          <p className="text-xs text-secondary mb-0">
                            {item.passing_session ||
                              "—"}
                          </p>

                          {item.leaving_date && (
                            <p className="text-xs text-secondary mb-0">
                              Left:{" "}
                              {item.leaving_date}
                            </p>
                          )}

                        </td>


                        <td>

                          <p className="text-sm font-weight-bold mb-0">
                            {item.designation ||
                              item.current_occupation ||
                              "—"}
                          </p>

                          <p className="text-xs text-secondary mb-0">
                            {item.organization ||
                              "—"}
                          </p>

                        </td>


                        <td>

                          <p className="text-sm mb-0">
                            {item.city ||
                              "—"}
                          </p>

                          <p className="text-xs text-secondary mb-0">
                            {item.state ||
                              ""}
                            {item.state &&
                            item.country
                              ? ", "
                              : ""}
                            {item.country ||
                              ""}
                          </p>

                        </td>


                        <td>
                          {getStatusBadge(
                            item.status
                          )}
                        </td>


                        <td>

                          <div className="d-flex gap-1">

                            <button
                              type="button"
                              className="btn btn-link text-info px-2 mb-0"
                              title="View"
                              onClick={() =>
                                handleView(item)
                              }
                            >
                              <i className="bi bi-eye-fill" />
                            </button>


                            <button
                              type="button"
                              className="btn btn-link text-primary px-2 mb-0"
                              title="Edit"
                              onClick={() =>
                                handleEdit(item)
                              }
                            >
                              <i className="bi bi-pencil-square" />
                            </button>


                            <button
                              type="button"
                              className="btn btn-link text-danger px-2 mb-0"
                              title="Delete"
                              onClick={() =>
                                handleDeleteClick(
                                  item
                                )
                              }
                            >
                              <i className="bi bi-trash-fill" />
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
          alumni.length > 0 && (
            <div className="card-footer d-flex justify-content-between align-items-center flex-wrap gap-2">

              <p className="text-sm text-secondary mb-0">
                Showing{" "}
                {(currentPage - 1) *
                  ITEMS_PER_PAGE +
                  1}
                {" - "}
                {Math.min(
                  currentPage *
                    ITEMS_PER_PAGE,
                  alumni.length
                )}{" "}
                of {alumni.length}
              </p>


              <div className="d-flex gap-1">

                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary mb-0"
                  disabled={
                    currentPage === 1
                  }
                  onClick={() =>
                    setCurrentPage(
                      (page) =>
                        Math.max(
                          1,
                          page - 1
                        )
                    )
                  }
                >
                  <i className="bi bi-chevron-left" />
                </button>


                {Array.from(
                  {
                    length: totalPages,
                  },
                  (_, index) =>
                    index + 1
                ).map((page) => (
                  <button
                    key={page}
                    type="button"
                    className={`btn btn-sm mb-0 ${
                      currentPage === page
                        ? "bg-gradient-primary text-white"
                        : "btn-outline-secondary"
                    }`}
                    onClick={() =>
                      setCurrentPage(page)
                    }
                  >
                    {page}
                  </button>
                ))}


                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary mb-0"
                  disabled={
                    currentPage ===
                    totalPages
                  }
                  onClick={() =>
                    setCurrentPage(
                      (page) =>
                        Math.min(
                          totalPages,
                          page + 1
                        )
                    )
                  }
                >
                  <i className="bi bi-chevron-right" />
                </button>

              </div>

            </div>
          )}

      </div>


      {/* =====================================================
          ADD / EDIT MODAL
      ===================================================== */}

      {showModal && (
        <div
          className="alumni-modal-overlay"
          onMouseDown={(event) => {
            if (
              event.target ===
              event.currentTarget
            ) {
              closeFormModal();
            }
          }}
        >

          <div
            className="alumni-modal alumni-form-modal"
            role="dialog"
            aria-modal="true"
          >

            {/* HEADER */}

            <div className="alumni-modal-header">

              <div>
                <h5 className="mb-1 font-weight-bolder">
                  {editingAlumni
                    ? "Edit Alumni"
                    : "Add Alumni"}
                </h5>

                <p className="text-sm text-secondary mb-0">
                  {editingAlumni
                    ? "Update alumni profile information."
                    : "Create a profile for a former student."}
                </p>
              </div>

              <button
                type="button"
                className="btn-close"
                onClick={closeFormModal}
                disabled={saving}
              />

            </div>


            {/* FORM */}

            <form
              onSubmit={handleSubmit}
              className="d-flex flex-column flex-grow-1 overflow-hidden"
            >

              {/* SCROLLABLE BODY */}

              <div className="alumni-modal-body">

                {/* =================================================
                    STUDENT
                ================================================= */}

                <SectionTitle>
                  Student Information
                </SectionTitle>

                <div className="row">

                  <div className="col-md-6 mb-3">

                    <label className="form-label">
                      Student{" "}
                      <span className="text-danger">
                        *
                      </span>
                    </label>

                    <select
                      name="student"
                      className="form-select"
                      value={
                        formData.student
                      }
                      onChange={
                        handleChange
                      }
                      required
                      disabled={
                        Boolean(
                          editingAlumni
                        ) ||
                        studentsLoading
                      }
                    >

                      <option value="">
                        {studentsLoading
                          ? "Loading students..."
                          : "Select Student"}
                      </option>

                      {students.map(
                        (student) => (
                          <option
                            key={
                              student.id
                            }
                            value={
                              student.id
                            }
                          >
                            {student.first_name}{" "}
                            {student.last_name ||
                              ""}{" "}
                            —{" "}
                            {student.admission_number ||
                              student.student_id ||
                              `ID ${student.id}`}
                          </option>
                        )
                      )}

                    </select>

                    {editingAlumni && (
                      <small className="text-secondary">
                        Student cannot be changed after the alumni profile is created.
                      </small>
                    )}

                  </div>

                </div>


                <SectionDivider />


                {/* =================================================
                    ACADEMIC
                ================================================= */}

                <SectionTitle>
                  Academic & Leaving Information
                </SectionTitle>

                <div className="row">

                  <FormField
                    col="col-md-4"
                    label="Passing Session"
                    name="passing_session"
                    value={
                      formData.passing_session
                    }
                    onChange={
                      handleChange
                    }
                    placeholder="2025-26"
                  />

                  <FormField
                    col="col-md-4"
                    label="Passing Class"
                    name="passing_class"
                    value={
                      formData.passing_class
                    }
                    onChange={
                      handleChange
                    }
                    placeholder="Class 10"
                  />

                  <FormField
                    col="col-md-4"
                    label="Leaving Date"
                    name="leaving_date"
                    type="date"
                    value={
                      formData.leaving_date
                    }
                    onChange={
                      handleChange
                    }
                  />

                  <FormField
                    col="col-md-6"
                    label="Leaving Reason"
                    name="leaving_reason"
                    value={
                      formData.leaving_reason
                    }
                    onChange={
                      handleChange
                    }
                    placeholder="Completed Class 10"
                  />

                  <div className="col-md-6 mb-3">

                    <label className="form-label">
                      Status
                    </label>

                    <select
                      name="status"
                      className="form-select"
                      value={
                        formData.status
                      }
                      onChange={
                        handleChange
                      }
                    >
                      {STATUS_OPTIONS.map(
                        (item) => (
                          <option
                            key={
                              item.value
                            }
                            value={
                              item.value
                            }
                          >
                            {item.label}
                          </option>
                        )
                      )}
                    </select>

                  </div>

                </div>


                <SectionDivider />


                {/* =================================================
                    CAREER
                ================================================= */}

                <SectionTitle>
                  Career Information
                </SectionTitle>

                <div className="row">

                  <FormField
                    col="col-md-4"
                    label="Current Occupation"
                    name="current_occupation"
                    value={
                      formData.current_occupation
                    }
                    onChange={
                      handleChange
                    }
                    placeholder="Software Engineer"
                  />

                  <FormField
                    col="col-md-4"
                    label="Organization / Company"
                    name="organization"
                    value={
                      formData.organization
                    }
                    onChange={
                      handleChange
                    }
                    placeholder="ABC Technologies"
                  />

                  <FormField
                    col="col-md-4"
                    label="Designation"
                    name="designation"
                    value={
                      formData.designation
                    }
                    onChange={
                      handleChange
                    }
                    placeholder="Developer"
                  />

                </div>


                {/* =================================================
                    EDUCATION
                ================================================= */}

                <SectionTitle className="mt-3">
                  Higher Education
                </SectionTitle>

                <div className="row">

                  <FormField
                    col="col-md-6"
                    label="Higher Education"
                    name="higher_education"
                    value={
                      formData.higher_education
                    }
                    onChange={
                      handleChange
                    }
                    placeholder="B.Tech"
                  />

                  <FormField
                    col="col-md-6"
                    label="College / University"
                    name="college_university"
                    value={
                      formData.college_university
                    }
                    onChange={
                      handleChange
                    }
                    placeholder="XYZ University"
                  />

                </div>


                <SectionDivider />


                {/* =================================================
                    CONTACT
                ================================================= */}

                <SectionTitle>
                  Contact & Current Location
                </SectionTitle>

                <div className="row">

                  <FormField
                    col="col-md-4"
                    label="Phone"
                    name="phone"
                    value={
                      formData.phone
                    }
                    onChange={
                      handleChange
                    }
                    placeholder="9876543210"
                  />

                  <FormField
                    col="col-md-4"
                    label="Email"
                    name="email"
                    type="email"
                    value={
                      formData.email
                    }
                    onChange={
                      handleChange
                    }
                    placeholder="alumni@example.com"
                  />

                  <FormField
                    col="col-md-4"
                    label="City"
                    name="city"
                    value={
                      formData.city
                    }
                    onChange={
                      handleChange
                    }
                    placeholder="Patna"
                  />

                  <FormField
                    col="col-md-6"
                    label="State"
                    name="state"
                    value={
                      formData.state
                    }
                    onChange={
                      handleChange
                    }
                    placeholder="Bihar"
                  />

                  <FormField
                    col="col-md-6"
                    label="Country"
                    name="country"
                    value={
                      formData.country
                    }
                    onChange={
                      handleChange
                    }
                    placeholder="India"
                  />

                </div>


                {/* =================================================
                    SOCIAL
                ================================================= */}

                <SectionTitle className="mt-3">
                  Online Profiles
                </SectionTitle>

                <div className="row">

                  <FormField
                    col="col-md-6"
                    label="LinkedIn URL"
                    name="linkedin_url"
                    type="url"
                    value={
                      formData.linkedin_url
                    }
                    onChange={
                      handleChange
                    }
                    placeholder="https://linkedin.com/in/..."
                  />

                  <FormField
                    col="col-md-6"
                    label="Website URL"
                    name="website_url"
                    type="url"
                    value={
                      formData.website_url
                    }
                    onChange={
                      handleChange
                    }
                    placeholder="https://example.com"
                  />

                </div>


                {/* =================================================
                    REMARKS
                ================================================= */}

                <div className="mb-3">

                  <label className="form-label">
                    Remarks
                  </label>

                  <textarea
                    name="remarks"
                    className="form-control"
                    rows="4"
                    placeholder="Additional information..."
                    value={
                      formData.remarks
                    }
                    onChange={
                      handleChange
                    }
                  />

                </div>

              </div>


              {/* FOOTER */}

              <div className="alumni-modal-footer">

                <button
                  type="button"
                  className="btn btn-light mb-0"
                  onClick={closeFormModal}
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
                      />

                      Saving...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-check-lg me-2" />

                      {editingAlumni
                        ? "Update Alumni"
                        : "Create Alumni"}
                    </>
                  )}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}


      {/* =====================================================
          VIEW MODAL
      ===================================================== */}

      {showViewModal &&
        selectedAlumni && (
          <div
            className="alumni-modal-overlay"
            onMouseDown={(event) => {
              if (
                event.target ===
                event.currentTarget
              ) {
                setShowViewModal(false);
              }
            }}
          >

            <div
              className="alumni-modal alumni-view-modal"
              role="dialog"
              aria-modal="true"
            >

              {/* HEADER */}

              <div className="alumni-modal-header">

                <div>
                  <h5 className="mb-1 font-weight-bolder">
                    Alumni Profile
                  </h5>

                  <p className="text-sm text-secondary mb-0">
                    {selectedAlumni.student_name ||
                      "Alumni"}
                  </p>
                </div>

                <button
                  type="button"
                  className="btn-close"
                  onClick={() =>
                    setShowViewModal(false)
                  }
                />

              </div>


              {/* SCROLL BODY */}

              <div className="alumni-modal-body">

                <div className="d-flex align-items-center mb-4">

                  <div className="avatar avatar-xl bg-gradient-primary me-3 d-flex align-items-center justify-content-center">

                    <i className="bi bi-person-fill text-white text-2xl" />

                  </div>

                  <div>

                    <h5 className="mb-1">
                      {selectedAlumni.student_name ||
                        "—"}
                    </h5>

                    <p className="text-sm text-secondary mb-1">
                      {selectedAlumni.admission_number ||
                        "—"}
                    </p>

                    {getStatusBadge(
                      selectedAlumni.status
                    )}

                  </div>

                </div>


                <div className="row">

                  <InfoCard title="Academic Information">

                    <InfoRow
                      label="Student ID"
                      value={
                        selectedAlumni.student_id
                      }
                    />

                    <InfoRow
                      label="Passing Class"
                      value={
                        selectedAlumni.passing_class
                      }
                    />

                    <InfoRow
                      label="Passing Session"
                      value={
                        selectedAlumni.passing_session
                      }
                    />

                    <InfoRow
                      label="Leaving Date"
                      value={
                        selectedAlumni.leaving_date
                      }
                    />

                    <InfoRow
                      label="Leaving Reason"
                      value={
                        selectedAlumni.leaving_reason
                      }
                    />

                  </InfoCard>


                  <InfoCard title="Career">

                    <InfoRow
                      label="Occupation"
                      value={
                        selectedAlumni.current_occupation
                      }
                    />

                    <InfoRow
                      label="Organization"
                      value={
                        selectedAlumni.organization
                      }
                    />

                    <InfoRow
                      label="Designation"
                      value={
                        selectedAlumni.designation
                      }
                    />

                  </InfoCard>


                  <InfoCard title="Higher Education">

                    <InfoRow
                      label="Education"
                      value={
                        selectedAlumni.higher_education
                      }
                    />

                    <InfoRow
                      label="College / University"
                      value={
                        selectedAlumni.college_university
                      }
                    />

                  </InfoCard>


                  <InfoCard title="Contact & Location">

                    <InfoRow
                      label="Phone"
                      value={
                        selectedAlumni.phone
                      }
                    />

                    <InfoRow
                      label="Email"
                      value={
                        selectedAlumni.email
                      }
                    />

                    <InfoRow
                      label="Location"
                      value={[
                        selectedAlumni.city,
                        selectedAlumni.state,
                        selectedAlumni.country,
                      ]
                        .filter(Boolean)
                        .join(", ")}
                    />

                  </InfoCard>

                </div>


                {(selectedAlumni.linkedin_url ||
                  selectedAlumni.website_url ||
                  selectedAlumni.remarks) && (
                  <div className="card bg-gray-100 shadow-none mt-2">

                    <div className="card-body">

                      <h6>
                        Additional Information
                      </h6>

                      {selectedAlumni.linkedin_url && (
                        <p className="text-sm mb-2">

                          <strong>
                            LinkedIn:
                          </strong>{" "}

                          <a
                            href={
                              selectedAlumni.linkedin_url
                            }
                            target="_blank"
                            rel="noreferrer"
                          >
                            {selectedAlumni.linkedin_url}
                          </a>

                        </p>
                      )}


                      {selectedAlumni.website_url && (
                        <p className="text-sm mb-2">

                          <strong>
                            Website:
                          </strong>{" "}

                          <a
                            href={
                              selectedAlumni.website_url
                            }
                            target="_blank"
                            rel="noreferrer"
                          >
                            {selectedAlumni.website_url}
                          </a>

                        </p>
                      )}


                      {selectedAlumni.remarks && (
                        <p className="text-sm mb-0">

                          <strong>
                            Remarks:
                          </strong>{" "}

                          {selectedAlumni.remarks}

                        </p>
                      )}

                    </div>

                  </div>
                )}

              </div>


              {/* FOOTER */}

              <div className="alumni-modal-footer">

                <button
                  type="button"
                  className="btn btn-light mb-0"
                  onClick={() =>
                    setShowViewModal(false)
                  }
                >
                  Close
                </button>

                <button
                  type="button"
                  className="btn bg-gradient-primary mb-0"
                  onClick={() => {
                    setShowViewModal(false);

                    handleEdit(
                      selectedAlumni
                    );
                  }}
                >
                  <i className="bi bi-pencil me-2" />
                  Edit Alumni
                </button>

              </div>

            </div>

          </div>
        )}


      {/* =====================================================
          DELETE MODAL
      ===================================================== */}

      {showDeleteModal &&
        deletingAlumni && (
          <div
            className="alumni-modal-overlay"
            onMouseDown={(event) => {
              if (
                event.target ===
                event.currentTarget
              ) {
                closeDeleteModal();
              }
            }}
          >

            <div
              className="alumni-modal alumni-delete-modal"
              role="dialog"
              aria-modal="true"
            >

              <div className="alumni-modal-header">

                <h5 className="mb-0">
                  Delete Alumni
                </h5>

                <button
                  type="button"
                  className="btn-close"
                  onClick={closeDeleteModal}
                  disabled={deleting}
                />

              </div>


              <div className="alumni-modal-body">

                <div className="text-center py-3">

                  <div className="icon icon-shape icon-lg bg-gradient-danger shadow text-center border-radius-md mx-auto mb-3">

                    <i className="bi bi-trash text-white" />

                  </div>

                  <h6>
                    Are you sure?
                  </h6>

                  <p className="text-sm text-secondary mb-0">
                    You are about to delete the alumni profile of{" "}
                    <strong>
                      {deletingAlumni.student_name ||
                        "this student"}
                    </strong>
                    .
                  </p>

                  <p className="text-sm text-danger mt-2 mb-0">
                    This action cannot be undone.
                  </p>

                </div>

              </div>


              <div className="alumni-modal-footer">

                <button
                  type="button"
                  className="btn btn-light mb-0"
                  onClick={closeDeleteModal}
                  disabled={deleting}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  className="btn bg-gradient-danger mb-0"
                  onClick={handleDelete}
                  disabled={deleting}
                >
                  {deleting ? (
                    <>
                      <span
                        className="spinner-border spinner-border-sm me-2"
                        role="status"
                      />

                      Deleting...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-trash me-2" />
                      Delete Alumni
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


/* =========================================================
   SUMMARY CARD
========================================================= */

function SummaryCard({
  title,
  value,
  icon,
  gradient,
}) {
  return (
    <div className="col-xl-3 col-sm-6 mb-xl-0 mb-4">

      <div className="card">

        <div className="card-body p-3">

          <div className="row">

            <div className="col-8">

              <p className="text-sm mb-0 text-capitalize font-weight-bold">
                {title}
              </p>

              <h5 className="font-weight-bolder mb-0">
                {value}
              </h5>

            </div>

            <div className="col-4 text-end">

              <div
                className={`icon icon-shape ${gradient} shadow text-center border-radius-md`}
              >
                <i
                  className={`${icon} text-lg opacity-10`}
                />
              </div>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}


/* =========================================================
   SECTION TITLE
========================================================= */

function SectionTitle({
  children,
  className = "",
}) {
  return (
    <h6
      className={`text-uppercase text-body text-xs font-weight-bolder mb-3 ${className}`}
    >
      {children}
    </h6>
  );
}


/* =========================================================
   SECTION DIVIDER
========================================================= */

function SectionDivider() {
  return (
    <hr className="horizontal dark my-3" />
  );
}


/* =========================================================
   FORM FIELD
========================================================= */

function FormField({
  col = "col-md-6",
  label,
  name,
  type = "text",
  value,
  onChange,
  placeholder = "",
}) {
  return (
    <div className={`${col} mb-3`}>

      <label className="form-label">
        {label}
      </label>

      <input
        type={type}
        name={name}
        className="form-control"
        placeholder={placeholder}
        value={value}
        onChange={onChange}
      />

    </div>
  );
}


/* =========================================================
   INFO CARD
========================================================= */

function InfoCard({
  title,
  children,
}) {
  return (
    <div className="col-md-6 mb-4">

      <div className="card bg-gray-100 shadow-none h-100">

        <div className="card-body">

          <h6>
            {title}
          </h6>

          {children}

        </div>

      </div>

    </div>
  );
}


/* =========================================================
   INFO ROW
========================================================= */

function InfoRow({
  label,
  value,
}) {
  return (
    <div className="d-flex justify-content-between gap-3 py-2 border-bottom">

      <span className="text-xs text-secondary">
        {label}
      </span>

      <span className="text-sm font-weight-bold text-end">
        {value || "—"}
      </span>

    </div>
  );
}


export default Alumni;