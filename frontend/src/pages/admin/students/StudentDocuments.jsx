import { useEffect, useMemo, useState } from "react";
import {
  createStudentDocument,
  deleteStudentDocument,
  getStudentDocuments,
  rejectStudentDocument,
  verifyStudentDocument,
} from "../../../services/studentDocuments";
import { getStudents } from "../../../services/students";

const BACKEND_URL = "http://127.0.0.1:8000";

const DOCUMENT_TYPES = [
  { value: "birth_certificate", label: "Birth Certificate" },
  { value: "aadhaar_card", label: "Aadhaar Card" },
  { value: "transfer_certificate", label: "Transfer Certificate" },
  { value: "previous_marksheet", label: "Previous School Marksheet" },
  { value: "migration_certificate", label: "Migration Certificate" },
  { value: "character_certificate", label: "Character Certificate" },
  { value: "caste_certificate", label: "Caste Certificate" },
  { value: "income_certificate", label: "Income Certificate" },
  { value: "domicile_certificate", label: "Domicile Certificate" },
  { value: "passport_photo", label: "Passport Photo" },
  { value: "student_id_card", label: "Student ID Card" },
  { value: "medical_certificate", label: "Medical Certificate" },
  { value: "other", label: "Other" },
];

const STATUS_OPTIONS = [
  { value: "pending", label: "Pending" },
  { value: "verified", label: "Verified" },
  { value: "rejected", label: "Rejected" },
];

const SESSION_OPTIONS = [
  "2025-26",
  "2026-27",
  "2027-28",
  "2028-29",
  "2029-30",
];

const EMPTY_FORM = {
  student: "",
  document_type: "",
  title: "",
  academic_session: "2026-27",
  file: null,
  description: "",
  remarks: "",
};

