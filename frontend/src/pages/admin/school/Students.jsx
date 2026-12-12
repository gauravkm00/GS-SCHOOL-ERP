import { useEffect, useMemo, useState } from "react";

import {
  createStudent,
  deleteStudent,
  getStudents,
  updateStudent,
  updateStudentStatus,
} from "../../../services/students";

import { getHouses } from "../../../services/houses";

const emptyForm = {
  first_name: "",
  last_name: "",
  gender: "",
  date_of_birth: "",
  admission_date: "",
  class_name: "",
  section: "",
  house: "",
  guardian_name: "",
  guardian_relation: "",
  guardian_phone: "",
  guardian_email: "",
  phone: "",
  email: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
  status: "active",
};

const BACKEND_URL = "http://127.0.0.1:8000";

function Students() {
  const [students, setStudents] = useState([]);
  const [houses, setHouses] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [changingStatus, setChangingStatus] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("all");
  const [sectionFilter, setSectionFilter] = useState("all");
  const [houseFilter, setHouseFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);

  const [showModal, setShowModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const [editingStudent, setEditingStudent] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);

  const [form, setForm] = useState(emptyForm);

  // Photo selected from file input
  const [photoFile, setPhotoFile] = useState(null);

  // Preview for newly selected photo
  const [photoPreview, setPhotoPreview] = useState("");

  // --------------------------------------------------
  // LOAD DATA
  // --------------------------------------------------

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const [studentResponse, houseResponse] =
        await Promise.all([
          getStudents(),
          getHouses(),
        ]);

      setStudents(studentResponse?.data || []);
      setHouses(houseResponse?.data || []);
    } catch (err) {
      console.error(err);

      setError(
        err.message || "Failed to load students."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  // --------------------------------------------------
  // BODY SCROLL LOCK
  // --------------------------------------------------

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

  // --------------------------------------------------
  // CLEAN PHOTO PREVIEW URL
  // --------------------------------------------------

  useEffect(() => {
    return () => {
      if (
        photoPreview &&
        photoPreview.startsWith("blob:")
      ) {
        URL.revokeObjectURL(photoPreview);
      }
    };
  }, [photoPreview]);

  // --------------------------------------------------
  // STATS
  // --------------------------------------------------

  const stats = useMemo(() => {
    const total = students.length;

    const active = students.filter(
      (student) =>
        student.status === "active"
    ).length;

    const inactive = students.filter(
      (student) =>
        student.status === "inactive"
    ).length;

    const left = students.filter(
      (student) =>
        student.status === "left"
    ).length;

    return {
      total,
      active,
      inactive,
      left,
    };
  }, [students]);

  // --------------------------------------------------
  // FILTER OPTIONS
  // --------------------------------------------------

  const classes = useMemo(() => {
    return [
      ...new Set(
        students
          .map(
            (student) =>
              student.class_name
          )
          .filter(Boolean)
      ),
    ].sort();
  }, [students]);

  const sections = useMemo(() => {
    return [
      ...new Set(
        students
          .map(
            (student) =>
              student.section
          )
          .filter(Boolean)
      ),
    ].sort();
  }, [students]);

  // --------------------------------------------------
  // FILTER STUDENTS
  // --------------------------------------------------

  const filteredStudents = useMemo(() => {
    const keyword =
      search.trim().toLowerCase();

    return students.filter((student) => {
      const fullName =
        `${student.first_name || ""} ${
          student.last_name || ""
        }`
          .trim()
          .toLowerCase();

      const matchesSearch =
        !keyword ||
        fullName.includes(keyword) ||
        student.admission_number
          ?.toLowerCase()
          .includes(keyword) ||
        student.student_id
          ?.toLowerCase()
          .includes(keyword) ||
        student.guardian_name
          ?.toLowerCase()
          .includes(keyword) ||
        student.guardian_phone
          ?.toLowerCase()
          .includes(keyword);

      const matchesClass =
        classFilter === "all" ||
        student.class_name ===
          classFilter;

      const matchesSection =
        sectionFilter === "all" ||
        student.section ===
          sectionFilter;

      const matchesHouse =
        houseFilter === "all" ||
        String(student.house) ===
          String(houseFilter);

      const matchesStatus =
        statusFilter === "all" ||
        student.status ===
          statusFilter;

      return (
        matchesSearch &&
        matchesClass &&
        matchesSection &&
        matchesHouse &&
        matchesStatus
      );
    });
  }, [
    students,
    search,
    classFilter,
    sectionFilter,
    houseFilter,
    statusFilter,
  ]);

  // --------------------------------------------------
  // PAGINATION
  // --------------------------------------------------

  const totalPages = Math.max(
    1,
    Math.ceil(
      filteredStudents.length /
        pageSize
    )
  );

  const paginatedStudents =
    filteredStudents.slice(
      (currentPage - 1) * pageSize,
      currentPage * pageSize
    );

  useEffect(() => {
    setCurrentPage(1);
  }, [
    search,
    classFilter,
    sectionFilter,
    houseFilter,
    statusFilter,
  ]);

  // --------------------------------------------------
  // MODALS
  // --------------------------------------------------

  function openAddModal() {
    setEditingStudent(null);
    setForm({ ...emptyForm });

    setPhotoFile(null);
    setPhotoPreview("");

    setError("");
    setShowModal(true);
  }

  function openEditModal(student) {
    setEditingStudent(student);

    setForm({
      first_name:
        student.first_name || "",
      last_name:
        student.last_name || "",
      gender:
        student.gender || "",
      date_of_birth:
        student.date_of_birth || "",
      admission_date:
        student.admission_date || "",
      class_name:
        student.class_name || "",
      section:
        student.section || "",
      house:
        student.house || "",
      guardian_name:
        student.guardian_name || "",
      guardian_relation:
        student.guardian_relation || "",
      guardian_phone:
        student.guardian_phone || "",
      guardian_email:
        student.guardian_email || "",
      phone:
        student.phone || "",
      email:
        student.email || "",
      address:
        student.address || "",
      city:
        student.city || "",
      state:
        student.state || "",
      pincode:
        student.pincode || "",
      status:
        student.status || "active",
    });

    setPhotoFile(null);

    setPhotoPreview(
      student.photo
        ? getPhotoUrl(student.photo)
        : ""
    );

    setError("");
    setShowModal(true);
  }

  function openViewModal(student) {
    setSelectedStudent(student);
    setShowViewModal(true);
  }

  function openDeleteModal(student) {
    setSelectedStudent(student);
    setShowDeleteModal(true);
  }

  function closeModals() {
    setShowModal(false);
    setShowViewModal(false);
    setShowDeleteModal(false);

    setEditingStudent(null);
    setSelectedStudent(null);

    setForm({ ...emptyForm });

    setPhotoFile(null);
    setPhotoPreview("");

    setError("");
  }

  // --------------------------------------------------
  // FORM CHANGE
  // --------------------------------------------------

  function handleChange(event) {
    const {
      name,
      value,
    } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // --------------------------------------------------
  // PHOTO CHANGE
  // --------------------------------------------------

  function handlePhotoChange(event) {
    const file =
      event.target.files?.[0];

    if (!file) {
      return;
    }

    // Validate file type
    if (!file.type.startsWith("image/")) {
      setError(
        "Please select a valid image file."
      );

      event.target.value = "";
      return;
    }

    // Validate file size - 2 MB
    const maxSize =
      2 * 1024 * 1024;

    if (file.size > maxSize) {
      setError(
        "Photo size must be less than 2 MB."
      );

      event.target.value = "";
      return;
    }

    setError("");

    setPhotoFile(file);

    if (photoPreview?.startsWith("blob:")) {
      URL.revokeObjectURL(
        photoPreview
      );
    }

    const previewUrl =
      URL.createObjectURL(file);

    setPhotoPreview(previewUrl);
  }

  function removePhoto() {
    setPhotoFile(null);

    if (photoPreview?.startsWith("blob:")) {
      URL.revokeObjectURL(
        photoPreview
      );

      setPhotoPreview("");
      return;
    }

    setPhotoPreview("");
  }

  // --------------------------------------------------
  // CREATE / UPDATE
  // --------------------------------------------------

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!form.first_name.trim()) {
      setError(
        "First name is required."
      );
      return;
    }

    if (!form.gender) {
      setError(
        "Please select gender."
      );
      return;
    }

    setSaving(true);

    try {
      const payload = {
        ...form,

        house:
          form.house === ""
            ? null
            : Number(form.house),

        // Only send a new file.
        // Existing photo is not sent again.
        photo: photoFile || null,
      };

      if (editingStudent) {
        await updateStudent(
          editingStudent.id,
          payload
        );

        setSuccess(
          "Student updated successfully."
        );
      } else {
        await createStudent(payload);

        setSuccess(
          "Student admitted successfully."
        );
      }

      closeModals();

      await loadData();
    } catch (err) {
      console.error(err);

      setError(
        err.message ||
          "Unable to save student."
      );
    } finally {
      setSaving(false);
    }
  }

  // --------------------------------------------------
  // DELETE
  // --------------------------------------------------

  async function handleDelete() {
    if (!selectedStudent) {
      return;
    }

    setDeleting(true);
    setError("");
    setSuccess("");

    try {
      await deleteStudent(
        selectedStudent.id
      );

      closeModals();

      setSuccess(
        "Student deleted successfully."
      );

      await loadData();
    } catch (err) {
      console.error(err);

      setError(
        err.message ||
          "Unable to delete student."
      );
    } finally {
      setDeleting(false);
    }
  }

  // --------------------------------------------------
  // STATUS
  // --------------------------------------------------

  async function handleStatusChange(
    student
  ) {
    let newStatus = "active";

    if (
      student.status === "active"
    ) {
      newStatus = "inactive";
    } else {
      newStatus = "active";
    }

    setChangingStatus(student.id);
    setError("");
    setSuccess("");

    try {
      await updateStudentStatus(
        student.id,
        newStatus
      );

      setSuccess(
        "Student status updated successfully."
      );

      await loadData();
    } catch (err) {
      console.error(err);

      setError(
        err.message ||
          "Unable to update student status."
      );
    } finally {
      setChangingStatus(null);
    }
  }

  // --------------------------------------------------
  // HELPERS
  // --------------------------------------------------

  function formatDate(date) {
    if (!date) {
      return "-";
    }

    return new Date(
      date
    ).toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  }

  function getInitials(student) {
    const first =
      student.first_name
        ?.charAt(0)
        ?.toUpperCase() || "";

    const last =
      student.last_name
        ?.charAt(0)
        ?.toUpperCase() || "";

    return `${first}${last}`;
  }

  function getPhotoUrl(photo) {
    if (!photo) {
      return "";
    }

    if (
      photo.startsWith("http://") ||
      photo.startsWith("https://") ||
      photo.startsWith("blob:")
    ) {
      return photo;
    }

    return `${BACKEND_URL}${
      photo.startsWith("/")
        ? ""
        : "/"
    }${photo}`;
  }

  function clearFilters() {
    setSearch("");
    setClassFilter("all");
    setSectionFilter("all");
    setHouseFilter("all");
    setStatusFilter("all");
  }

  // ==================================================
  // RENDER
  // ==================================================

  return (
    <>
      {/* ==================================================
          PAGE HEADER
      ================================================== */}

      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <h4 className="font-weight-bolder mb-1">
            Students
          </h4>

          <p className="text-sm text-secondary mb-0">
            Manage student admissions and
            student records.
          </p>
        </div>

        <button
          type="button"
          className="btn bg-gradient-primary mb-0"
          onClick={openAddModal}
        >
          <i className="bi bi-person-plus-fill me-2"></i>
          Add Student
        </button>
      </div>

      {/* ==================================================
          ALERTS
      ================================================== */}

      {success && (
        <div className="alert alert-success alert-dismissible fade show">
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
        <div className="alert alert-danger alert-dismissible fade show">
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

      {/* ==================================================
          STATS
      ================================================== */}

      <div className="row mb-4">
        <div className="col-xl-3 col-md-6 mb-4">
          <div className="card">
            <div className="card-body p-3">
              <div className="row">
                <div className="col-8">
                  <p className="text-sm mb-1">
                    Total Students
                  </p>

                  <h5 className="font-weight-bolder mb-0">
                    {stats.total}
                  </h5>
                </div>

                <div className="col-4 text-end">
                  <div className="icon icon-shape bg-gradient-primary shadow text-center border-radius-md">
                    <i className="bi bi-people-fill text-lg opacity-10"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-xl-3 col-md-6 mb-4">
          <div className="card">
            <div className="card-body p-3">
              <div className="row">
                <div className="col-8">
                  <p className="text-sm mb-1">
                    Active Students
                  </p>

                  <h5 className="font-weight-bolder mb-0">
                    {stats.active}
                  </h5>
                </div>

                <div className="col-4 text-end">
                  <div className="icon icon-shape bg-gradient-success shadow text-center border-radius-md">
                    <i className="bi bi-person-check-fill text-lg opacity-10"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-xl-3 col-md-6 mb-4">
          <div className="card">
            <div className="card-body p-3">
              <div className="row">
                <div className="col-8">
                  <p className="text-sm mb-1">
                    Inactive Students
                  </p>

                  <h5 className="font-weight-bolder mb-0">
                    {stats.inactive}
                  </h5>
                </div>

                <div className="col-4 text-end">
                  <div className="icon icon-shape bg-gradient-warning shadow text-center border-radius-md">
                    <i className="bi bi-person-dash-fill text-lg opacity-10"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-xl-3 col-md-6 mb-4">
          <div className="card">
            <div className="card-body p-3">
              <div className="row">
                <div className="col-8">
                  <p className="text-sm mb-1">
                    Left School
                  </p>

                  <h5 className="font-weight-bolder mb-0">
                    {stats.left}
                  </h5>
                </div>

                <div className="col-4 text-end">
                  <div className="icon icon-shape bg-gradient-secondary shadow text-center border-radius-md">
                    <i className="bi bi-person-x-fill text-lg opacity-10"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ==================================================
          FILTERS
      ================================================== */}

      <div className="card mb-4">
        <div className="card-body">
          <div className="row g-3">
            <div className="col-xl-4 col-lg-6">
              <label className="form-label">
                Search
              </label>

              <div className="input-group">
                <span className="input-group-text">
                  <i className="bi bi-search"></i>
                </span>

                <input
                  type="text"
                  className="form-control"
                  placeholder="Name, admission no, ID..."
                  value={search}
                  onChange={(e) =>
                    setSearch(
                      e.target.value
                    )
                  }
                />
              </div>
            </div>

            <div className="col-xl-2 col-lg-3 col-md-6">
              <label className="form-label">
                Class
              </label>

              <select
                className="form-select"
                value={classFilter}
                onChange={(e) =>
                  setClassFilter(
                    e.target.value
                  )
                }
              >
                <option value="all">
                  All Classes
                </option>

                {classes.map(
                  (item) => (
                    <option
                      key={item}
                      value={item}
                    >
                      {item}
                    </option>
                  )
                )}
              </select>
            </div>

            <div className="col-xl-2 col-lg-3 col-md-6">
              <label className="form-label">
                Section
              </label>

              <select
                className="form-select"
                value={sectionFilter}
                onChange={(e) =>
                  setSectionFilter(
                    e.target.value
                  )
                }
              >
                <option value="all">
                  All Sections
                </option>

                {sections.map(
                  (item) => (
                    <option
                      key={item}
                      value={item}
                    >
                      {item}
                    </option>
                  )
                )}
              </select>
            </div>

            <div className="col-xl-2 col-lg-3 col-md-6">
              <label className="form-label">
                House
              </label>

              <select
                className="form-select"
                value={houseFilter}
                onChange={(e) =>
                  setHouseFilter(
                    e.target.value
                  )
                }
              >
                <option value="all">
                  All Houses
                </option>

                {houses.map(
                  (house) => (
                    <option
                      key={house.id}
                      value={house.id}
                    >
                      {house.name}
                    </option>
                  )
                )}
              </select>
            </div>

            <div className="col-xl-2 col-lg-3 col-md-6">
              <label className="form-label">
                Status
              </label>

              <select
                className="form-select"
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(
                    e.target.value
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

                <option value="left">
                  Left School
                </option>
              </select>
            </div>
          </div>

          {(search ||
            classFilter !== "all" ||
            sectionFilter !== "all" ||
            houseFilter !== "all" ||
            statusFilter !== "all") && (
            <div className="mt-3">
              <button
                type="button"
                className="btn btn-sm btn-light mb-0"
                onClick={clearFilters}
              >
                <i className="bi bi-x-circle me-2"></i>
                Clear Filters
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ==================================================
          STUDENTS TABLE
      ================================================== */}

      <div className="card">
        <div className="card-header pb-0">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h6 className="mb-1">
                Student Records
              </h6>

              <p className="text-sm text-secondary mb-0">
                {filteredStudents.length}{" "}
                student
                {filteredStudents.length !==
                1
                  ? "s"
                  : ""}
              </p>
            </div>

            <span className="badge bg-gradient-primary">
              Page {currentPage} of{" "}
              {totalPages}
            </span>
          </div>
        </div>

        <div className="card-body px-0 pt-0 pb-2">
          {loading ? (
            <div className="text-center py-5">
              <div
                className="spinner-border text-primary"
                role="status"
              ></div>

              <p className="text-sm text-secondary mt-3 mb-0">
                Loading students...
              </p>
            </div>
          ) : paginatedStudents.length ===
            0 ? (
            <div className="text-center py-5">
              <i className="bi bi-people fs-1 text-secondary"></i>

              <h6 className="mt-3">
                No students found
              </h6>

              <p className="text-sm text-secondary">
                Try changing your filters or
                add a new student.
              </p>

              <button
                className="btn bg-gradient-primary btn-sm"
                onClick={
                  openAddModal
                }
              >
                <i className="bi bi-person-plus me-2"></i>
                Add Student
              </button>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table align-items-center mb-0">
                <thead>
                  <tr>
                    <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7 ps-4">
                      Student
                    </th>

                    <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                      Admission
                    </th>

                    <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                      Class
                    </th>

                    <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                      House
                    </th>

                    <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                      Guardian
                    </th>

                    <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                      Status
                    </th>

                    <th className="text-secondary opacity-7"></th>
                  </tr>
                </thead>

                <tbody>
                  {paginatedStudents.map(
                    (student) => (
                      <tr
                        key={
                          student.id
                        }
                      >
                        <td className="ps-4">
                          <div className="d-flex align-items-center">
                            {student.photo ? (
                              <img
                                src={getPhotoUrl(
                                  student.photo
                                )}
                                alt={
                                  student.full_name ||
                                  "Student"
                                }
                                className="avatar avatar-sm me-3"
                                style={{
                                  objectFit:
                                    "cover",
                                }}
                              />
                            ) : (
                              <div className="avatar avatar-sm me-3 bg-gradient-primary">
                                <span className="text-white text-xs font-weight-bold">
                                  {getInitials(
                                    student
                                  )}
                                </span>
                              </div>
                            )}

                            <div>
                              <h6 className="mb-0 text-sm">
                                {student.full_name ||
                                  `${student.first_name} ${
                                    student.last_name ||
                                    ""
                                  }`}
                              </h6>

                              <p className="text-xs text-secondary mb-0">
                                ID:{" "}
                                {
                                  student.student_id
                                }
                              </p>
                            </div>
                          </div>
                        </td>

                        <td>
                          <span className="text-xs font-weight-bold">
                            {
                              student.admission_number
                            }
                          </span>

                          <p className="text-xs text-secondary mb-0">
                            {formatDate(
                              student.admission_date
                            )}
                          </p>
                        </td>

                        <td>
                          <span className="text-sm font-weight-bold">
                            {student.class_name ||
                              "-"}
                          </span>

                          <p className="text-xs text-secondary mb-0">
                            Section{" "}
                            {student.section ||
                              "-"}
                          </p>
                        </td>

                        <td>
                          <span className="text-sm">
                            {student.house_name ||
                              "Not assigned"}
                          </span>
                        </td>

                        <td>
                          <span className="text-sm">
                            {student.guardian_name ||
                              "Not provided"}
                          </span>

                          <p className="text-xs text-secondary mb-0">
                            {student.guardian_phone ||
                              "-"}
                          </p>
                        </td>

                        <td>
                          <span
                            className={`badge badge-sm ${
                              student.status ===
                              "active"
                                ? "bg-gradient-success"
                                : student.status ===
                                  "inactive"
                                ? "bg-gradient-warning"
                                : "bg-gradient-secondary"
                            }`}
                          >
                            {student.status ===
                            "left"
                              ? "Left School"
                              : student.status}
                          </span>
                        </td>

                        <td>
                          <div className="dropdown">
                            <button
                              type="button"
                              className="btn btn-link text-secondary mb-0"
                              data-bs-toggle="dropdown"
                            >
                              <i className="bi bi-three-dots-vertical"></i>
                            </button>

                            <ul className="dropdown-menu dropdown-menu-end">
                              <li>
                                <button
                                  className="dropdown-item"
                                  onClick={() =>
                                    openViewModal(
                                      student
                                    )
                                  }
                                >
                                  <i className="bi bi-eye me-2"></i>
                                  View
                                </button>
                              </li>

                              <li>
                                <button
                                  className="dropdown-item"
                                  onClick={() =>
                                    openEditModal(
                                      student
                                    )
                                  }
                                >
                                  <i className="bi bi-pencil me-2"></i>
                                  Edit
                                </button>
                              </li>

                              <li>
                                <button
                                  className="dropdown-item"
                                  disabled={
                                    changingStatus ===
                                    student.id
                                  }
                                  onClick={() =>
                                    handleStatusChange(
                                      student
                                    )
                                  }
                                >
                                  <i
                                    className={`bi ${
                                      student.status ===
                                      "active"
                                        ? "bi-person-dash"
                                        : "bi-person-check"
                                    } me-2`}
                                  ></i>

                                  {student.status ===
                                  "active"
                                    ? "Deactivate"
                                    : "Activate"}
                                </button>
                              </li>

                              <li>
                                <hr className="dropdown-divider" />
                              </li>

                              <li>
                                <button
                                  className="dropdown-item text-danger"
                                  onClick={() =>
                                    openDeleteModal(
                                      student
                                    )
                                  }
                                >
                                  <i className="bi bi-trash me-2"></i>
                                  Delete
                                </button>
                              </li>
                            </ul>
                          </div>
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* PAGINATION */}

          {!loading &&
            filteredStudents.length >
              pageSize && (
              <div className="d-flex justify-content-between align-items-center px-4 pt-4">
                <p className="text-sm text-secondary mb-0">
                  Showing{" "}
                  {(currentPage - 1) *
                    pageSize +
                    1}{" "}
                  to{" "}
                  {Math.min(
                    currentPage *
                      pageSize,
                    filteredStudents.length
                  )}{" "}
                  of{" "}
                  {
                    filteredStudents.length
                  }
                </p>

                <div className="d-flex gap-2">
                  <button
                    className="btn btn-sm btn-light mb-0"
                    disabled={
                      currentPage ===
                      1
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
                    <i className="bi bi-chevron-left"></i>
                  </button>

                  <span className="btn btn-sm bg-gradient-primary text-white mb-0">
                    {currentPage}
                  </span>

                  <button
                    className="btn btn-sm btn-light mb-0"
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
                    <i className="bi bi-chevron-right"></i>
                  </button>
                </div>
              </div>
            )}
        </div>
      </div>

      {/* ==================================================
          ADD / EDIT MODAL
      ================================================== */}

      {showModal && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          role="dialog"
          aria-modal="true"
          style={{
            background:
              "rgba(0,0,0,0.55)",
            zIndex: 1055,
            overflowY: "auto",
          }}
        >
          <div
            className="modal-dialog modal-xl"
            role="document"
            style={{
              minHeight:
                "calc(100vh - 2rem)",
              display: "flex",
              alignItems: "center",
              paddingTop: "1rem",
              paddingBottom: "1rem",
            }}
          >
            <div
              className="modal-content"
              style={{
                maxHeight:
                  "calc(100vh - 2rem)",
                display: "flex",
                flexDirection:
                  "column",
              }}
            >
              {/* HEADER */}

              <div className="modal-header flex-shrink-0">
                <div>
                  <h5 className="modal-title mb-1">
                    {editingStudent
                      ? "Edit Student"
                      : "Add New Student"}
                  </h5>

                  <p className="text-sm text-secondary mb-0">
                    {editingStudent
                      ? "Update student admission and personal details."
                      : "Enter student admission and personal details."}
                  </p>
                </div>

                <button
                  type="button"
                  className="btn-close"
                  onClick={
                    closeModals
                  }
                ></button>
              </div>

              {/* FORM */}

              <form
                onSubmit={
                  handleSubmit
                }
                style={{
                  display: "flex",
                  flexDirection:
                    "column",
                  minHeight: 0,
                  flex: 1,
                }}
              >
                {/* SCROLLABLE BODY */}

                <div
                  className="modal-body"
                  style={{
                    overflowY:
                      "auto",
                    overflowX:
                      "hidden",
                    flex: 1,
                    minHeight: 0,
                    maxHeight:
                      "calc(100vh - 160px)",
                  }}
                >
                  {/* ADMISSION */}

                  <h6 className="text-uppercase text-secondary text-xs font-weight-bolder mb-3">
                    Admission Details
                  </h6>

                  <div className="row">
                    <div className="col-md-8 mb-3">
                      <div className="alert alert-info d-flex align-items-start mb-0">
                        <i className="bi bi-info-circle-fill me-2 mt-1"></i>

                        <div>
                          <strong className="d-block">
                            Admission Number &
                            Student ID
                          </strong>

                          <span className="text-sm">
                            These numbers will
                            be generated
                            automatically by
                            the system when the
                            student is admitted.
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="col-md-4 mb-3">
                      <label className="form-label">
                        Admission Date
                      </label>

                      <input
                        type="date"
                        name="admission_date"
                        className="form-control"
                        value={
                          form.admission_date
                        }
                        onChange={
                          handleChange
                        }
                      />
                    </div>
                  </div>

                  {editingStudent && (
                    <div className="row mb-2">
                      <div className="col-md-6">
                        <div className="card border shadow-none">
                          <div className="card-body p-3">
                            <small className="text-secondary d-block">
                              Admission Number
                            </small>

                            <strong className="text-sm">
                              {
                                editingStudent.admission_number
                              }
                            </strong>
                          </div>
                        </div>
                      </div>

                      <div className="col-md-6">
                        <div className="card border shadow-none">
                          <div className="card-body p-3">
                            <small className="text-secondary d-block">
                              Student ID
                            </small>

                            <strong className="text-sm">
                              {
                                editingStudent.student_id
                              }
                            </strong>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* PERSONAL */}

                  <h6 className="text-uppercase text-secondary text-xs font-weight-bolder mb-3 mt-3">
                    Personal Details
                  </h6>

                  <div className="row">
                    <div className="col-md-4 mb-3">
                      <label className="form-label">
                        First Name *
                      </label>

                      <input
                        type="text"
                        name="first_name"
                        className="form-control"
                        placeholder="Rahul"
                        value={
                          form.first_name
                        }
                        onChange={
                          handleChange
                        }
                      />
                    </div>

                    <div className="col-md-4 mb-3">
                      <label className="form-label">
                        Last Name
                      </label>

                      <input
                        type="text"
                        name="last_name"
                        className="form-control"
                        placeholder="Kumar"
                        value={
                          form.last_name
                        }
                        onChange={
                          handleChange
                        }
                      />
                    </div>

                    <div className="col-md-4 mb-3">
                      <label className="form-label">
                        Gender *
                      </label>

                      <select
                        name="gender"
                        className="form-select"
                        value={
                          form.gender
                        }
                        onChange={
                          handleChange
                        }
                      >
                        <option value="">
                          Select Gender
                        </option>

                        <option value="male">
                          Male
                        </option>

                        <option value="female">
                          Female
                        </option>

                        <option value="other">
                          Other
                        </option>
                      </select>
                    </div>

                    <div className="col-md-4 mb-3">
                      <label className="form-label">
                        Date of Birth
                      </label>

                      <input
                        type="date"
                        name="date_of_birth"
                        className="form-control"
                        value={
                          form.date_of_birth
                        }
                        onChange={
                          handleChange
                        }
                      />
                    </div>

                    {/* PHOTO */}

                    <div className="col-md-8 mb-3">
                      <label className="form-label">
                        Student Photo
                      </label>

                      <div className="row align-items-center">
                        <div className="col-auto">
                          {photoPreview ? (
                            <div
                              className="position-relative"
                              style={{
                                width:
                                  "90px",
                                height:
                                  "90px",
                              }}
                            >
                              <img
                                src={
                                  photoPreview
                                }
                                alt="Student preview"
                                className="border-radius-lg shadow-sm"
                                style={{
                                  width:
                                    "90px",
                                  height:
                                    "90px",
                                  objectFit:
                                    "cover",
                                }}
                              />

                              <button
                                type="button"
                                className="btn btn-sm btn-danger position-absolute"
                                style={{
                                  top:
                                    "-8px",
                                  right:
                                    "-8px",
                                  width:
                                    "28px",
                                  height:
                                    "28px",
                                  padding:
                                    0,
                                  borderRadius:
                                    "50%",
                                }}
                                onClick={
                                  removePhoto
                                }
                                title="Remove photo"
                              >
                                <i className="bi bi-x"></i>
                              </button>
                            </div>
                          ) : (
                            <div
                              className="d-flex align-items-center justify-content-center bg-gradient-primary border-radius-lg"
                              style={{
                                width:
                                  "90px",
                                height:
                                  "90px",
                              }}
                            >
                              <i className="bi bi-person-fill text-white fs-2"></i>
                            </div>
                          )}
                        </div>

                        <div className="col">
                          <input
                            type="file"
                            name="photo"
                            className="form-control"
                            accept="image/*"
                            onChange={
                              handlePhotoChange
                            }
                          />

                          <p className="text-xs text-secondary mb-0 mt-2">
                            JPG, JPEG, PNG or
                            WEBP. Maximum
                            size: 2 MB.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* ACADEMIC */}

                  <h6 className="text-uppercase text-secondary text-xs font-weight-bolder mb-3 mt-3">
                    Academic Details
                  </h6>

                  <div className="row">
                    <div className="col-md-4 mb-3">
                      <label className="form-label">
                        Class
                      </label>

                      <input
                        type="text"
                        name="class_name"
                        className="form-control"
                        placeholder="Class 10"
                        value={
                          form.class_name
                        }
                        onChange={
                          handleChange
                        }
                      />
                    </div>

                    <div className="col-md-4 mb-3">
                      <label className="form-label">
                        Section
                      </label>

                      <input
                        type="text"
                        name="section"
                        className="form-control"
                        placeholder="A"
                        value={
                          form.section
                        }
                        onChange={
                          handleChange
                        }
                      />
                    </div>

                    <div className="col-md-4 mb-3">
                      <label className="form-label">
                        House
                      </label>

                      <select
                        name="house"
                        className="form-select"
                        value={
                          form.house
                        }
                        onChange={
                          handleChange
                        }
                      >
                        <option value="">
                          Select House
                        </option>

                        {houses.map(
                          (house) => (
                            <option
                              key={
                                house.id
                              }
                              value={
                                house.id
                              }
                            >
                              {house.name}
                              {house.code
                                ? ` (${house.code})`
                                : ""}
                            </option>
                          )
                        )}
                      </select>
                    </div>

                    <div className="col-md-4 mb-3">
                      <label className="form-label">
                        Status
                      </label>

                      <select
                        name="status"
                        className="form-select"
                        value={
                          form.status
                        }
                        onChange={
                          handleChange
                        }
                      >
                        <option value="active">
                          Active
                        </option>

                        <option value="inactive">
                          Inactive
                        </option>

                        <option value="left">
                          Left School
                        </option>
                      </select>
                    </div>
                  </div>

                  {/* GUARDIAN */}

                  <h6 className="text-uppercase text-secondary text-xs font-weight-bolder mb-3 mt-3">
                    Parent / Guardian Details
                  </h6>

                  <div className="row">
                    <div className="col-md-4 mb-3">
                      <label className="form-label">
                        Guardian Name
                      </label>

                      <input
                        type="text"
                        name="guardian_name"
                        className="form-control"
                        placeholder="Amit Kumar"
                        value={
                          form.guardian_name
                        }
                        onChange={
                          handleChange
                        }
                      />
                    </div>

                    <div className="col-md-4 mb-3">
                      <label className="form-label">
                        Relation
                      </label>

                      <select
                        name="guardian_relation"
                        className="form-select"
                        value={
                          form.guardian_relation
                        }
                        onChange={
                          handleChange
                        }
                      >
                        <option value="">
                          Select Relation
                        </option>

                        <option value="father">
                          Father
                        </option>

                        <option value="mother">
                          Mother
                        </option>

                        <option value="guardian">
                          Guardian
                        </option>

                        <option value="other">
                          Other
                        </option>
                      </select>
                    </div>

                    <div className="col-md-4 mb-3">
                      <label className="form-label">
                        Guardian Phone
                      </label>

                      <input
                        type="text"
                        name="guardian_phone"
                        className="form-control"
                        placeholder="9876543210"
                        value={
                          form.guardian_phone
                        }
                        onChange={
                          handleChange
                        }
                      />
                    </div>

                    <div className="col-md-6 mb-3">
                      <label className="form-label">
                        Guardian Email
                      </label>

                      <input
                        type="email"
                        name="guardian_email"
                        className="form-control"
                        placeholder="parent@example.com"
                        value={
                          form.guardian_email
                        }
                        onChange={
                          handleChange
                        }
                      />
                    </div>
                  </div>

                  {/* CONTACT */}

                  <h6 className="text-uppercase text-secondary text-xs font-weight-bolder mb-3 mt-3">
                    Contact & Address
                  </h6>

                  <div className="row">
                    <div className="col-md-4 mb-3">
                      <label className="form-label">
                        Student Phone
                      </label>

                      <input
                        type="text"
                        name="phone"
                        className="form-control"
                        placeholder="9876543210"
                        value={
                          form.phone
                        }
                        onChange={
                          handleChange
                        }
                      />
                    </div>

                    <div className="col-md-4 mb-3">
                      <label className="form-label">
                        Student Email
                      </label>

                      <input
                        type="email"
                        name="email"
                        className="form-control"
                        placeholder="student@example.com"
                        value={
                          form.email
                        }
                        onChange={
                          handleChange
                        }
                      />
                    </div>

                    <div className="col-md-4 mb-3">
                      <label className="form-label">
                        Pincode
                      </label>

                      <input
                        type="text"
                        name="pincode"
                        className="form-control"
                        placeholder="854301"
                        value={
                          form.pincode
                        }
                        onChange={
                          handleChange
                        }
                      />
                    </div>

                    <div className="col-12 mb-3">
                      <label className="form-label">
                        Address
                      </label>

                      <textarea
                        name="address"
                        rows="3"
                        className="form-control"
                        placeholder="Enter complete address..."
                        value={
                          form.address
                        }
                        onChange={
                          handleChange
                        }
                      ></textarea>
                    </div>

                    <div className="col-md-6 mb-3">
                      <label className="form-label">
                        City
                      </label>

                      <input
                        type="text"
                        name="city"
                        className="form-control"
                        placeholder="Purnea"
                        value={
                          form.city
                        }
                        onChange={
                          handleChange
                        }
                      />
                    </div>

                    <div className="col-md-6 mb-3">
                      <label className="form-label">
                        State
                      </label>

                      <input
                        type="text"
                        name="state"
                        className="form-control"
                        placeholder="Bihar"
                        value={
                          form.state
                        }
                        onChange={
                          handleChange
                        }
                      />
                    </div>
                  </div>
                </div>

                {/* FOOTER */}

                <div
                  className="modal-footer flex-shrink-0"
                  style={{
                    background: "#fff",
                    position:
                      "relative",
                    zIndex: 2,
                  }}
                >
                  <button
                    type="button"
                    className="btn btn-light"
                    onClick={
                      closeModals
                    }
                    disabled={saving}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="btn bg-gradient-primary"
                    disabled={saving}
                  >
                    {saving ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2"></span>
                        Saving...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-check-lg me-2"></i>

                        {editingStudent
                          ? "Update Student"
                          : "Admit Student"}
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================
          VIEW MODAL
      ================================================== */}

      {showViewModal &&
        selectedStudent && (
          <div
            className="modal fade show d-block"
            tabIndex="-1"
            role="dialog"
            aria-modal="true"
            style={{
              background:
                "rgba(0,0,0,0.55)",
              zIndex: 1055,
              overflowY: "auto",
            }}
          >
            <div
              className="modal-dialog modal-lg"
              role="document"
              style={{
                minHeight:
                  "calc(100vh - 2rem)",
                display: "flex",
                alignItems:
                  "center",
                paddingTop: "1rem",
                paddingBottom:
                  "1rem",
              }}
            >
              <div
                className="modal-content"
                style={{
                  maxHeight:
                    "calc(100vh - 2rem)",
                  display: "flex",
                  flexDirection:
                    "column",
                }}
              >
                <div className="modal-header flex-shrink-0">
                  <div>
                    <h5 className="modal-title mb-1">
                      Student Details
                    </h5>

                    <p className="text-sm text-secondary mb-0">
                      Complete student
                      information
                    </p>
                  </div>

                  <button
                    type="button"
                    className="btn-close"
                    onClick={
                      closeModals
                    }
                  ></button>
                </div>

                <div
                  className="modal-body"
                  style={{
                    overflowY:
                      "auto",
                    overflowX:
                      "hidden",
                    flex: 1,
                    minHeight: 0,
                  }}
                >
                  {/* PROFILE */}

                  <div className="text-center mb-4">
                    {selectedStudent.photo ? (
                      <img
                        src={getPhotoUrl(
                          selectedStudent.photo
                        )}
                        alt={
                          selectedStudent.full_name ||
                          "Student"
                        }
                        className="mx-auto mb-3 shadow-sm"
                        style={{
                          width:
                            "110px",
                          height:
                            "110px",
                          objectFit:
                            "cover",
                          borderRadius:
                            "50%",
                        }}
                      />
                    ) : (
                      <div className="avatar avatar-xl mx-auto mb-3 bg-gradient-primary">
                        <span className="text-white font-weight-bold">
                          {getInitials(
                            selectedStudent
                          )}
                        </span>
                      </div>
                    )}

                    <h5 className="mb-1">
                      {selectedStudent.full_name ||
                        `${selectedStudent.first_name} ${
                          selectedStudent.last_name ||
                          ""
                        }`}
                    </h5>

                    <p className="text-sm text-secondary mb-2">
                      {
                        selectedStudent.student_id
                      }
                    </p>

                    <span
                      className={`badge ${
                        selectedStudent.status ===
                        "active"
                          ? "bg-gradient-success"
                          : selectedStudent.status ===
                            "inactive"
                          ? "bg-gradient-warning"
                          : "bg-gradient-secondary"
                      }`}
                    >
                      {selectedStudent.status ===
                      "left"
                        ? "Left School"
                        : selectedStudent.status}
                    </span>
                  </div>

                  <div className="row">
                    <div className="col-md-4 mb-4">
                      <small className="text-secondary d-block">
                        Admission Number
                      </small>

                      <strong>
                        {
                          selectedStudent.admission_number
                        }
                      </strong>
                    </div>

                    <div className="col-md-4 mb-4">
                      <small className="text-secondary d-block">
                        Admission Date
                      </small>

                      <strong>
                        {formatDate(
                          selectedStudent.admission_date
                        )}
                      </strong>
                    </div>

                    <div className="col-md-4 mb-4">
                      <small className="text-secondary d-block">
                        Date of Birth
                      </small>

                      <strong>
                        {formatDate(
                          selectedStudent.date_of_birth
                        )}
                      </strong>
                    </div>

                    <div className="col-md-4 mb-4">
                      <small className="text-secondary d-block">
                        Gender
                      </small>

                      <strong className="text-capitalize">
                        {
                          selectedStudent.gender
                        }
                      </strong>
                    </div>

                    <div className="col-md-4 mb-4">
                      <small className="text-secondary d-block">
                        Class
                      </small>

                      <strong>
                        {selectedStudent.class_name ||
                          "-"}
                      </strong>
                    </div>

                    <div className="col-md-4 mb-4">
                      <small className="text-secondary d-block">
                        Section
                      </small>

                      <strong>
                        {selectedStudent.section ||
                          "-"}
                      </strong>
                    </div>

                    <div className="col-md-4 mb-4">
                      <small className="text-secondary d-block">
                        House
                      </small>

                      <strong>
                        {selectedStudent.house_name ||
                          "Not assigned"}
                      </strong>
                    </div>

                    <div className="col-md-8 mb-4">
                      <small className="text-secondary d-block">
                        Guardian
                      </small>

                      <strong>
                        {selectedStudent.guardian_name ||
                          "Not provided"}
                      </strong>

                      <p className="text-xs text-secondary mb-0 text-capitalize">
                        {selectedStudent.guardian_relation ||
                          "-"}{" "}
                        •{" "}
                        {selectedStudent.guardian_phone ||
                          "-"}
                      </p>
                    </div>

                    <div className="col-md-6 mb-4">
                      <small className="text-secondary d-block">
                        Guardian Email
                      </small>

                      <strong>
                        {selectedStudent.guardian_email ||
                          "-"}
                      </strong>
                    </div>

                    <div className="col-md-6 mb-4">
                      <small className="text-secondary d-block">
                        Student Phone
                      </small>

                      <strong>
                        {selectedStudent.phone ||
                          "-"}
                      </strong>
                    </div>

                    <div className="col-md-6 mb-4">
                      <small className="text-secondary d-block">
                        Student Email
                      </small>

                      <strong>
                        {selectedStudent.email ||
                          "-"}
                      </strong>
                    </div>

                    <div className="col-md-6 mb-4">
                      <small className="text-secondary d-block">
                        Pincode
                      </small>

                      <strong>
                        {selectedStudent.pincode ||
                          "-"}
                      </strong>
                    </div>

                    <div className="col-12 mb-4">
                      <small className="text-secondary d-block">
                        Address
                      </small>

                      <strong>
                        {selectedStudent.address ||
                          "No address provided"}
                      </strong>

                      <p className="text-xs text-secondary mb-0">
                        {selectedStudent.city}

                        {selectedStudent.city &&
                        selectedStudent.state
                          ? ", "
                          : ""}

                        {selectedStudent.state}

                        {selectedStudent.pincode
                          ? ` - ${selectedStudent.pincode}`
                          : ""}
                      </p>
                    </div>

                    <div className="col-md-6">
                      <small className="text-secondary d-block">
                        Created
                      </small>

                      <strong>
                        {formatDate(
                          selectedStudent.created_at
                        )}
                      </strong>
                    </div>

                    <div className="col-md-6">
                      <small className="text-secondary d-block">
                        Updated
                      </small>

                      <strong>
                        {formatDate(
                          selectedStudent.updated_at
                        )}
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="modal-footer flex-shrink-0">
                  <button
                    type="button"
                    className="btn btn-light"
                    onClick={
                      closeModals
                    }
                  >
                    Close
                  </button>

                  <button
                    type="button"
                    className="btn bg-gradient-primary"
                    onClick={() => {
                      const student =
                        selectedStudent;

                      closeModals();

                      openEditModal(
                        student
                      );
                    }}
                  >
                    <i className="bi bi-pencil me-2"></i>
                    Edit Student
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

      {/* ==================================================
          DELETE MODAL
      ================================================== */}

      {showDeleteModal &&
        selectedStudent && (
          <div
            className="modal fade show d-block"
            tabIndex="-1"
            role="dialog"
            aria-modal="true"
            style={{
              background:
                "rgba(0,0,0,0.55)",
              zIndex: 1055,
              overflowY: "auto",
            }}
          >
            <div
              className="modal-dialog modal-dialog-centered"
              role="document"
            >
              <div className="modal-content">
                <div className="modal-body text-center p-4">
                  <div className="icon icon-shape icon-lg bg-gradient-danger shadow mx-auto mb-3 border-radius-md">
                    <i className="bi bi-trash text-white"></i>
                  </div>

                  <h5>
                    Delete Student?
                  </h5>

                  <p className="text-secondary">
                    Are you sure you want to
                    delete{" "}
                    <strong>
                      {selectedStudent.full_name ||
                        `${selectedStudent.first_name} ${
                          selectedStudent.last_name ||
                          ""
                        }`}
                    </strong>
                    ?
                    <br />
                    This action cannot be
                    undone.
                  </p>

                  <div className="d-flex justify-content-center gap-2">
                    <button
                      type="button"
                      className="btn btn-light"
                      onClick={
                        closeModals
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
                          <span className="spinner-border spinner-border-sm me-2"></span>
                          Deleting...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-trash me-2"></i>
                          Delete Student
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
    </>
  );
}

export default Students;

