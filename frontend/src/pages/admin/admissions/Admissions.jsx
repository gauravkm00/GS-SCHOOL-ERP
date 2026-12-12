import { useEffect, useMemo, useState } from "react";

import {
  approveAdmission,
  createAdmission,
  deleteAdmission,
  getAdmissions,
  updateAdmission,
  updateAdmissionStatus,
} from "../../../services/admissions";


/* =========================================================
   INITIAL FORM
========================================================= */

const INITIAL_FORM = {
  application_date: "",
  application_type: "new",

  first_name: "",
  last_name: "",
  gender: "male",
  date_of_birth: "",

  applying_class: "",
  applying_section: "",

  previous_school: "",
  previous_class: "",

  guardian_name: "",
  guardian_relation: "",
  guardian_phone: "",
  guardian_email: "",
  alternate_phone: "",

  address: "",
  city: "",
  state: "",
  pincode: "",

  remarks: "",
  rejection_reason: "",

  photo: null,
  birth_certificate: null,
  previous_school_certificate: null,
  transfer_certificate: null,
  id_proof: null,
  other_document: null,
};


/* =========================================================
   OPTIONS
========================================================= */

const STATUS_OPTIONS = [
  {
    value: "pending",
    label: "Pending",
    badge: "bg-gradient-warning",
  },
  {
    value: "under_review",
    label: "Under Review",
    badge: "bg-gradient-info",
  },
  {
    value: "approved",
    label: "Approved",
    badge: "bg-gradient-success",
  },
  {
    value: "rejected",
    label: "Rejected",
    badge: "bg-gradient-danger",
  },
  {
    value: "cancelled",
    label: "Cancelled",
    badge: "bg-gradient-secondary",
  },
];

const CLASS_OPTIONS = [
  "Nursery",
  "LKG",
  "UKG",
  "Class 1",
  "Class 2",
  "Class 3",
  "Class 4",
  "Class 5",
  "Class 6",
  "Class 7",
  "Class 8",
  "Class 9",
  "Class 10",
  "Class 11",
  "Class 12",
];


/* =========================================================
   HELPERS
========================================================= */

const getStatusMeta = (status) => {
  return (
    STATUS_OPTIONS.find((item) => item.value === status) || {
      label: status || "Unknown",
      badge: "bg-gradient-secondary",
    }
  );
};

const formatDate = (date) => {
  if (!date) return "-";

  try {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return date;
  }
};

const formatDateTime = (date) => {
  if (!date) return "-";

  try {
    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return date;
  }
};


/* =========================================================
   COMPONENT
========================================================= */