function StudentDocuments() {
  const [documents, setDocuments] = useState([]);
  const [students, setStudents] = useState([]);

  const [loading, setLoading] = useState(true);
  const [studentsLoading, setStudentsLoading] = useState(true);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [documentType, setDocumentType] = useState("");
  const [status, setStatus] = useState("");
  const [academicSession, setAcademicSession] = useState("");

  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showActionModal, setShowActionModal] = useState(false);

  const [selectedDocument, setSelectedDocument] = useState(null);
  const [actionType, setActionType] = useState("");

  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  const [actionRemarks, setActionRemarks] = useState("");

  const [page, setPage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  /*
  =========================================================
  LOAD DOCUMENTS
  =========================================================
  */

  const loadDocuments = async () => {
    try {
      setLoading(true);
      setError("");

      const params = {};

      if (search.trim()) {
        params.search = search.trim();
      }

      if (documentType) {
        params.document_type = documentType;
      }

      if (status) {
        params.status = status;
      }

      if (academicSession) {
        params.academic_session = academicSession;
      }

      const data = await getStudentDocuments(params);

      setDocuments(Array.isArray(data) ? data : data?.data || []);
      setPage(1);
    } catch (err) {
      console.error("Student documents error:", err);

      setError(
        err?.response?.data?.detail ||
          "Failed to load student documents."
      );
    } finally {
      setLoading(false);
    }
  };

  /*
  =========================================================
  LOAD STUDENTS
  =========================================================
  */

  const loadStudents = async () => {
    try {
      setStudentsLoading(true);

      const data = await getStudents();

      setStudents(
        Array.isArray(data)
          ? data
          : data?.data || data?.results || []
      );
    } catch (err) {
      console.error("Students loading error:", err);

      setError(
        "Unable to load students. Please try again."
      );
    } finally {
      setStudentsLoading(false);
    }
  };

  useEffect(() => {
    loadDocuments();
    loadStudents();
  }, []);

  /*
  =========================================================
  SEARCH / FILTER
  =========================================================
  */

  const handleSearch = async () => {
    await loadDocuments();
  };

  const handleClearFilters = async () => {
    setSearch("");
    setDocumentType("");
    setStatus("");
    setAcademicSession("");

    try {
      setLoading(true);

      const data = await getStudentDocuments();

      setDocuments(
        Array.isArray(data)
          ? data
          : data?.data || []
      );

      setPage(1);
    } catch (err) {
      setError("Failed to load documents.");
    } finally {
      setLoading(false);
    }
  };

  /*
  =========================================================
  FORM
  =========================================================
  */

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0] || null;

    setForm((previous) => ({
      ...previous,
      file,
    }));
  };

  const openUploadModal = () => {
    setForm(EMPTY_FORM);
    setError("");
    setSuccess("");
    setShowUploadModal(true);
  };

  const closeUploadModal = () => {
    if (submitting) return;

    setShowUploadModal(false);
    setForm(EMPTY_FORM);
  };

  /*
  =========================================================
  UPLOAD DOCUMENT
  =========================================================
  */

  const handleUpload = async (event) => {
    event.preventDefault();

    if (!form.student) {
      setError("Please select a student.");
      return;
    }

    if (!form.document_type) {
      setError("Please select a document type.");
      return;
    }

    if (!form.file) {
      setError("Please select a document file.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const formData = new FormData();

      formData.append("student", form.student);
      formData.append(
        "document_type",
        form.document_type
      );

      if (form.title.trim()) {
        formData.append(
          "title",
          form.title.trim()
        );
      }

      if (form.academic_session) {
        formData.append(
          "academic_session",
          form.academic_session
        );
      }

      formData.append("file", form.file);

      if (form.description.trim()) {
        formData.append(
          "description",
          form.description.trim()
        );
      }

      if (form.remarks.trim()) {
        formData.append(
          "remarks",
          form.remarks.trim()
        );
      }

      await createStudentDocument(formData);

      setSuccess(
        "Student document uploaded successfully."
      );

      setShowUploadModal(false);
      setForm(EMPTY_FORM);

      await loadDocuments();
    } catch (err) {
      console.error("Upload error:", err);

      const apiError = err?.response?.data;

      if (typeof apiError === "object") {
        const firstError = Object.values(apiError)
          .flat()
          .find(Boolean);

        setError(
          firstError ||
            "Failed to upload document."
        );
      } else {
        setError("Failed to upload document.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  /*
  =========================================================
  VIEW DOCUMENT
  =========================================================
  */

  const openViewModal = (document) => {
    setSelectedDocument(document);
    setShowViewModal(true);
  };

  const closeViewModal = () => {
    setShowViewModal(false);
    setSelectedDocument(null);
  };

  /*
  =========================================================
  VERIFY / REJECT
  =========================================================
  */

  const openActionModal = (
    document,
    action
  ) => {
    setSelectedDocument(document);
    setActionType(action);
    setActionRemarks("");
    setShowActionModal(true);
  };

  const closeActionModal = () => {
    if (submitting) return;

    setShowActionModal(false);
    setSelectedDocument(null);
    setActionType("");
    setActionRemarks("");
  };

  const handleDocumentAction = async () => {
    if (!selectedDocument) return;

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      if (actionType === "verify") {
        await verifyStudentDocument(
          selectedDocument.id,
          actionRemarks.trim()
        );

        setSuccess(
          "Document verified successfully."
        );
      }

      if (actionType === "reject") {
        if (!actionRemarks.trim()) {
          setError(
            "Please provide a rejection remark."
          );
          setSubmitting(false);
          return;
        }

        await rejectStudentDocument(
          selectedDocument.id,
          actionRemarks.trim()
        );

        setSuccess(
          "Document rejected successfully."
        );
      }

      closeActionModal();
      await loadDocuments();
    } catch (err) {
      console.error(
        "Document action error:",
        err
      );

      setError(
        err?.response?.data?.detail ||
          "Failed to update document status."
      );
    } finally {
      setSubmitting(false);
    }
  };

  /*
  =========================================================
  DELETE
  =========================================================
  */

  const handleDelete = async (document) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${getDocumentTitle(
        document
      )}"?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await deleteStudentDocument(
        document.id
      );

      setSuccess(
        "Student document deleted successfully."
      );

      await loadDocuments();
    } catch (err) {
      console.error("Delete error:", err);

      setError(
        err?.response?.data?.detail ||
          "Failed to delete document."
      );
    }
  };

  /*
  =========================================================
  SUMMARY
  =========================================================
  */

  const summary = useMemo(() => {
    return {
      total: documents.length,

      pending: documents.filter(
        (item) => item.status === "pending"
      ).length,

      verified: documents.filter(
        (item) => item.status === "verified"
      ).length,

      rejected: documents.filter(
        (item) => item.status === "rejected"
      ).length,
    };
  }, [documents]);

  /*
  =========================================================
  PAGINATION
  =========================================================
  */

  const totalPages = Math.ceil(
    documents.length / ITEMS_PER_PAGE
  );

  const paginatedDocuments = documents.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE
  );

  /*
  =========================================================
  HELPERS
  =========================================================
  */

  function getDocumentTitle(document) {
    return (
      document?.title ||
      document?.document_type_display ||
      getDocumentTypeLabel(
        document?.document_type
      ) ||
      "Student Document"
    );
  }

  function getDocumentTypeLabel(type) {
    const item = DOCUMENT_TYPES.find(
      (documentTypeItem) =>
        documentTypeItem.value === type
    );

    return (
      item?.label ||
      type ||
      "Unknown"
    );
  }

  function getStatusLabel(value) {
    const item = STATUS_OPTIONS.find(
      (statusItem) =>
        statusItem.value === value
    );

    return item?.label || value || "Unknown";
  }

  function getStudentName(student) {
    if (!student) return "Unknown Student";

    if (student.full_name) {
      return student.full_name;
    }

    return `${student.first_name || ""} ${
      student.last_name || ""
    }`.trim() || "Unknown Student";
  }

  function getInitials(name) {
    if (!name) return "ST";

    return name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase();
  }

  function getFileUrl(file) {
    if (!file) return "";

    if (
      file.startsWith("http://") ||
      file.startsWith("https://")
    ) {
      return file;
    }

    return `${BACKEND_URL}${file}`;
  }

  function formatDate(date) {
    if (!date) return "-";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "-";
    }

    return parsedDate.toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  }

  function getFileExtension(file) {
    if (!file) return "";

    const cleanFile = file.split("?")[0];
    const parts = cleanFile.split(".");

    return parts.length > 1
      ? parts.pop().toUpperCase()
      : "";
  }

  function isImageFile(file) {
    if (!file) return false;

    return /\.(jpg|jpeg|png|gif|webp)$/i.test(
      file
    );
  }

  /*
  =========================================================
  BODY SCROLL LOCK
  =========================================================
  */

  useEffect(() => {
    const modalOpen =
      showUploadModal ||
      showViewModal ||
      showActionModal;

    if (modalOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [
    showUploadModal,
    showViewModal,
    showActionModal,
  ]);

  /*
  =========================================================
  UI
  =========================================================
  */

  return (
    <>
      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="row mb-4">
        <div className="col-12">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
            <div>
              <h5 className="mb-1">
                Student Documents
              </h5>

              <p className="text-sm text-secondary mb-0">
                Manage, upload and verify student
                documents.
              </p>
            </div>

            <button
              type="button"
              className="btn bg-gradient-primary mb-0"
              onClick={openUploadModal}
            >
              <i className="bi bi-cloud-arrow-up me-2" />
              Upload Document
            </button>
          </div>
        </div>
      </div>

      {/* =====================================================
          ALERTS
      ===================================================== */}

      {error && (
        <div
          className="alert alert-danger alert-dismissible fade show text-sm"
          role="alert"
        >
          <i className="bi bi-exclamation-triangle me-2" />
          {error}

          <button
            type="button"
            className="btn-close"
            onClick={() => setError("")}
          />
        </div>
      )}

      {success && (
        <div
          className="alert alert-success alert-dismissible fade show text-sm"
          role="alert"
        >
          <i className="bi bi-check-circle me-2" />
          {success}

          <button
            type="button"
            className="btn-close"
            onClick={() => setSuccess("")}
          />
        </div>
      )}

      {/* =====================================================
          SUMMARY CARDS
      ===================================================== */}

      <div className="row">
        <SummaryCard
          title="Total Documents"
          value={summary.total}
          icon="bi bi-file-earmark-text"
          iconClass="bg-gradient-primary"
        />

        <SummaryCard
          title="Pending"
          value={summary.pending}
          icon="bi bi-hourglass-split"
          iconClass="bg-gradient-warning"
        />

        <SummaryCard
          title="Verified"
          value={summary.verified}
          icon="bi bi-patch-check"
          iconClass="bg-gradient-success"
        />

        <SummaryCard
          title="Rejected"
          value={summary.rejected}
          icon="bi bi-file-earmark-x"
          iconClass="bg-gradient-danger"
        />
      </div>

      {/* =====================================================
          FILTER CARD
      ===================================================== */}

      <div className="card mb-4">
        <div className="card-header pb-0">
          <h6 className="mb-0">
            Search & Filters
          </h6>
        </div>

        <div className="card-body">
          <div className="row g-3">
            <div className="col-lg-4 col-md-6">
              <label className="form-label text-sm">
                Search Student
              </label>

              <div className="input-group">
                <span className="input-group-text">
                  <i className="bi bi-search" />
                </span>

                <input
                  type="text"
                  className="form-control"
                  placeholder="Name, admission number..."
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      handleSearch();
                    }
                  }}
                />
              </div>
            </div>

            <div className="col-lg-2 col-md-6">
              <label className="form-label text-sm">
                Document Type
              </label>

              <select
                className="form-select"
                value={documentType}
                onChange={(event) =>
                  setDocumentType(
                    event.target.value
                  )
                }
              >
                <option value="">
                  All Types
                </option>

                {DOCUMENT_TYPES.map((item) => (
                  <option
                    key={item.value}
                    value={item.value}
                  >
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-lg-2 col-md-6">
              <label className="form-label text-sm">
                Status
              </label>

              <select
                className="form-select"
                value={status}
                onChange={(event) =>
                  setStatus(event.target.value)
                }
              >
                <option value="">
                  All Status
                </option>

                {STATUS_OPTIONS.map((item) => (
                  <option
                    key={item.value}
                    value={item.value}
                  >
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-lg-2 col-md-6">
              <label className="form-label text-sm">
                Academic Session
              </label>

              <select
                className="form-select"
                value={academicSession}
                onChange={(event) =>
                  setAcademicSession(
                    event.target.value
                  )
                }
              >
                <option value="">
                  All Sessions
                </option>

                {SESSION_OPTIONS.map(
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

            <div className="col-lg-2 col-md-12 d-flex align-items-end gap-2">
              <button
                type="button"
                className="btn bg-gradient-primary mb-0 flex-grow-1"
                onClick={handleSearch}
                disabled={loading}
              >
                <i className="bi bi-search me-1" />
                Search
              </button>

              <button
                type="button"
                className="btn btn-outline-secondary mb-0"
                onClick={handleClearFilters}
                title="Clear filters"
              >
                <i className="bi bi-arrow-clockwise" />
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
                Documents
              </h6>

              <p className="text-xs text-secondary mb-0">
                {documents.length} document
                {documents.length !== 1
                  ? "s"
                  : ""}
              </p>
            </div>

            <button
              type="button"
              className="btn btn-sm btn-outline-primary mb-0"
              onClick={loadDocuments}
              disabled={loading}
            >
              <i className="bi bi-arrow-repeat me-1" />
              Refresh
            </button>
          </div>
        </div>

        <div className="card-body px-0 pt-0 pb-2">
          {loading ? (
            <LoadingState />
          ) : paginatedDocuments.length === 0 ? (
            <EmptyState
              onUpload={openUploadModal}
            />
          ) : (
            <>
              <div className="table-responsive p-0">
                <table className="table align-items-center mb-0">
                  <thead>
                    <tr>
                      <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7 ps-4">
                        Student
                      </th>

                      <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                        Document
                      </th>

                      <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                        Type
                      </th>

                      <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                        Session
                      </th>

                      <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                        Uploaded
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
                    {paginatedDocuments.map(
                      (document) => {
                        const studentName =
                          document.student_name ||
                          "Unknown Student";

                        return (
                          <tr
                            key={
                              document.id
                            }
                          >
                            <td className="ps-4">
                              <div className="d-flex px-2 py-1">
                                <div>
                                  <div className="avatar avatar-sm me-3 bg-gradient-primary rounded-circle d-flex align-items-center justify-content-center">
                                    <span className="text-white text-xs font-weight-bold">
                                      {getInitials(
                                        studentName
                                      )}
                                    </span>
                                  </div>
                                </div>

                                <div className="d-flex flex-column justify-content-center">
                                  <h6 className="mb-0 text-sm">
                                    {studentName}
                                  </h6>

                                  <p className="text-xs text-secondary mb-0">
                                    {document.admission_number ||
                                      "-"}
                                  </p>
                                </div>
                              </div>
                            </td>

                            <td>
                              <div className="d-flex align-items-center">
                                <div className="icon icon-shape icon-sm bg-gradient-light shadow text-center me-2">
                                  <i className="bi bi-file-earmark text-dark" />
                                </div>

                                <div>
                                  <h6 className="mb-0 text-sm">
                                    {getDocumentTitle(
                                      document
                                    )}
                                  </h6>

                                  <p className="text-xs text-secondary mb-0">
                                    {getFileExtension(
                                      document.file
                                    )}
                                  </p>
                                </div>
                              </div>
                            </td>

                            <td>
                              <p className="text-xs font-weight-bold mb-0">
                                {document.document_type_display ||
                                  getDocumentTypeLabel(
                                    document.document_type
                                  )}
                              </p>
                            </td>

                            <td>
                              <span className="text-xs font-weight-bold">
                                {document.academic_session ||
                                  "-"}
                              </span>
                            </td>

                            <td>
                              <span className="text-xs text-secondary">
                                {formatDate(
                                  document.created_at
                                )}
                              </span>
                            </td>

                            <td>
                              <StatusBadge
                                status={
                                  document.status
                                }
                              />
                            </td>

                            <td>
                              <div className="d-flex align-items-center gap-1">
                                <button
                                  type="button"
                                  className="btn btn-link text-info px-2 mb-0"
                                  title="View"
                                  onClick={() =>
                                    openViewModal(
                                      document
                                    )
                                  }
                                >
                                  <i className="bi bi-eye" />
                                </button>

                                {document.file && (
                                  <a
                                    href={getFileUrl(
                                      document.file
                                    )}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="btn btn-link text-primary px-2 mb-0"
                                    title="Open / Download"
                                  >
                                    <i className="bi bi-download" />
                                  </a>
                                )}

                                {document.status ===
                                  "pending" && (
                                  <>
                                    <button
                                      type="button"
                                      className="btn btn-link text-success px-2 mb-0"
                                      title="Verify"
                                      onClick={() =>
                                        openActionModal(
                                          document,
                                          "verify"
                                        )
                                      }
                                    >
                                      <i className="bi bi-check-circle" />
                                    </button>

                                    <button
                                      type="button"
                                      className="btn btn-link text-warning px-2 mb-0"
                                      title="Reject"
                                      onClick={() =>
                                        openActionModal(
                                          document,
                                          "reject"
                                        )
                                      }
                                    >
                                      <i className="bi bi-x-circle" />
                                    </button>
                                  </>
                                )}

                                <button
                                  type="button"
                                  className="btn btn-link text-danger px-2 mb-0"
                                  title="Delete"
                                  onClick={() =>
                                    handleDelete(
                                      document
                                    )
                                  }
                                >
                                  <i className="bi bi-trash" />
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

              {/* Pagination */}

              {totalPages > 1 && (
                <div className="d-flex justify-content-between align-items-center px-4 pt-3">
                  <p className="text-sm text-secondary mb-0">
                    Showing{" "}
                    {(page - 1) *
                      ITEMS_PER_PAGE +
                      1}{" "}
                    to{" "}
                    {Math.min(
                      page * ITEMS_PER_PAGE,
                      documents.length
                    )}{" "}
                    of {documents.length}
                  </p>

                  <div className="d-flex gap-1">
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary mb-0"
                      disabled={page === 1}
                      onClick={() =>
                        setPage(
                          (previous) =>
                            previous - 1
                        )
                      }
                    >
                      <i className="bi bi-chevron-left" />
                    </button>

                    {Array.from(
                      {
                        length: totalPages,
                      },
                      (_, index) => index + 1
                    ).map(
                      (pageNumber) => (
                        <button
                          key={pageNumber}
                          type="button"
                          className={`btn btn-sm mb-0 ${
                            page === pageNumber
                              ? "bg-gradient-primary text-white"
                              : "btn-outline-secondary"
                          }`}
                          onClick={() =>
                            setPage(
                              pageNumber
                            )
                          }
                        >
                          {pageNumber}
                        </button>
                      )
                    )}

                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary mb-0"
                      disabled={
                        page === totalPages
                      }
                      onClick={() =>
                        setPage(
                          (previous) =>
                            previous + 1
                        )
                      }
                    >
                      <i className="bi bi-chevron-right" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* =====================================================
          UPLOAD MODAL
      ===================================================== */}

      {showUploadModal && (
        <ModalOverlay
          title="Upload Student Document"
          icon="bi bi-cloud-arrow-up"
          onClose={closeUploadModal}
          large
        >
          <form onSubmit={handleUpload}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label text-sm">
                  Student <span className="text-danger">*</span>
                </label>

                <select
                  name="student"
                  className="form-select"
                  value={form.student}
                  onChange={handleFormChange}
                  disabled={
                    studentsLoading ||
                    submitting
                  }
                  required
                >
                  <option value="">
                    {studentsLoading
                      ? "Loading students..."
                      : "Select Student"}
                  </option>

                  {students.map((student) => (
                    <option
                      key={student.id}
                      value={student.id}
                    >
                      {getStudentName(student)}
                      {student.admission_number
                        ? ` — ${student.admission_number}`
                        : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label text-sm">
                  Document Type{" "}
                  <span className="text-danger">
                    *
                  </span>
                </label>

                <select
                  name="document_type"
                  className="form-select"
                  value={form.document_type}
                  onChange={handleFormChange}
                  disabled={submitting}
                  required
                >
                  <option value="">
                    Select Document Type
                  </option>

                  {DOCUMENT_TYPES.map(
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

              <div className="col-md-6">
                <label className="form-label text-sm">
                  Document Title
                </label>

                <input
                  type="text"
                  name="title"
                  className="form-control"
                  placeholder="Enter document title"
                  value={form.title}
                  onChange={handleFormChange}
                  disabled={submitting}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label text-sm">
                  Academic Session
                </label>

                <select
                  name="academic_session"
                  className="form-select"
                  value={
                    form.academic_session
                  }
                  onChange={handleFormChange}
                  disabled={submitting}
                >
                  {SESSION_OPTIONS.map(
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

              <div className="col-12">
                <label className="form-label text-sm">
                  Document File{" "}
                  <span className="text-danger">
                    *
                  </span>
                </label>

                <input
                  type="file"
                  className="form-control"
                  onChange={handleFileChange}
                  disabled={submitting}
                  accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx"
                  required
                />

                <small className="text-secondary">
                  Supported: PDF, JPG, JPEG, PNG,
                  WEBP, DOC, DOCX
                </small>

                {form.file && (
                  <div className="mt-2 p-2 border-radius-md bg-gray-100">
                    <i className="bi bi-file-earmark me-2" />
                    <span className="text-sm">
                      {form.file.name}
                    </span>
                  </div>
                )}
              </div>

              <div className="col-md-6">
                <label className="form-label text-sm">
                  Description
                </label>

                <textarea
                  name="description"
                  className="form-control"
                  rows="4"
                  placeholder="Enter description..."
                  value={form.description}
                  onChange={handleFormChange}
                  disabled={submitting}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label text-sm">
                  Remarks
                </label>

                <textarea
                  name="remarks"
                  className="form-control"
                  rows="4"
                  placeholder="Enter remarks..."
                  value={form.remarks}
                  onChange={handleFormChange}
                  disabled={submitting}
                />
              </div>
            </div>

            <div className="d-flex justify-content-end gap-2 mt-4">
              <button
                type="button"
                className="btn btn-light mb-0"
                onClick={closeUploadModal}
                disabled={submitting}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="btn bg-gradient-primary mb-0"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <i className="bi bi-cloud-arrow-up me-2" />
                    Upload Document
                  </>
                )}
              </button>
            </div>
          </form>
        </ModalOverlay>
      )}

      {/* =====================================================
          VIEW MODAL
      ===================================================== */}

      {showViewModal &&
        selectedDocument && (
          <ModalOverlay
            title="Document Details"
            icon="bi bi-file-earmark-text"
            onClose={closeViewModal}
            large
          >
            <div className="row g-4">
              <div className="col-lg-5">
                <div className="card shadow-none border">
                  <div className="card-body text-center">
                    {isImageFile(
                      selectedDocument.file
                    ) ? (
                      <img
                        src={getFileUrl(
                          selectedDocument.file
                        )}
                        alt={getDocumentTitle(
                          selectedDocument
                        )}
                        className="img-fluid border-radius-lg"
                        style={{
                          maxHeight: "350px",
                          objectFit: "contain",
                        }}
                      />
                    ) : (
                      <div className="py-5">
                        <i
                          className="bi bi-file-earmark-pdf text-primary"
                          style={{
                            fontSize: "70px",
                          }}
                        />

                        <h6 className="mt-3 mb-1">
                          {
                            getFileExtension(
                              selectedDocument.file
                            )
                          }{" "}
                          Document
                        </h6>

                        <a
                          href={getFileUrl(
                            selectedDocument.file
                          )}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-sm bg-gradient-primary mt-3"
                        >
                          <i className="bi bi-download me-2" />
                          Open Document
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="col-lg-7">
                <DetailRow
                  label="Student"
                  value={
                    selectedDocument.student_name
                  }
                />

                <DetailRow
                  label="Admission Number"
                  value={
                    selectedDocument.admission_number
                  }
                />

                <DetailRow
                  label="Document"
                  value={getDocumentTitle(
                    selectedDocument
                  )}
                />

                <DetailRow
                  label="Type"
                  value={
                    selectedDocument.document_type_display ||
                    getDocumentTypeLabel(
                      selectedDocument.document_type
                    )
                  }
                />

                <DetailRow
                  label="Academic Session"
                  value={
                    selectedDocument.academic_session
                  }
                />

                <DetailRow
                  label="Status"
                  value={
                    <StatusBadge
                      status={
                        selectedDocument.status
                      }
                    />
                  }
                />

                <DetailRow
                  label="Uploaded By"
                  value={
                    selectedDocument.uploaded_by_name ||
                    "-"
                  }
                />

                <DetailRow
                  label="Uploaded On"
                  value={formatDate(
                    selectedDocument.created_at
                  )}
                />

                <DetailRow
                  label="Verified By"
                  value={
                    selectedDocument.verified_by_name ||
                    "-"
                  }
                />

                <DetailRow
                  label="Verified On"
                  value={formatDate(
                    selectedDocument.verified_at
                  )}
                />

                <DetailRow
                  label="Remarks"
                  value={
                    selectedDocument.remarks ||
                    "-"
                  }
                />

                <DetailRow
                  label="Description"
                  value={
                    selectedDocument.description ||
                    "-"
                  }
                />
              </div>
            </div>
          </ModalOverlay>
        )}

      {/* =====================================================
          ACTION MODAL
      ===================================================== */}

      {showActionModal &&
        selectedDocument && (
          <ModalOverlay
            title={
              actionType === "verify"
                ? "Verify Document"
                : "Reject Document"
            }
            icon={
              actionType === "verify"
                ? "bi bi-check-circle"
                : "bi bi-x-circle"
            }
            onClose={closeActionModal}
          >
            <div className="mb-3">
              <p className="text-sm mb-1">
                Student
              </p>

              <h6 className="mb-0">
                {selectedDocument.student_name}
              </h6>
            </div>

            <div className="mb-3">
              <p className="text-sm mb-1">
                Document
              </p>

              <h6 className="mb-0">
                {getDocumentTitle(
                  selectedDocument
                )}
              </h6>
            </div>

            <div className="mb-3">
              <label className="form-label text-sm">
                {actionType === "reject"
                  ? "Rejection Remark"
                  : "Remarks"}
                {actionType === "reject" && (
                  <span className="text-danger">
                    {" "}
                    *
                  </span>
                )}
              </label>

              <textarea
                className="form-control"
                rows="4"
                value={actionRemarks}
                onChange={(event) =>
                  setActionRemarks(
                    event.target.value
                  )
                }
                placeholder={
                  actionType === "reject"
                    ? "Enter reason for rejection..."
                    : "Enter verification remark..."
                }
                disabled={submitting}
              />
            </div>

            <div className="d-flex justify-content-end gap-2">
              <button
                type="button"
                className="btn btn-light mb-0"
                onClick={closeActionModal}
                disabled={submitting}
              >
                Cancel
              </button>

              <button
                type="button"
                className={`btn mb-0 ${
                  actionType === "verify"
                    ? "bg-gradient-success"
                    : "bg-gradient-danger"
                }`}
                onClick={
                  handleDocumentAction
                }
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" />
                    Processing...
                  </>
                ) : actionType === "verify" ? (
                  <>
                    <i className="bi bi-check-circle me-2" />
                    Verify Document
                  </>
                ) : (
                  <>
                    <i className="bi bi-x-circle me-2" />
                    Reject Document
                  </>
                )}
              </button>
            </div>
          </ModalOverlay>
        )}
    </>
  );
}


/*
=========================================================
SUMMARY CARD
=========================================================
*/

function SummaryCard({
  title,
  value,
  icon,
  iconClass,
}) {
  return (
    <div className="col-xl-3 col-sm-6 mb-4">
      <div className="card">
        <div className="card-body p-3">
          <div className="row">
            <div className="col-8">
              <div className="numbers">
                <p className="text-sm mb-0 text-capitalize font-weight-bold">
                  {title}
                </p>

                <h5 className="font-weight-bolder mb-0">
                  {value}
                </h5>
              </div>
            </div>

            <div className="col-4 text-end">
              <div
                className={`icon icon-shape shadow text-center border-radius-md ${iconClass}`}
              >
                <i
                  className={`${icon} text-lg opacity-10`}
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


/*
=========================================================
STATUS BADGE
=========================================================
*/

function StatusBadge({ status }) {
  const config = {
    pending: {
      className: "bg-gradient-warning",
      icon: "bi bi-hourglass-split",
    },

    verified: {
      className: "bg-gradient-success",
      icon: "bi bi-check-circle",
    },

    rejected: {
      className: "bg-gradient-danger",
      icon: "bi bi-x-circle",
    },
  };

  const current =
    config[status] || {
      className: "bg-gradient-secondary",
      icon: "bi bi-question-circle",
    };

  return (
    <span
      className={`badge ${current.className}`}
    >
      <i
        className={`${current.icon} me-1`}
      />
      {status
        ? status.charAt(0).toUpperCase() +
          status.slice(1)
        : "Unknown"}
    </span>
  );
}


/*
=========================================================
LOADING STATE
=========================================================
*/

function LoadingState() {
  return (
    <div className="text-center py-5">
      <div
        className="spinner-border text-primary"
        role="status"
      />

      <p className="text-sm text-secondary mt-3 mb-0">
        Loading student documents...
      </p>
    </div>
  );
}


/*
=========================================================
EMPTY STATE
=========================================================
*/

function EmptyState({ onUpload }) {
  return (
    <div className="text-center py-5 px-3">
      <div className="icon icon-shape icon-lg bg-gradient-light shadow mx-auto mb-3">
        <i className="bi bi-file-earmark-x text-dark" />
      </div>

      <h6>No student documents found</h6>

      <p className="text-sm text-secondary mb-3">
        Upload a document to get started.
      </p>

      <button
        type="button"
        className="btn btn-sm bg-gradient-primary"
        onClick={onUpload}
      >
        <i className="bi bi-cloud-arrow-up me-2" />
        Upload Document
      </button>
    </div>
  );
}


/*
=========================================================
DETAIL ROW
=========================================================
*/

function DetailRow({
  label,
  value,
}) {
  return (
    <div className="d-flex border-bottom py-2">
      <div
        className="text-sm text-secondary"
        style={{
          width: "170px",
          minWidth: "170px",
        }}
      >
        {label}
      </div>

      <div className="text-sm font-weight-bold">
        {value || "-"}
      </div>
    </div>
  );
}


/*
=========================================================
MODAL
=========================================================
*/

function ModalOverlay({
  title,
  icon,
  onClose,
  children,
  large = false,
}) {
  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
      style={{
        backgroundColor:
          "rgba(0, 0, 0, 0.55)",
        zIndex: 1050,
        padding: "20px",
      }}
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget
        ) {
          onClose();
        }
      }}
    >
      <div
        className="card w-100"
        style={{
          maxWidth: large
            ? "950px"
            : "600px",
          maxHeight: "90vh",
          overflowY: "auto",
        }}
      >
        <div className="card-header d-flex justify-content-between align-items-center pb-3">
          <div className="d-flex align-items-center">
            <div className="icon icon-shape icon-sm bg-gradient-primary shadow text-center me-3">
              <i
                className={`${icon} text-white`}
              />
            </div>

            <h6 className="mb-0">
              {title}
            </h6>
          </div>

          <button
            type="button"
            className="btn btn-link text-secondary mb-0 p-0"
            onClick={onClose}
          >
            <i className="bi bi-x-lg fs-5" />
          </button>
        </div>

        <div className="card-body">
          {children}
        </div>
      </div>
    </div>
  );
}

export default StudentDocuments;