export default function Admissions() {
  /* -------------------------------------------------------
     DATA
  ------------------------------------------------------- */

  const [admissions, setAdmissions] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);

  /* -------------------------------------------------------
     FILTERS
  ------------------------------------------------------- */

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [classFilter, setClassFilter] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  /* -------------------------------------------------------
     FORM MODAL
  ------------------------------------------------------- */

  const [showFormModal, setShowFormModal] = useState(false);
  const [editingAdmission, setEditingAdmission] = useState(null);

  const [form, setForm] = useState(INITIAL_FORM);

  const [photoPreview, setPhotoPreview] = useState("");

  /* -------------------------------------------------------
     VIEW MODAL
  ------------------------------------------------------- */

  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedAdmission, setSelectedAdmission] = useState(null);

  /* -------------------------------------------------------
     DELETE MODAL
  ------------------------------------------------------- */

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  /* -------------------------------------------------------
     APPROVE MODAL
  ------------------------------------------------------- */

  const [showApproveModal, setShowApproveModal] = useState(false);
  const [approveTarget, setApproveTarget] = useState(null);

  /* =======================================================
     BODY SCROLL LOCK
  ======================================================= */

  useEffect(() => {
    const modalOpen =
      showFormModal ||
      showViewModal ||
      showDeleteModal ||
      showApproveModal;

    if (modalOpen) {
      const previousOverflow = document.body.style.overflow;

      document.body.style.overflow = "hidden";

      return () => {
        document.body.style.overflow = previousOverflow;
      };
    }
  }, [
    showFormModal,
    showViewModal,
    showDeleteModal,
    showApproveModal,
  ]);


  /* =======================================================
     TOAST AUTO HIDE
  ======================================================= */

  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => {
      setToast(null);
    }, 3500);

    return () => clearTimeout(timer);
  }, [toast]);


  /* =======================================================
     LOAD ADMISSIONS
  ======================================================= */

  const loadAdmissions = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAdmissions();

      /*
       * Supports:
       * { success: true, data: [] }
       * OR
       * []
       */

      const data = Array.isArray(response)
        ? response
        : Array.isArray(response?.data)
        ? response.data
        : [];

      setAdmissions(data);
    } catch (err) {
      console.error("Admissions load error:", err);

      const message =
        err?.response?.data?.detail ||
        err?.response?.data?.message ||
        err?.message ||
        "Failed to load admissions.";

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdmissions();
  }, []);


  /* =======================================================
     STATS
  ======================================================= */

  const stats = useMemo(() => {
    return {
      total: admissions.length,

      pending: admissions.filter(
        (item) => item.status === "pending"
      ).length,

      under_review: admissions.filter(
        (item) => item.status === "under_review"
      ).length,

      approved: admissions.filter(
        (item) => item.status === "approved"
      ).length,

      rejected: admissions.filter(
        (item) => item.status === "rejected"
      ).length,
    };
  }, [admissions]);


  /* =======================================================
     FILTERED DATA
  ======================================================= */

  const filteredAdmissions = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return admissions.filter((item) => {
      const matchesSearch =
        !searchText ||
        item.application_number
          ?.toLowerCase()
          .includes(searchText) ||
        item.full_name
          ?.toLowerCase()
          .includes(searchText) ||
        item.first_name
          ?.toLowerCase()
          .includes(searchText) ||
        item.last_name
          ?.toLowerCase()
          .includes(searchText) ||
        item.guardian_name
          ?.toLowerCase()
          .includes(searchText) ||
        item.guardian_phone
          ?.toLowerCase()
          .includes(searchText);

      const matchesStatus =
        !statusFilter || item.status === statusFilter;

      const matchesClass =
        !classFilter || item.applying_class === classFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesClass
      );
    });
  }, [
    admissions,
    search,
    statusFilter,
    classFilter,
  ]);


  /* =======================================================
     PAGINATION
  ======================================================= */

  const totalPages = Math.max(
    1,
    Math.ceil(
      filteredAdmissions.length / itemsPerPage
    )
  );

  const safeCurrentPage = Math.min(
    currentPage,
    totalPages
  );

  const startIndex =
    (safeCurrentPage - 1) * itemsPerPage;

  const paginatedAdmissions =
    filteredAdmissions.slice(
      startIndex,
      startIndex + itemsPerPage
    );

  useEffect(() => {
    setCurrentPage(1);
  }, [
    search,
    statusFilter,
    classFilter,
  ]);


  /* =======================================================
     FORM HANDLERS
  ======================================================= */

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };


  const handleFileChange = (e) => {
    const { name, files } = e.target;

    const file = files?.[0] || null;

    setForm((previous) => ({
      ...previous,
      [name]: file,
    }));

    if (name === "photo") {
      if (photoPreview) {
        URL.revokeObjectURL(photoPreview);
      }

      if (file) {
        setPhotoPreview(
          URL.createObjectURL(file)
        );
      } else {
        setPhotoPreview("");
      }
    }
  };


  /* =======================================================
     OPEN ADD MODAL
  ======================================================= */

  const openAddModal = () => {
    setEditingAdmission(null);

    setForm({
      ...INITIAL_FORM,
      application_date:
        new Date().toISOString().split("T")[0],
    });

    setPhotoPreview("");

    setShowFormModal(true);
  };


  /* =======================================================
     OPEN EDIT MODAL
  ======================================================= */

  const openEditModal = (admission) => {
    if (admission.status === "approved") {
      setToast({
        type: "warning",
        message:
          "Approved admission cannot be edited.",
      });

      return;
    }

    setEditingAdmission(admission);

    setForm({
      application_date:
        admission.application_date || "",

      application_type:
        admission.application_type || "new",

      first_name:
        admission.first_name || "",

      last_name:
        admission.last_name || "",

      gender:
        admission.gender || "male",

      date_of_birth:
        admission.date_of_birth || "",

      applying_class:
        admission.applying_class || "",

      applying_section:
        admission.applying_section || "",

      previous_school:
        admission.previous_school || "",

      previous_class:
        admission.previous_class || "",

      guardian_name:
        admission.guardian_name || "",

      guardian_relation:
        admission.guardian_relation || "",

      guardian_phone:
        admission.guardian_phone || "",

      guardian_email:
        admission.guardian_email || "",

      alternate_phone:
        admission.alternate_phone || "",

      address:
        admission.address || "",

      city:
        admission.city || "",

      state:
        admission.state || "",

      pincode:
        admission.pincode || "",

      remarks:
        admission.remarks || "",

      rejection_reason:
        admission.rejection_reason || "",

      photo: null,
      birth_certificate: null,
      previous_school_certificate: null,
      transfer_certificate: null,
      id_proof: null,
      other_document: null,
    });

    setPhotoPreview(
      admission.photo || ""
    );

    setShowFormModal(true);
  };


  /* =======================================================
     CLOSE FORM MODAL
  ======================================================= */

  const closeFormModal = () => {
    setShowFormModal(false);
    setEditingAdmission(null);

    if (photoPreview) {
      URL.revokeObjectURL(photoPreview);
    }

    setPhotoPreview("");
    setForm(INITIAL_FORM);
  };


  /* =======================================================
     SUBMIT FORM
  ======================================================= */

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const formData = new FormData();

      Object.entries(form).forEach(
        ([key, value]) => {
          if (
            value !== null &&
            value !== undefined &&
            value !== ""
          ) {
            formData.append(key, value);
          }
        }
      );

      if (editingAdmission) {
        await updateAdmission(
          editingAdmission.id,
          formData
        );

        setToast({
          type: "success",
          message:
            "Admission updated successfully.",
        });
      } else {
        await createAdmission(formData);

        setToast({
          type: "success",
          message:
            "Admission created successfully.",
        });
      }

      closeFormModal();

      await loadAdmissions();
    } catch (err) {
      console.error(
        "Admission save error:",
        err
      );

      const data = err?.response?.data;

      let message =
        data?.detail ||
        data?.message ||
        err?.message ||
        "Failed to save admission.";

      /*
       * Django validation errors
       */
      if (
        typeof data === "object" &&
        !data?.detail &&
        !data?.message
      ) {
        const firstError = Object.values(data)
          .flat()
          .find(Boolean);

        if (firstError) {
          message = String(firstError);
        }
      }

      setToast({
        type: "danger",
        message,
      });
    } finally {
      setSaving(false);
    }
  };


  /* =======================================================
     VIEW
  ======================================================= */

  const openViewModal = (admission) => {
    setSelectedAdmission(admission);
    setShowViewModal(true);
  };

  const closeViewModal = () => {
    setShowViewModal(false);
    setSelectedAdmission(null);
  };


  /* =======================================================
     DELETE
  ======================================================= */

  const openDeleteModal = (admission) => {
    if (admission.status === "approved") {
      setToast({
        type: "warning",
        message:
          "Approved admission cannot be deleted.",
      });

      return;
    }

    setDeleteTarget(admission);
    setShowDeleteModal(true);
  };

  const closeDeleteModal = () => {
    setShowDeleteModal(false);
    setDeleteTarget(null);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

    try {
      setSaving(true);

      await deleteAdmission(
        deleteTarget.id
      );

      setToast({
        type: "success",
        message:
          "Admission deleted successfully.",
      });

      closeDeleteModal();

      await loadAdmissions();
    } catch (err) {
      console.error(
        "Delete admission error:",
        err
      );

      setToast({
        type: "danger",
        message:
          err?.response?.data?.detail ||
          err?.response?.data?.message ||
          err?.message ||
          "Failed to delete admission.",
      });
    } finally {
      setSaving(false);
    }
  };


  /* =======================================================
     APPROVE
  ======================================================= */

  const openApproveModal = (admission) => {
    if (admission.status === "approved") {
      setToast({
        type: "info",
        message:
          "This admission is already approved.",
      });

      return;
    }

    if (
      admission.status === "rejected" ||
      admission.status === "cancelled"
    ) {
      setToast({
        type: "warning",
        message:
          "Rejected or cancelled admission cannot be approved.",
      });

      return;
    }

    setApproveTarget(admission);
    setShowApproveModal(true);
  };

  const closeApproveModal = () => {
    setShowApproveModal(false);
    setApproveTarget(null);
  };

  const handleApprove = async () => {
    if (!approveTarget) return;

    try {
      setSaving(true);

      await approveAdmission(
        approveTarget.id
      );

      setToast({
        type: "success",
        message:
          "Admission approved and student created successfully.",
      });

      closeApproveModal();

      await loadAdmissions();
    } catch (err) {
      console.error(
        "Approve admission error:",
        err
      );

      setToast({
        type: "danger",
        message:
          err?.response?.data?.detail ||
          err?.response?.data?.message ||
          err?.message ||
          "Failed to approve admission.",
      });
    } finally {
      setSaving(false);
    }
  };


  /* =======================================================
     STATUS CHANGE
  ======================================================= */

  const handleStatusChange = async (
    admission,
    newStatus
  ) => {
    if (!admission) return;

    if (
      admission.status === "approved" &&
      newStatus !== "approved"
    ) {
      setToast({
        type: "warning",
        message:
          "Approved admission status cannot be changed.",
      });

      return;
    }

    if (newStatus === "approved") {
      openApproveModal(admission);
      return;
    }

    try {
      setSaving(true);

      await updateAdmissionStatus(
        admission.id,
        {
          status: newStatus,
          rejection_reason:
            newStatus === "rejected"
              ? admission.rejection_reason || ""
              : "",
        }
      );

      setToast({
        type: "success",
        message:
          "Admission status updated successfully.",
      });

      await loadAdmissions();
    } catch (err) {
      console.error(
        "Status update error:",
        err
      );

      setToast({
        type: "danger",
        message:
          err?.response?.data?.detail ||
          err?.response?.data?.message ||
          err?.message ||
          "Failed to update status.",
      });
    } finally {
      setSaving(false);
    }
  };


  /* =======================================================
     MODAL STYLES
  ======================================================= */

  const modalDialogStyle = {
    height: "calc(100vh - 2rem)",
    maxWidth: "1140px",
    margin: "1rem auto",
  };

  const viewModalDialogStyle = {
    height: "calc(100vh - 2rem)",
    maxWidth: "950px",
    margin: "1rem auto",
  };

  const modalContentStyle = {
    height: "100%",
    maxHeight: "calc(100vh - 2rem)",
  };

  const modalBodyStyle = {
    overflowY: "auto",
    overflowX: "hidden",
    WebkitOverflowScrolling: "touch",
    minHeight: 0,
  };


  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="container-fluid py-4">

      {/* =================================================
          HEADER
      ================================================= */}

      <div className="row mb-4">
        <div className="col-12">

          <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">

            <div>
              <h4 className="font-weight-bolder mb-1">
                Admissions
              </h4>

              <p className="text-sm text-secondary mb-0">
                Manage student admission applications
              </p>
            </div>

            <button
              type="button"
              className="btn bg-gradient-primary mb-0"
              onClick={openAddModal}
            >
              <i className="bi bi-person-plus-fill me-2" />
              New Admission
            </button>

          </div>

        </div>
      </div>


      {/* =================================================
          ERROR
      ================================================= */}

      {error && (
        <div
          className="alert alert-danger text-white"
          role="alert"
        >
          <i className="bi bi-exclamation-triangle me-2" />
          {error}

          <button
            type="button"
            className="btn btn-sm btn-light ms-3"
            onClick={loadAdmissions}
          >
            Retry
          </button>
        </div>
      )}


      {/* =================================================
          STAT CARDS
      ================================================= */}

      <div className="row">

        <div className="col-xl-3 col-sm-6 mb-4">
          <div className="card">
            <div className="card-body p-3">

              <div className="row">

                <div className="col-8">
                  <div className="numbers">

                    <p className="text-sm mb-0 text-capitalize font-weight-bold">
                      Total Applications
                    </p>

                    <h5 className="font-weight-bolder mb-0">
                      {stats.total}
                    </h5>

                  </div>
                </div>

                <div className="col-4 text-end">
                  <div className="icon icon-shape bg-gradient-primary shadow text-center border-radius-md">
                    <i className="bi bi-file-earmark-person text-lg opacity-10" />
                  </div>
                </div>

              </div>

            </div>
          </div>
        </div>


        <div className="col-xl-3 col-sm-6 mb-4">
          <div className="card">
            <div className="card-body p-3">

              <div className="row">

                <div className="col-8">
                  <div className="numbers">

                    <p className="text-sm mb-0 text-capitalize font-weight-bold">
                      Pending
                    </p>

                    <h5 className="font-weight-bolder mb-0">
                      {stats.pending}
                    </h5>

                  </div>
                </div>

                <div className="col-4 text-end">
                  <div className="icon icon-shape bg-gradient-warning shadow text-center border-radius-md">
                    <i className="bi bi-hourglass-split text-lg opacity-10" />
                  </div>
                </div>

              </div>

            </div>
          </div>
        </div>


        <div className="col-xl-3 col-sm-6 mb-4">
          <div className="card">
            <div className="card-body p-3">

              <div className="row">

                <div className="col-8">
                  <div className="numbers">

                    <p className="text-sm mb-0 text-capitalize font-weight-bold">
                      Under Review
                    </p>

                    <h5 className="font-weight-bolder mb-0">
                      {stats.under_review}
                    </h5>

                  </div>
                </div>

                <div className="col-4 text-end">
                  <div className="icon icon-shape bg-gradient-info shadow text-center border-radius-md">
                    <i className="bi bi-search text-lg opacity-10" />
                  </div>
                </div>

              </div>

            </div>
          </div>
        </div>


        <div className="col-xl-3 col-sm-6 mb-4">
          <div className="card">
            <div className="card-body p-3">

              <div className="row">

                <div className="col-8">
                  <div className="numbers">

                    <p className="text-sm mb-0 text-capitalize font-weight-bold">
                      Approved
                    </p>

                    <h5 className="font-weight-bolder mb-0">
                      {stats.approved}
                    </h5>

                  </div>
                </div>

                <div className="col-4 text-end">
                  <div className="icon icon-shape bg-gradient-success shadow text-center border-radius-md">
                    <i className="bi bi-check-circle text-lg opacity-10" />
                  </div>
                </div>

              </div>

            </div>
          </div>
        </div>

      </div>


      {/* =================================================
          MAIN CARD
      ================================================= */}

      <div className="row">
        <div className="col-12">

          <div className="card mb-4">

            {/* CARD HEADER */}

            <div className="card-header pb-0">

              <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">

                <div>
                  <h6 className="mb-1">
                    Admission Applications
                  </h6>

                  <p className="text-sm text-secondary mb-0">
                    {filteredAdmissions.length} application
                    {filteredAdmissions.length !== 1
                      ? "s"
                      : ""} found
                  </p>
                </div>

                <button
                  type="button"
                  className="btn btn-sm btn-outline-primary mb-0"
                  onClick={loadAdmissions}
                  disabled={loading}
                >
                  <i className="bi bi-arrow-clockwise me-1" />
                  Refresh
                </button>

              </div>


              {/* FILTERS */}

              <div className="row mt-4">

                <div className="col-lg-5 col-md-6 mb-3">
                  <div className="input-group">

                    <span className="input-group-text">
                      <i className="bi bi-search" />
                    </span>

                    <input
                      type="text"
                      className="form-control"
                      placeholder="Search application, student, guardian..."
                      value={search}
                      onChange={(e) =>
                        setSearch(e.target.value)
                      }
                    />

                  </div>
                </div>


                <div className="col-lg-3 col-md-3 mb-3">
                  <select
                    className="form-select"
                    value={statusFilter}
                    onChange={(e) =>
                      setStatusFilter(e.target.value)
                    }
                  >
                    <option value="">
                      All Status
                    </option>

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


                <div className="col-lg-3 col-md-3 mb-3">
                  <select
                    className="form-select"
                    value={classFilter}
                    onChange={(e) =>
                      setClassFilter(e.target.value)
                    }
                  >
                    <option value="">
                      All Classes
                    </option>

                    {CLASS_OPTIONS.map(
                      (className) => (
                        <option
                          key={className}
                          value={className}
                        >
                          {className}
                        </option>
                      )
                    )}
                  </select>
                </div>


                <div className="col-lg-1 col-md-12 mb-3">
                  <button
                    type="button"
                    className="btn btn-outline-secondary w-100"
                    onClick={() => {
                      setSearch("");
                      setStatusFilter("");
                      setClassFilter("");
                    }}
                    title="Clear filters"
                  >
                    <i className="bi bi-x-lg" />
                  </button>
                </div>

              </div>

            </div>


            {/* TABLE */}

            <div className="card-body px-0 pt-0 pb-2">

              {loading ? (
                <div className="text-center py-5">

                  <div
                    className="spinner-border text-primary"
                    role="status"
                  />

                  <p className="text-sm text-secondary mt-3 mb-0">
                    Loading admissions...
                  </p>

                </div>
              ) : paginatedAdmissions.length === 0 ? (
                <div className="text-center py-5">

                  <i className="bi bi-inbox display-4 text-secondary" />

                  <h6 className="mt-3">
                    No admissions found
                  </h6>

                  <p className="text-sm text-secondary mb-3">
                    No admission applications match your
                    current filters.
                  </p>

                  <button
                    type="button"
                    className="btn btn-sm bg-gradient-primary"
                    onClick={openAddModal}
                  >
                    <i className="bi bi-plus-lg me-1" />
                    Add Admission
                  </button>

                </div>
              ) : (
                <>
                  <div className="table-responsive p-0">

                    <table className="table align-items-center mb-0">

                      <thead>
                        <tr>

                          <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7 ps-4">
                            Application
                          </th>

                          <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                            Student
                          </th>

                          <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                            Class
                          </th>

                          <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                            Guardian
                          </th>

                          <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                            Date
                          </th>

                          <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                            Status
                          </th>

                          <th className="text-secondary opacity-7">
                            Action
                          </th>

                        </tr>
                      </thead>


                      <tbody>

                        {paginatedAdmissions.map(
                          (admission) => {
                            const status =
                              getStatusMeta(
                                admission.status
                              );

                            return (
                              <tr key={admission.id}>

                                {/* APPLICATION */}

                                <td className="ps-4">

                                  <div className="d-flex flex-column">

                                    <h6 className="mb-0 text-sm">
                                      {admission.application_number ||
                                        `#${admission.id}`}
                                    </h6>

                                    <span className="text-xs text-secondary">
                                      {admission.application_type_display ||
                                        admission.application_type ||
                                        "New Admission"}
                                    </span>

                                  </div>

                                </td>


                                {/* STUDENT */}

                                <td>

                                  <div className="d-flex align-items-center">

                                    {admission.photo ? (
                                      <img
                                        src={
                                          admission.photo
                                        }
                                        className="avatar avatar-sm me-3"
                                        alt={
                                          admission.full_name
                                        }
                                      />
                                    ) : (
                                      <div className="avatar avatar-sm me-3 bg-gradient-primary">
                                        <span className="text-white text-xs font-weight-bold">
                                          {(
                                            admission.full_name ||
                                            admission.first_name ||
                                            "S"
                                          )
                                            .charAt(0)
                                            .toUpperCase()}
                                        </span>
                                      </div>
                                    )}

                                    <div>
                                      <h6 className="mb-0 text-sm">
                                        {admission.full_name ||
                                          `${admission.first_name || ""} ${
                                            admission.last_name || ""
                                          }`.trim() ||
                                          "-"}
                                      </h6>

                                      <p className="text-xs text-secondary mb-0">
                                        {admission.gender
                                          ? admission.gender
                                              .charAt(0)
                                              .toUpperCase() +
                                            admission.gender.slice(
                                              1
                                            )
                                          : "-"}
                                      </p>
                                    </div>

                                  </div>

                                </td>


                                {/* CLASS */}

                                <td>

                                  <span className="text-sm font-weight-bold">
                                    {admission.applying_class ||
                                      "-"}
                                  </span>

                                  {admission.applying_section && (
                                    <span className="text-xs text-secondary d-block">
                                      Section{" "}
                                      {
                                        admission.applying_section
                                      }
                                    </span>
                                  )}

                                </td>


                                {/* GUARDIAN */}

                                <td>

                                  <h6 className="mb-0 text-sm">
                                    {admission.guardian_name ||
                                      "-"}
                                  </h6>

                                  <p className="text-xs text-secondary mb-0">
                                    {admission.guardian_phone ||
                                      "-"}
                                  </p>

                                </td>


                                {/* DATE */}

                                <td>
                                  <span className="text-sm">
                                    {formatDate(
                                      admission.application_date
                                    )}
                                  </span>
                                </td>


                                {/* STATUS */}

                                <td>

                                  <span
                                    className={`badge badge-sm ${status.badge}`}
                                  >
                                    {status.label}
                                  </span>

                                </td>


                                {/* ACTION */}

                                <td className="align-middle">

                                  <div className="d-flex gap-1">

                                    {/* VIEW */}

                                    <button
                                      type="button"
                                      className="btn btn-link text-info p-2 mb-0"
                                      title="View"
                                      onClick={() =>
                                        openViewModal(
                                          admission
                                        )
                                      }
                                    >
                                      <i className="bi bi-eye-fill" />
                                    </button>


                                    {/* EDIT */}

                                    {admission.status !==
                                      "approved" && (
                                      <button
                                        type="button"
                                        className="btn btn-link text-primary p-2 mb-0"
                                        title="Edit"
                                        onClick={() =>
                                          openEditModal(
                                            admission
                                          )
                                        }
                                      >
                                        <i className="bi bi-pencil-fill" />
                                      </button>
                                    )}


                                    {/* APPROVE */}

                                    {admission.status !==
                                      "approved" &&
                                      admission.status !==
                                        "rejected" &&
                                      admission.status !==
                                        "cancelled" && (
                                        <button
                                          type="button"
                                          className="btn btn-link text-success p-2 mb-0"
                                          title="Approve"
                                          onClick={() =>
                                            openApproveModal(
                                              admission
                                            )
                                          }
                                        >
                                          <i className="bi bi-check-circle-fill" />
                                        </button>
                                      )}


                                    {/* DELETE */}

                                    {admission.status !==
                                      "approved" && (
                                      <button
                                        type="button"
                                        className="btn btn-link text-danger p-2 mb-0"
                                        title="Delete"
                                        onClick={() =>
                                          openDeleteModal(
                                            admission
                                          )
                                        }
                                      >
                                        <i className="bi bi-trash-fill" />
                                      </button>
                                    )}

                                  </div>

                                </td>

                              </tr>
                            );
                          }
                        )}

                      </tbody>

                    </table>

                  </div>


                  {/* PAGINATION */}

                  <div className="d-flex justify-content-between align-items-center px-4 pt-4 flex-wrap gap-3">

                    <p className="text-sm text-secondary mb-0">
                      Showing{" "}
                      <strong>
                        {filteredAdmissions.length === 0
                          ? 0
                          : startIndex + 1}
                      </strong>{" "}
                      to{" "}
                      <strong>
                        {Math.min(
                          startIndex +
                            paginatedAdmissions.length,
                          filteredAdmissions.length
                        )}
                      </strong>{" "}
                      of{" "}
                      <strong>
                        {filteredAdmissions.length}
                      </strong>
                    </p>


                    <nav>
                      <ul className="pagination mb-0">

                        <li
                          className={`page-item ${
                            safeCurrentPage === 1
                              ? "disabled"
                              : ""
                          }`}
                        >
                          <button
                            type="button"
                            className="page-link"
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
                        </li>


                        {Array.from(
                          {
                            length: totalPages,
                          },
                          (_, index) =>
                            index + 1
                        )
                          .slice(
                            Math.max(
                              0,
                              safeCurrentPage - 3
                            ),
                            Math.min(
                              totalPages,
                              safeCurrentPage + 2
                            )
                          )
                          .map((page) => (
                            <li
                              key={page}
                              className={`page-item ${
                                page ===
                                safeCurrentPage
                                  ? "active"
                                  : ""
                              }`}
                            >
                              <button
                                type="button"
                                className="page-link"
                                onClick={() =>
                                  setCurrentPage(
                                    page
                                  )
                                }
                              >
                                {page}
                              </button>
                            </li>
                          ))}


                        <li
                          className={`page-item ${
                            safeCurrentPage ===
                            totalPages
                              ? "disabled"
                              : ""
                          }`}
                        >
                          <button
                            type="button"
                            className="page-link"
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
                        </li>

                      </ul>
                    </nav>

                  </div>

                </>
              )}

            </div>

          </div>

        </div>
      </div>


      {/* =================================================
          ADD / EDIT MODAL
      ================================================= */}

      {showFormModal && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          role="dialog"
          aria-modal="true"
          style={{
            backgroundColor:
              "rgba(0, 0, 0, 0.55)",
            zIndex: 1055,
          }}
        >

          <div
            className="modal-dialog modal-xl"
            style={modalDialogStyle}
          >

            <div
              className="modal-content"
              style={modalContentStyle}
            >

              {/* HEADER */}

              <div className="modal-header">

                <div>
                  <h5 className="modal-title font-weight-bolder mb-1">
                    {editingAdmission
                      ? "Edit Admission"
                      : "New Admission"}
                  </h5>

                  <p className="text-sm text-secondary mb-0">
                    {editingAdmission
                      ? `Update ${editingAdmission.application_number || "admission"}`
                      : "Create a new student admission application"}
                  </p>
                </div>

                <button
                  type="button"
                  className="btn-close text-dark"
                  onClick={closeFormModal}
                  aria-label="Close"
                />

              </div>


              {/* BODY */}

              <div
                className="modal-body"
                style={modalBodyStyle}
              >

                <form
                  id="admissionForm"
                  onSubmit={handleSubmit}
                >

                  {/* APPLICATION INFORMATION */}

                  <div className="card shadow-none border mb-4">

                    <div className="card-header bg-transparent pb-2">

                      <h6 className="mb-0">
                        <i className="bi bi-file-earmark-text text-primary me-2" />
                        Application Information
                      </h6>

                    </div>

                    <div className="card-body pt-2">

                      <div className="row">

                        <div className="col-md-4 mb-3">
                          <label className="form-label text-sm">
                            Application Date
                          </label>

                          <input
                            type="date"
                            name="application_date"
                            className="form-control"
                            value={
                              form.application_date
                            }
                            onChange={
                              handleInputChange
                            }
                            required
                          />
                        </div>


                        <div className="col-md-4 mb-3">
                          <label className="form-label text-sm">
                            Application Type
                          </label>

                          <select
                            name="application_type"
                            className="form-select"
                            value={
                              form.application_type
                            }
                            onChange={
                              handleInputChange
                            }
                          >
                            <option value="new">
                              New Admission
                            </option>

                            <option value="transfer">
                              Transfer
                            </option>
                          </select>
                        </div>


                        {editingAdmission && (
                          <div className="col-md-4 mb-3">

                            <label className="form-label text-sm">
                              Application Number
                            </label>

                            <input
                              type="text"
                              className="form-control"
                              value={
                                editingAdmission.application_number ||
                                ""
                              }
                              disabled
                            />

                          </div>
                        )}

                      </div>

                    </div>

                  </div>


                  {/* STUDENT INFORMATION */}

                  <div className="card shadow-none border mb-4">

                    <div className="card-header bg-transparent pb-2">

                      <h6 className="mb-0">
                        <i className="bi bi-person-vcard text-primary me-2" />
                        Student Information
                      </h6>

                    </div>

                    <div className="card-body pt-2">

                      <div className="row">

                        <div className="col-md-4 mb-3">

                          <label className="form-label text-sm">
                            First Name *
                          </label>

                          <input
                            type="text"
                            name="first_name"
                            className="form-control"
                            placeholder="Enter first name"
                            value={
                              form.first_name
                            }
                            onChange={
                              handleInputChange
                            }
                            required
                          />

                        </div>


                        <div className="col-md-4 mb-3">

                          <label className="form-label text-sm">
                            Last Name
                          </label>

                          <input
                            type="text"
                            name="last_name"
                            className="form-control"
                            placeholder="Enter last name"
                            value={
                              form.last_name
                            }
                            onChange={
                              handleInputChange
                            }
                          />

                        </div>


                        <div className="col-md-4 mb-3">

                          <label className="form-label text-sm">
                            Gender *
                          </label>

                          <select
                            name="gender"
                            className="form-select"
                            value={form.gender}
                            onChange={
                              handleInputChange
                            }
                            required
                          >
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

                          <label className="form-label text-sm">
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
                              handleInputChange
                            }
                          />

                        </div>


                        <div className="col-md-4 mb-3">

                          <label className="form-label text-sm">
                            Applying Class *
                          </label>

                          <select
                            name="applying_class"
                            className="form-select"
                            value={
                              form.applying_class
                            }
                            onChange={
                              handleInputChange
                            }
                            required
                          >
                            <option value="">
                              Select Class
                            </option>

                            {CLASS_OPTIONS.map(
                              (className) => (
                                <option
                                  key={className}
                                  value={className}
                                >
                                  {className}
                                </option>
                              )
                            )}

                          </select>

                        </div>


                        <div className="col-md-4 mb-3">

                          <label className="form-label text-sm">
                            Applying Section
                          </label>

                          <input
                            type="text"
                            name="applying_section"
                            className="form-control"
                            placeholder="e.g. A"
                            value={
                              form.applying_section
                            }
                            onChange={
                              handleInputChange
                            }
                          />

                        </div>


                        <div className="col-md-6 mb-3">

                          <label className="form-label text-sm">
                            Student Photo
                          </label>

                          <input
                            type="file"
                            name="photo"
                            className="form-control"
                            accept="image/*"
                            onChange={
                              handleFileChange
                            }
                          />

                        </div>


                        {photoPreview && (
                          <div className="col-md-6 mb-3">

                            <label className="form-label text-sm d-block">
                              Photo Preview
                            </label>

                            <img
                              src={photoPreview}
                              alt="Preview"
                              style={{
                                width: "70px",
                                height: "70px",
                                objectFit: "cover",
                                borderRadius:
                                  "12px",
                              }}
                            />

                          </div>
                        )}

                      </div>

                    </div>

                  </div>


                  {/* PREVIOUS SCHOOL */}

                  <div className="card shadow-none border mb-4">

                    <div className="card-header bg-transparent pb-2">

                      <h6 className="mb-0">
                        <i className="bi bi-building text-primary me-2" />
                        Previous School Information
                      </h6>

                    </div>

                    <div className="card-body pt-2">

                      <div className="row">

                        <div className="col-md-8 mb-3">

                          <label className="form-label text-sm">
                            Previous School
                          </label>

                          <input
                            type="text"
                            name="previous_school"
                            className="form-control"
                            placeholder="Enter previous school name"
                            value={
                              form.previous_school
                            }
                            onChange={
                              handleInputChange
                            }
                          />

                        </div>


                        <div className="col-md-4 mb-3">

                          <label className="form-label text-sm">
                            Previous Class
                          </label>

                          <input
                            type="text"
                            name="previous_class"
                            className="form-control"
                            placeholder="Enter previous class"
                            value={
                              form.previous_class
                            }
                            onChange={
                              handleInputChange
                            }
                          />

                        </div>

                      </div>

                    </div>

                  </div>


                  {/* GUARDIAN */}

                  <div className="card shadow-none border mb-4">

                    <div className="card-header bg-transparent pb-2">

                      <h6 className="mb-0">
                        <i className="bi bi-people text-primary me-2" />
                        Guardian Information
                      </h6>

                    </div>

                    <div className="card-body pt-2">

                      <div className="row">

                        <div className="col-md-4 mb-3">

                          <label className="form-label text-sm">
                            Guardian Name *
                          </label>

                          <input
                            type="text"
                            name="guardian_name"
                            className="form-control"
                            placeholder="Enter guardian name"
                            value={
                              form.guardian_name
                            }
                            onChange={
                              handleInputChange
                            }
                            required
                          />

                        </div>


                        <div className="col-md-4 mb-3">

                          <label className="form-label text-sm">
                            Relation
                          </label>

                          <select
                            name="guardian_relation"
                            className="form-select"
                            value={
                              form.guardian_relation
                            }
                            onChange={
                              handleInputChange
                            }
                          >
                            <option value="">
                              Select Relation
                            </option>

                            <option value="Father">
                              Father
                            </option>

                            <option value="Mother">
                              Mother
                            </option>

                            <option value="Guardian">
                              Guardian
                            </option>

                            <option value="Grandfather">
                              Grandfather
                            </option>

                            <option value="Grandmother">
                              Grandmother
                            </option>

                            <option value="Other">
                              Other
                            </option>
                          </select>

                        </div>


                        <div className="col-md-4 mb-3">

                          <label className="form-label text-sm">
                            Guardian Phone *
                          </label>

                          <input
                            type="tel"
                            name="guardian_phone"
                            className="form-control"
                            placeholder="Enter phone number"
                            value={
                              form.guardian_phone
                            }
                            onChange={
                              handleInputChange
                            }
                            required
                          />

                        </div>


                        <div className="col-md-6 mb-3">

                          <label className="form-label text-sm">
                            Guardian Email
                          </label>

                          <input
                            type="email"
                            name="guardian_email"
                            className="form-control"
                            placeholder="Enter email address"
                            value={
                              form.guardian_email
                            }
                            onChange={
                              handleInputChange
                            }
                          />

                        </div>


                        <div className="col-md-6 mb-3">

                          <label className="form-label text-sm">
                            Alternate Phone
                          </label>

                          <input
                            type="tel"
                            name="alternate_phone"
                            className="form-control"
                            placeholder="Enter alternate phone"
                            value={
                              form.alternate_phone
                            }
                            onChange={
                              handleInputChange
                            }
                          />

                        </div>

                      </div>

                    </div>

                  </div>


                  {/* ADDRESS */}

                  <div className="card shadow-none border mb-4">

                    <div className="card-header bg-transparent pb-2">

                      <h6 className="mb-0">
                        <i className="bi bi-geo-alt text-primary me-2" />
                        Address Information
                      </h6>

                    </div>

                    <div className="card-body pt-2">

                      <div className="row">

                        <div className="col-12 mb-3">

                          <label className="form-label text-sm">
                            Address
                          </label>

                          <textarea
                            name="address"
                            className="form-control"
                            rows="3"
                            placeholder="Enter complete address"
                            value={form.address}
                            onChange={
                              handleInputChange
                            }
                          />

                        </div>


                        <div className="col-md-4 mb-3">

                          <label className="form-label text-sm">
                            City
                          </label>

                          <input
                            type="text"
                            name="city"
                            className="form-control"
                            value={form.city}
                            onChange={
                              handleInputChange
                            }
                          />

                        </div>


                        <div className="col-md-4 mb-3">

                          <label className="form-label text-sm">
                            State
                          </label>

                          <input
                            type="text"
                            name="state"
                            className="form-control"
                            value={form.state}
                            onChange={
                              handleInputChange
                            }
                          />

                        </div>


                        <div className="col-md-4 mb-3">

                          <label className="form-label text-sm">
                            Pincode
                          </label>

                          <input
                            type="text"
                            name="pincode"
                            className="form-control"
                            maxLength="10"
                            value={form.pincode}
                            onChange={
                              handleInputChange
                            }
                          />

                        </div>

                      </div>

                    </div>

                  </div>


                  {/* DOCUMENTS */}

                  <div className="card shadow-none border mb-4">

                    <div className="card-header bg-transparent pb-2">

                      <h6 className="mb-0">
                        <i className="bi bi-folder2-open text-primary me-2" />
                        Documents
                      </h6>

                    </div>

                    <div className="card-body pt-2">

                      <div className="row">

                        <div className="col-md-6 mb-3">

                          <label className="form-label text-sm">
                            Birth Certificate
                          </label>

                          <input
                            type="file"
                            name="birth_certificate"
                            className="form-control"
                            onChange={
                              handleFileChange
                            }
                          />

                        </div>


                        <div className="col-md-6 mb-3">

                          <label className="form-label text-sm">
                            Previous School Certificate
                          </label>

                          <input
                            type="file"
                            name="previous_school_certificate"
                            className="form-control"
                            onChange={
                              handleFileChange
                            }
                          />

                        </div>


                        <div className="col-md-6 mb-3">

                          <label className="form-label text-sm">
                            Transfer Certificate
                          </label>

                          <input
                            type="file"
                            name="transfer_certificate"
                            className="form-control"
                            onChange={
                              handleFileChange
                            }
                          />

                        </div>


                        <div className="col-md-6 mb-3">

                          <label className="form-label text-sm">
                            ID Proof
                          </label>

                          <input
                            type="file"
                            name="id_proof"
                            className="form-control"
                            onChange={
                              handleFileChange
                            }
                          />

                        </div>


                        <div className="col-md-6 mb-3">

                          <label className="form-label text-sm">
                            Other Document
                          </label>

                          <input
                            type="file"
                            name="other_document"
                            className="form-control"
                            onChange={
                              handleFileChange
                            }
                          />

                        </div>

                      </div>

                    </div>

                  </div>


                  {/* ADDITIONAL INFORMATION */}

                  <div className="card shadow-none border mb-2">

                    <div className="card-header bg-transparent pb-2">

                      <h6 className="mb-0">
                        <i className="bi bi-chat-left-text text-primary me-2" />
                        Additional Information
                      </h6>

                    </div>

                    <div className="card-body pt-2">

                      <div className="mb-3">

                        <label className="form-label text-sm">
                          Remarks
                        </label>

                        <textarea
                          name="remarks"
                          className="form-control"
                          rows="3"
                          placeholder="Enter any additional remarks..."
                          value={form.remarks}
                          onChange={
                            handleInputChange
                          }
                        />

                      </div>


                      {editingAdmission?.status ===
                        "rejected" && (
                        <div className="mb-0">

                          <label className="form-label text-sm">
                            Rejection Reason
                          </label>

                          <textarea
                            name="rejection_reason"
                            className="form-control"
                            rows="3"
                            placeholder="Enter rejection reason..."
                            value={
                              form.rejection_reason
                            }
                            onChange={
                              handleInputChange
                            }
                          />

                        </div>
                      )}

                    </div>

                  </div>

                </form>

              </div>


              {/* FOOTER */}

              <div className="modal-footer">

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
                  form="admissionForm"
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
                      {editingAdmission
                        ? "Update Admission"
                        : "Save Admission"}
                    </>
                  )}

                </button>

              </div>

            </div>

          </div>

        </div>
      )}


      {/* =================================================
          VIEW MODAL
      ================================================= */}

      {showViewModal &&
        selectedAdmission && (
          <div
            className="modal fade show d-block"
            tabIndex="-1"
            role="dialog"
            aria-modal="true"
            style={{
              backgroundColor:
                "rgba(0, 0, 0, 0.55)",
              zIndex: 1060,
            }}
          >

            <div
              className="modal-dialog modal-lg"
              style={viewModalDialogStyle}
            >

              <div
                className="modal-content"
                style={modalContentStyle}
              >

                {/* HEADER */}

                <div className="modal-header">

                  <div>

                    <h5 className="modal-title font-weight-bolder mb-1">
                      Admission Details
                    </h5>

                    <p className="text-sm text-secondary mb-0">
                      {
                        selectedAdmission.application_number
                      }
                    </p>

                  </div>

                  <button
                    type="button"
                    className="btn-close text-dark"
                    onClick={closeViewModal}
                  />

                </div>


                {/* BODY */}

                <div
                  className="modal-body"
                  style={modalBodyStyle}
                >

                  {/* PROFILE */}

                  <div className="card bg-gradient-primary mb-4">

                    <div className="card-body p-4">

                      <div className="d-flex align-items-center">

                        {selectedAdmission.photo ? (
                          <img
                            src={
                              selectedAdmission.photo
                            }
                            alt={
                              selectedAdmission.full_name
                            }
                            style={{
                              width: "80px",
                              height: "80px",
                              objectFit: "cover",
                              borderRadius:
                                "16px",
                              border:
                                "3px solid rgba(255,255,255,.5)",
                            }}
                            className="me-3"
                          />
                        ) : (
                          <div
                            className="d-flex align-items-center justify-content-center me-3"
                            style={{
                              width: "80px",
                              height: "80px",
                              borderRadius:
                                "16px",
                              background:
                                "rgba(255,255,255,.2)",
                            }}
                          >
                            <i className="bi bi-person-fill text-white fs-2" />
                          </div>
                        )}

                        <div>

                          <h5 className="text-white mb-1">
                            {selectedAdmission.full_name ||
                              `${selectedAdmission.first_name || ""} ${
                                selectedAdmission.last_name || ""
                              }`.trim()}
                          </h5>

                          <p className="text-white opacity-8 text-sm mb-1">
                            {
                              selectedAdmission.application_number
                            }
                          </p>

                          <span className="badge bg-white text-dark">
                            {
                              getStatusMeta(
                                selectedAdmission.status
                              ).label
                            }
                          </span>

                        </div>

                      </div>

                    </div>

                  </div>


                  {/* DETAILS */}

                  <div className="row">

                    {/* APPLICATION */}

                    <div className="col-12 mb-4">

                      <h6 className="font-weight-bolder mb-3">
                        Application Information
                      </h6>

                      <div className="row">

                        <DetailItem
                          label="Application Number"
                          value={
                            selectedAdmission.application_number
                          }
                        />

                        <DetailItem
                          label="Application Date"
                          value={formatDate(
                            selectedAdmission.application_date
                          )}
                        />

                        <DetailItem
                          label="Application Type"
                          value={
                            selectedAdmission.application_type_display ||
                            selectedAdmission.application_type
                          }
                        />

                        <DetailItem
                          label="Status"
                          value={
                            getStatusMeta(
                              selectedAdmission.status
                            ).label
                          }
                        />

                      </div>

                    </div>


                    {/* STUDENT */}

                    <div className="col-12 mb-4">

                      <h6 className="font-weight-bolder mb-3">
                        Student Information
                      </h6>

                      <div className="row">

                        <DetailItem
                          label="Full Name"
                          value={
                            selectedAdmission.full_name
                          }
                        />

                        <DetailItem
                          label="Gender"
                          value={
                            selectedAdmission.gender
                          }
                        />

                        <DetailItem
                          label="Date of Birth"
                          value={formatDate(
                            selectedAdmission.date_of_birth
                          )}
                        />

                        <DetailItem
                          label="Applying Class"
                          value={
                            selectedAdmission.applying_class
                          }
                        />

                        <DetailItem
                          label="Section"
                          value={
                            selectedAdmission.applying_section
                          }
                        />

                        <DetailItem
                          label="Student"
                          value={
                            selectedAdmission.student_name ||
                            "Not created yet"
                          }
                        />

                      </div>

                    </div>


                    {/* PREVIOUS SCHOOL */}

                    <div className="col-12 mb-4">

                      <h6 className="font-weight-bolder mb-3">
                        Previous School
                      </h6>

                      <div className="row">

                        <DetailItem
                          label="Previous School"
                          value={
                            selectedAdmission.previous_school
                          }
                          col="col-md-6"
                        />

                        <DetailItem
                          label="Previous Class"
                          value={
                            selectedAdmission.previous_class
                          }
                          col="col-md-6"
                        />

                      </div>

                    </div>


                    {/* GUARDIAN */}

                    <div className="col-12 mb-4">

                      <h6 className="font-weight-bolder mb-3">
                        Guardian Information
                      </h6>

                      <div className="row">

                        <DetailItem
                          label="Guardian Name"
                          value={
                            selectedAdmission.guardian_name
                          }
                        />

                        <DetailItem
                          label="Relation"
                          value={
                            selectedAdmission.guardian_relation
                          }
                        />

                        <DetailItem
                          label="Phone"
                          value={
                            selectedAdmission.guardian_phone
                          }
                        />

                        <DetailItem
                          label="Email"
                          value={
                            selectedAdmission.guardian_email
                          }
                        />

                        <DetailItem
                          label="Alternate Phone"
                          value={
                            selectedAdmission.alternate_phone
                          }
                        />

                      </div>

                    </div>


                    {/* ADDRESS */}

                    <div className="col-12 mb-4">

                      <h6 className="font-weight-bolder mb-3">
                        Address
                      </h6>

                      <p className="text-sm mb-1">
                        {selectedAdmission.address ||
                          "-"}
                      </p>

                      <p className="text-sm text-secondary mb-0">

                        {[
                          selectedAdmission.city,
                          selectedAdmission.state,
                          selectedAdmission.pincode,
                        ]
                          .filter(Boolean)
                          .join(", ") || "-"}

                      </p>

                    </div>


                    {/* DOCUMENTS */}

                    <div className="col-12 mb-4">

                      <h6 className="font-weight-bolder mb-3">
                        Documents
                      </h6>

                      <div className="row">

                        <DocumentLink
                          label="Birth Certificate"
                          file={
                            selectedAdmission.birth_certificate
                          }
                        />

                        <DocumentLink
                          label="Previous School Certificate"
                          file={
                            selectedAdmission.previous_school_certificate
                          }
                        />

                        <DocumentLink
                          label="Transfer Certificate"
                          file={
                            selectedAdmission.transfer_certificate
                          }
                        />

                        <DocumentLink
                          label="ID Proof"
                          file={
                            selectedAdmission.id_proof
                          }
                        />

                        <DocumentLink
                          label="Other Document"
                          file={
                            selectedAdmission.other_document
                          }
                        />

                      </div>

                    </div>


                    {/* REMARKS */}

                    {(selectedAdmission.remarks ||
                      selectedAdmission.rejection_reason) && (
                      <div className="col-12 mb-3">

                        <h6 className="font-weight-bolder mb-3">
                          Additional Information
                        </h6>

                        {selectedAdmission.remarks && (
                          <div className="mb-3">
                            <small className="text-secondary d-block">
                              Remarks
                            </small>

                            <p className="text-sm mb-0">
                              {
                                selectedAdmission.remarks
                              }
                            </p>
                          </div>
                        )}

                        {selectedAdmission.rejection_reason && (
                          <div>
                            <small className="text-secondary d-block">
                              Rejection Reason
                            </small>

                            <p className="text-sm mb-0 text-danger">
                              {
                                selectedAdmission.rejection_reason
                              }
                            </p>
                          </div>
                        )}

                      </div>
                    )}


                    {/* APPROVAL */}

                    {selectedAdmission.approved_at && (
                      <div className="col-12">

                        <div className="alert alert-success">

                          <i className="bi bi-check-circle me-2" />

                          Approved on{" "}
                          <strong>
                            {formatDateTime(
                              selectedAdmission.approved_at
                            )}
                          </strong>

                          {selectedAdmission.student_name && (
                            <>
                              {" "}
                              — Student:{" "}
                              <strong>
                                {
                                  selectedAdmission.student_name
                                }
                              </strong>
                            </>
                          )}

                        </div>

                      </div>
                    )}

                  </div>

                </div>


                {/* FOOTER */}

                <div className="modal-footer">

                  <button
                    type="button"
                    className="btn btn-light mb-0"
                    onClick={closeViewModal}
                  >
                    Close
                  </button>

                  {selectedAdmission.status !==
                    "approved" && (
                    <>
                      <button
                        type="button"
                        className="btn btn-outline-primary mb-0"
                        onClick={() => {
                          closeViewModal();

                          setTimeout(() => {
                            openEditModal(
                              selectedAdmission
                            );
                          }, 100);
                        }}
                      >
                        <i className="bi bi-pencil me-1" />
                        Edit
                      </button>

                      {selectedAdmission.status !==
                        "rejected" &&
                        selectedAdmission.status !==
                          "cancelled" && (
                          <button
                            type="button"
                            className="btn bg-gradient-success mb-0"
                            onClick={() => {
                              closeViewModal();

                              setTimeout(() => {
                                openApproveModal(
                                  selectedAdmission
                                );
                              }, 100);
                            }}
                          >
                            <i className="bi bi-check-lg me-1" />
                            Approve
                          </button>
                        )}
                    </>
                  )}

                </div>

              </div>

            </div>

          </div>
        )}


      {/* =================================================
          DELETE MODAL
      ================================================= */}

      {showDeleteModal &&
        deleteTarget && (
          <div
            className="modal fade show d-block"
            tabIndex="-1"
            role="dialog"
            aria-modal="true"
            style={{
              backgroundColor:
                "rgba(0, 0, 0, 0.55)",
              zIndex: 1070,
            }}
          >

            <div className="modal-dialog modal-dialog-centered">

              <div className="modal-content">

                <div className="modal-header">

                  <h5 className="modal-title font-weight-bolder">
                    Confirm Delete
                  </h5>

                  <button
                    type="button"
                    className="btn-close"
                    onClick={
                      closeDeleteModal
                    }
                  />

                </div>

                <div className="modal-body">

                  <div className="text-center py-2">

                    <div className="icon icon-shape icon-lg bg-gradient-danger shadow mx-auto mb-3">
                      <i className="bi bi-trash text-white text-lg" />
                    </div>

                    <h6>
                      Delete this admission?
                    </h6>

                    <p className="text-sm text-secondary mb-0">

                      Are you sure you want to delete{" "}
                      <strong>
                        {
                          deleteTarget.full_name
                        }
                      </strong>{" "}
                      (
                      {
                        deleteTarget.application_number
                      }
                      )?

                      <br />

                      This action cannot be undone.

                    </p>

                  </div>

                </div>

                <div className="modal-footer">

                  <button
                    type="button"
                    className="btn btn-light mb-0"
                    onClick={
                      closeDeleteModal
                    }
                    disabled={saving}
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    className="btn bg-gradient-danger mb-0"
                    onClick={handleDelete}
                    disabled={saving}
                  >

                    {saving ? (
                      <>
                        <span
                          className="spinner-border spinner-border-sm me-2"
                        />
                        Deleting...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-trash me-2" />
                        Delete
                      </>
                    )}

                  </button>

                </div>

              </div>

            </div>

          </div>
        )}


      {/* =================================================
          APPROVE MODAL
      ================================================= */}

      {showApproveModal &&
        approveTarget && (
          <div
            className="modal fade show d-block"
            tabIndex="-1"
            role="dialog"
            aria-modal="true"
            style={{
              backgroundColor:
                "rgba(0, 0, 0, 0.55)",
              zIndex: 1080,
            }}
          >

            <div className="modal-dialog modal-dialog-centered">

              <div className="modal-content">

                <div className="modal-header">

                  <h5 className="modal-title font-weight-bolder">
                    Approve Admission
                  </h5>

                  <button
                    type="button"
                    className="btn-close"
                    onClick={
                      closeApproveModal
                    }
                  />

                </div>


                <div className="modal-body">

                  <div className="text-center py-2">

                    <div className="icon icon-shape icon-lg bg-gradient-success shadow mx-auto mb-3">
                      <i className="bi bi-person-check text-white text-lg" />
                    </div>

                    <h6>
                      Approve this admission?
                    </h6>

                    <p className="text-sm text-secondary mb-3">

                      You are about to approve:

                    </p>

                    <div className="card bg-gray-100 shadow-none">

                      <div className="card-body p-3">

                        <h6 className="mb-1">
                          {
                            approveTarget.full_name
                          }
                        </h6>

                        <p className="text-xs text-secondary mb-1">
                          {
                            approveTarget.application_number
                          }
                        </p>

                        <p className="text-xs text-secondary mb-0">
                          {
                            approveTarget.applying_class
                          }
                          {approveTarget.applying_section
                            ? ` - Section ${approveTarget.applying_section}`
                            : ""}
                        </p>

                      </div>

                    </div>

                    <div className="alert alert-info text-start mt-3 mb-0">

                      <i className="bi bi-info-circle me-2" />

                      Approving this application will
                      create a student record and link it
                      with this admission.

                    </div>

                  </div>

                </div>


                <div className="modal-footer">

                  <button
                    type="button"
                    className="btn btn-light mb-0"
                    onClick={
                      closeApproveModal
                    }
                    disabled={saving}
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    className="btn bg-gradient-success mb-0"
                    onClick={handleApprove}
                    disabled={saving}
                  >

                    {saving ? (
                      <>
                        <span
                          className="spinner-border spinner-border-sm me-2"
                        />
                        Approving...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-check-circle me-2" />
                        Approve Admission
                      </>
                    )}

                  </button>

                </div>

              </div>

            </div>

          </div>
        )}


      {/* =================================================
          TOAST
      ================================================= */}

      {toast && (
        <div
          className="position-fixed top-1 end-1"
          style={{
            zIndex: 2000,
            minWidth: "320px",
            maxWidth: "450px",
          }}
        >

          <div
            className={`alert ${
              toast.type === "success"
                ? "alert-success"
                : toast.type === "warning"
                ? "alert-warning"
                : toast.type === "info"
                ? "alert-info"
                : "alert-danger"
            } shadow-lg d-flex align-items-start`}
            role="alert"
          >

            <i
              className={`bi ${
                toast.type === "success"
                  ? "bi-check-circle"
                  : toast.type === "warning"
                  ? "bi-exclamation-triangle"
                  : toast.type === "info"
                  ? "bi-info-circle"
                  : "bi-x-circle"
              } me-2 mt-1`}
            />

            <span className="text-sm">
              {toast.message}
            </span>

            <button
              type="button"
              className="btn-close ms-auto"
              onClick={() => setToast(null)}
            />

          </div>

        </div>
      )}

    </div>
  );
}


/* =========================================================
   DETAIL ITEM
========================================================= */

function DetailItem({
  label,
  value,
  col = "col-md-4",
}) {
  return (
    <div className={`${col} mb-3`}>

      <small className="text-secondary d-block mb-1">
        {label}
      </small>

      <span className="text-sm font-weight-bold">
        {value || "-"}
      </span>

    </div>
  );
}


/* =========================================================
   DOCUMENT LINK
========================================================= */

function DocumentLink({ label, file }) {
  return (
    <div className="col-md-6 mb-3">

      <div className="d-flex align-items-center justify-content-between border-radius-lg border p-3">

        <div className="d-flex align-items-center">

          <div className="icon icon-shape icon-sm bg-gradient-primary shadow me-3">
            <i className="bi bi-file-earmark text-white" />
          </div>

          <span className="text-sm font-weight-bold">
            {label}
          </span>

        </div>


        {file ? (
          <a
            href={file}
            target="_blank"
            rel="noreferrer"
            className="btn btn-sm btn-outline-primary mb-0"
          >
            <i className="bi bi-eye me-1" />
            View
          </a>
        ) : (
          <span className="text-xs text-secondary">
            Not uploaded
          </span>
        )}

      </div>

    </div>
  );
}