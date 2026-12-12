import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";

import {
  createStaff,
  deleteStaff,
  getStaff,
  updateStaff,
} from "../../../services/staff";

import "./Staff.css";


/* =========================================================
   INITIAL FORM
========================================================= */

const initialForm = {
  first_name: "",
  last_name: "",
  staff_type: "non_teaching",
  gender: "",
  date_of_birth: "",
  phone: "",
  alternate_phone: "",
  email: "",
  qualification: "",
  specialization: "",
  department: "",
  designation: "",
  employment_type: "permanent",
  joining_date: "",
  salary: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
  country: "India",
  emergency_contact_name: "",
  emergency_contact_relation: "",
  emergency_contact_phone: "",
  status: "active",
  remarks: "",
};


/* =========================================================
   HELPERS
========================================================= */

const getErrorMessage = (error) => {
  const data = error?.response?.data;

  if (!data) {
    return error?.message || "Something went wrong.";
  }

  if (typeof data === "string") {
    return data;
  }

  if (data.detail) {
    return data.detail;
  }

  if (data.message) {
    return data.message;
  }

  if (typeof data === "object") {
    return Object.entries(data)
      .map(([field, messages]) => {
        const text = Array.isArray(messages)
          ? messages.join(", ")
          : String(messages);

        return `${field}: ${text}`;
      })
      .join(" | ");
  }

  return "Unable to complete the request.";
};


const formatDate = (date) => {
  if (!date) return "-";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return date;
  }

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};


const formatSalary = (salary) => {
  if (
    salary === null ||
    salary === undefined ||
    salary === ""
  ) {
    return "-";
  }

  return `₹${Number(salary).toLocaleString("en-IN")}`;
};


const getInitials = (staff) => {
  const first = staff?.first_name?.charAt(0) || "";
  const last = staff?.last_name?.charAt(0) || "";

  return `${first}${last}`.toUpperCase() || "S";
};


/* =========================================================
   STAFF MODAL
========================================================= */

function StaffModal({
  open,
  editing,
  form,
  setForm,
  onClose,
  onSubmit,
  saving,
  error,
  photoPreview,
  onPhotoChange,
}) {
  useEffect(() => {
    if (!open) return;

    const handleEscape = (event) => {
      if (event.key === "Escape" && !saving) {
        onClose();
      }
    };

    document.addEventListener("keydown", handleEscape);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener(
        "keydown",
        handleEscape
      );

      document.body.style.overflow =
        previousOverflow;
    };
  }, [open, onClose, saving]);


  if (!open) {
    return null;
  }


  const handleChange = (event) => {
    const {
      name,
      value,
    } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };


  return createPortal(
    <div
      className="staff-modal-overlay"
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget &&
          !saving
        ) {
          onClose();
        }
      }}
    >

      <div className="staff-modal">

        {/* =================================================
            HEADER
        ================================================== */}

        <div className="staff-modal-header">

          <div>
            <h5 className="mb-1">
              {editing
                ? "Edit Staff"
                : "Add Staff"}
            </h5>

            <p className="text-sm text-secondary mb-0">
              {editing
                ? "Update staff information."
                : "Create a new teacher or non-teaching staff record."}
            </p>
          </div>


          <button
            type="button"
            className="btn-close"
            onClick={onClose}
            disabled={saving}
            aria-label="Close"
          ></button>

        </div>


        {/* =================================================
            FORM
        ================================================== */}

        <form
          className="staff-modal-form"
          onSubmit={onSubmit}
        >

          <div className="staff-modal-body">

            {error && (
              <div className="alert alert-danger text-sm">
                {error}
              </div>
            )}


            {/* =================================================
                BASIC INFORMATION
            ================================================== */}

            <div className="staff-section-title">
              Basic Information
            </div>

            <div className="row g-3">

              <div className="col-md-4">
                <label className="form-label">
                  First Name *
                </label>

                <input
                  type="text"
                  name="first_name"
                  className="form-control"
                  value={form.first_name}
                  onChange={handleChange}
                  required
                />
              </div>


              <div className="col-md-4">
                <label className="form-label">
                  Last Name
                </label>

                <input
                  type="text"
                  name="last_name"
                  className="form-control"
                  value={form.last_name}
                  onChange={handleChange}
                />
              </div>


              <div className="col-md-4">
                <label className="form-label">
                  Staff Type *
                </label>

                <select
                  name="staff_type"
                  className="form-select"
                  value={form.staff_type}
                  onChange={handleChange}
                  required
                >
                  <option value="teacher">
                    Teacher
                  </option>

                  <option value="non_teaching">
                    Non-Teaching Staff
                  </option>
                </select>
              </div>


              <div className="col-md-4">
                <label className="form-label">
                  Gender
                </label>

                <select
                  name="gender"
                  className="form-select"
                  value={form.gender}
                  onChange={handleChange}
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


              <div className="col-md-4">
                <label className="form-label">
                  Date of Birth
                </label>

                <input
                  type="date"
                  name="date_of_birth"
                  className="form-control"
                  value={form.date_of_birth}
                  onChange={handleChange}
                />
              </div>


              {/* =================================================
                  PHOTO UPLOAD
              ================================================== */}

              <div className="col-md-4">

                <label className="form-label">
                  Profile Photo
                </label>

                <input
                  type="file"
                  className="form-control"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={onPhotoChange}
                />

                <small className="text-muted d-block mt-1">
                  JPG, PNG or WEBP · Maximum 2 MB
                </small>


                {photoPreview && (
                  <div className="mt-3 d-flex align-items-center gap-3">

                    <img
                      src={photoPreview}
                      alt="Profile Preview"
                      style={{
                        width: "80px",
                        height: "80px",
                        objectFit: "cover",
                        borderRadius: "12px",
                        border: "2px solid #e9ecef",
                      }}
                    />

                    <div>
                      <small className="text-secondary d-block">
                        {editing
                          ? "Select a new photo to replace the current photo."
                          : "Photo preview"}
                      </small>
                    </div>

                  </div>
                )}

              </div>

            </div>


            {/* =================================================
                CONTACT
            ================================================== */}

            <div className="staff-section-title mt-4">
              Contact Information
            </div>

            <div className="row g-3">

              <div className="col-md-4">
                <label className="form-label">
                  Phone *
                </label>

                <input
                  type="tel"
                  name="phone"
                  className="form-control"
                  value={form.phone}
                  onChange={handleChange}
                  required
                />
              </div>


              <div className="col-md-4">
                <label className="form-label">
                  Alternate Phone
                </label>

                <input
                  type="tel"
                  name="alternate_phone"
                  className="form-control"
                  value={form.alternate_phone}
                  onChange={handleChange}
                />
              </div>


              <div className="col-md-4">
                <label className="form-label">
                  Email
                </label>

                <input
                  type="email"
                  name="email"
                  className="form-control"
                  value={form.email}
                  onChange={handleChange}
                />
              </div>

            </div>


            {/* =================================================
                PROFESSIONAL
            ================================================== */}

            <div className="staff-section-title mt-4">
              Professional Information
            </div>

            <div className="row g-3">

              <div className="col-md-6">
                <label className="form-label">
                  Qualification
                </label>

                <input
                  type="text"
                  name="qualification"
                  className="form-control"
                  value={form.qualification}
                  onChange={handleChange}
                  placeholder="e.g. M.Sc, B.Ed, MBA"
                />
              </div>


              <div className="col-md-6">
                <label className="form-label">
                  Specialization
                </label>

                <input
                  type="text"
                  name="specialization"
                  className="form-control"
                  value={form.specialization}
                  onChange={handleChange}
                  placeholder="e.g. Mathematics"
                />
              </div>


              <div className="col-md-4">
                <label className="form-label">
                  Department
                </label>

                <input
                  type="text"
                  name="department"
                  className="form-control"
                  value={form.department}
                  onChange={handleChange}
                  placeholder="e.g. Science"
                />
              </div>


              <div className="col-md-4">
                <label className="form-label">
                  Designation
                </label>

                <input
                  type="text"
                  name="designation"
                  className="form-control"
                  value={form.designation}
                  onChange={handleChange}
                  placeholder="e.g. Senior Teacher"
                />
              </div>


              <div className="col-md-4">
                <label className="form-label">
                  Employment Type
                </label>

                <select
                  name="employment_type"
                  className="form-select"
                  value={form.employment_type}
                  onChange={handleChange}
                >
                  <option value="permanent">
                    Permanent
                  </option>

                  <option value="temporary">
                    Temporary
                  </option>

                  <option value="contract">
                    Contract
                  </option>

                  <option value="part_time">
                    Part Time
                  </option>
                </select>
              </div>


              <div className="col-md-4">
                <label className="form-label">
                  Joining Date
                </label>

                <input
                  type="date"
                  name="joining_date"
                  className="form-control"
                  value={form.joining_date}
                  onChange={handleChange}
                />
              </div>


              <div className="col-md-4">
                <label className="form-label">
                  Salary
                </label>

                <input
                  type="number"
                  name="salary"
                  className="form-control"
                  value={form.salary}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  placeholder="Monthly salary"
                />
              </div>


              <div className="col-md-4">
                <label className="form-label">
                  Status
                </label>

                <select
                  name="status"
                  className="form-select"
                  value={form.status}
                  onChange={handleChange}
                >
                  <option value="active">
                    Active
                  </option>

                  <option value="inactive">
                    Inactive
                  </option>

                  <option value="resigned">
                    Resigned
                  </option>

                  <option value="terminated">
                    Terminated
                  </option>
                </select>
              </div>

            </div>


            {/* =================================================
                ADDRESS
            ================================================== */}

            <div className="staff-section-title mt-4">
              Address
            </div>

            <div className="row g-3">

              <div className="col-12">
                <label className="form-label">
                  Address
                </label>

                <textarea
                  name="address"
                  className="form-control"
                  rows="3"
                  value={form.address}
                  onChange={handleChange}
                ></textarea>
              </div>


              <div className="col-md-3">
                <label className="form-label">
                  City
                </label>

                <input
                  type="text"
                  name="city"
                  className="form-control"
                  value={form.city}
                  onChange={handleChange}
                />
              </div>


              <div className="col-md-3">
                <label className="form-label">
                  State
                </label>

                <input
                  type="text"
                  name="state"
                  className="form-control"
                  value={form.state}
                  onChange={handleChange}
                />
              </div>


              <div className="col-md-3">
                <label className="form-label">
                  Pincode
                </label>

                <input
                  type="text"
                  name="pincode"
                  className="form-control"
                  value={form.pincode}
                  onChange={handleChange}
                  maxLength="10"
                />
              </div>


              <div className="col-md-3">
                <label className="form-label">
                  Country
                </label>

                <input
                  type="text"
                  name="country"
                  className="form-control"
                  value={form.country}
                  onChange={handleChange}
                />
              </div>

            </div>


            {/* =================================================
                EMERGENCY CONTACT
            ================================================== */}

            <div className="staff-section-title mt-4">
              Emergency Contact
            </div>

            <div className="row g-3">

              <div className="col-md-4">
                <label className="form-label">
                  Contact Name
                </label>

                <input
                  type="text"
                  name="emergency_contact_name"
                  className="form-control"
                  value={form.emergency_contact_name}
                  onChange={handleChange}
                />
              </div>


              <div className="col-md-4">
                <label className="form-label">
                  Relation
                </label>

                <input
                  type="text"
                  name="emergency_contact_relation"
                  className="form-control"
                  value={form.emergency_contact_relation}
                  onChange={handleChange}
                />
              </div>


              <div className="col-md-4">
                <label className="form-label">
                  Phone
                </label>

                <input
                  type="tel"
                  name="emergency_contact_phone"
                  className="form-control"
                  value={form.emergency_contact_phone}
                  onChange={handleChange}
                />
              </div>

            </div>


            {/* =================================================
                REMARKS
            ================================================== */}

            <div className="staff-section-title mt-4">
              Additional Information
            </div>

            <div className="row g-3">

              <div className="col-12">
                <label className="form-label">
                  Remarks
                </label>

                <textarea
                  name="remarks"
                  className="form-control"
                  rows="3"
                  value={form.remarks}
                  onChange={handleChange}
                ></textarea>
              </div>

            </div>

          </div>


          {/* =================================================
              FOOTER
          ================================================== */}

          <div className="staff-modal-footer">

            <button
              type="button"
              className="btn btn-light mb-0"
              onClick={onClose}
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
                  <span className="spinner-border spinner-border-sm me-2"></span>
                  Saving...
                </>
              ) : (
                <>
                  <i className="ni ni-check-bold me-2"></i>
                  {editing
                    ? "Update Staff"
                    : "Save Staff"}
                </>
              )}

            </button>

          </div>

        </form>

      </div>

    </div>,
    document.body
  );
}


/* =========================================================
   VIEW MODAL
========================================================= */

function ViewStaffModal({
  staff,
  onClose,
}) {
  useEffect(() => {
    if (!staff) return;

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener(
      "keydown",
      handleEscape
    );

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener(
        "keydown",
        handleEscape
      );

      document.body.style.overflow =
        previousOverflow;
    };
  }, [staff, onClose]);


  if (!staff) {
    return null;
  }


  const typeLabel =
    staff.staff_type_display ||
    (staff.staff_type === "teacher"
      ? "Teacher"
      : "Non-Teaching Staff");


  const statusLabel =
    staff.status_display ||
    staff.status ||
    "-";


  return createPortal(
    <div
      className="staff-modal-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >

      <div className="staff-modal staff-view-modal">

        {/* =================================================
            HEADER
        ================================================== */}

        <div className="staff-modal-header">

          <div className="d-flex align-items-center gap-3">

            {staff.photo_url ? (
              <img
                src={staff.photo_url}
                alt={staff.full_name}
                className="staff-view-avatar-image"
              />
            ) : (
              <div className="staff-view-avatar">
                {getInitials(staff)}
              </div>
            )}

            <div>

              <h5 className="mb-1">
                {staff.full_name}
              </h5>

              <p className="text-sm text-secondary mb-1">
                {staff.employee_id}
              </p>

              <span className="badge bg-gradient-primary">
                {typeLabel}
              </span>

            </div>

          </div>


          <button
            type="button"
            className="btn-close"
            onClick={onClose}
            aria-label="Close"
          ></button>

        </div>


        {/* =================================================
            BODY
        ================================================== */}

        <div className="staff-modal-body">

          <div className="row g-4">

            {/* Professional */}

            <div className="col-md-6">

              <div className="staff-view-card">

                <h6>
                  <i className="ni ni-briefcase-24 me-2"></i>
                  Professional Information
                </h6>

                <div className="staff-detail-row">
                  <span>Designation</span>
                  <strong>
                    {staff.designation || "-"}
                  </strong>
                </div>

                <div className="staff-detail-row">
                  <span>Department</span>
                  <strong>
                    {staff.department || "-"}
                  </strong>
                </div>

                <div className="staff-detail-row">
                  <span>Qualification</span>
                  <strong>
                    {staff.qualification || "-"}
                  </strong>
                </div>

                <div className="staff-detail-row">
                  <span>Specialization</span>
                  <strong>
                    {staff.specialization || "-"}
                  </strong>
                </div>

                <div className="staff-detail-row">
                  <span>Employment</span>
                  <strong>
                    {staff.employment_type_display ||
                      staff.employment_type ||
                      "-"}
                  </strong>
                </div>

                <div className="staff-detail-row">
                  <span>Joining Date</span>
                  <strong>
                    {formatDate(staff.joining_date)}
                  </strong>
                </div>

                <div className="staff-detail-row">
                  <span>Salary</span>
                  <strong>
                    {formatSalary(staff.salary)}
                  </strong>
                </div>

              </div>

            </div>


            {/* Personal */}

            <div className="col-md-6">

              <div className="staff-view-card">

                <h6>
                  <i className="ni ni-single-02 me-2"></i>
                  Personal Information
                </h6>

                <div className="staff-detail-row">
                  <span>Gender</span>
                  <strong>
                    {staff.gender_display ||
                      staff.gender ||
                      "-"}
                  </strong>
                </div>

                <div className="staff-detail-row">
                  <span>Date of Birth</span>
                  <strong>
                    {formatDate(
                      staff.date_of_birth
                    )}
                  </strong>
                </div>

                <div className="staff-detail-row">
                  <span>Phone</span>
                  <strong>
                    {staff.phone || "-"}
                  </strong>
                </div>

                <div className="staff-detail-row">
                  <span>Alternate Phone</span>
                  <strong>
                    {staff.alternate_phone || "-"}
                  </strong>
                </div>

                <div className="staff-detail-row">
                  <span>Email</span>
                  <strong>
                    {staff.email || "-"}
                  </strong>
                </div>

                <div className="staff-detail-row">
                  <span>Status</span>
                  <strong>
                    {statusLabel}
                  </strong>
                </div>

              </div>

            </div>


            {/* Address */}

            <div className="col-md-6">

              <div className="staff-view-card">

                <h6>
                  <i className="ni ni-pin-3 me-2"></i>
                  Address
                </h6>

                <p className="text-sm mb-2">
                  {staff.address || "-"}
                </p>

                <div className="staff-detail-row">
                  <span>City</span>
                  <strong>
                    {staff.city || "-"}
                  </strong>
                </div>

                <div className="staff-detail-row">
                  <span>State</span>
                  <strong>
                    {staff.state || "-"}
                  </strong>
                </div>

                <div className="staff-detail-row">
                  <span>Pincode</span>
                  <strong>
                    {staff.pincode || "-"}
                  </strong>
                </div>

                <div className="staff-detail-row">
                  <span>Country</span>
                  <strong>
                    {staff.country || "-"}
                  </strong>
                </div>

              </div>

            </div>


            {/* Emergency */}

            <div className="col-md-6">

              <div className="staff-view-card">

                <h6>
                  <i className="ni ni-support-16 me-2"></i>
                  Emergency Contact
                </h6>

                <div className="staff-detail-row">
                  <span>Name</span>
                  <strong>
                    {staff.emergency_contact_name ||
                      "-"}
                  </strong>
                </div>

                <div className="staff-detail-row">
                  <span>Relation</span>
                  <strong>
                    {staff.emergency_contact_relation ||
                      "-"}
                  </strong>
                </div>

                <div className="staff-detail-row">
                  <span>Phone</span>
                  <strong>
                    {staff.emergency_contact_phone ||
                      "-"}
                  </strong>
                </div>

              </div>

            </div>


            {/* Remarks */}

            {staff.remarks && (
              <div className="col-12">

                <div className="staff-view-card">

                  <h6>
                    <i className="ni ni-align-left-2 me-2"></i>
                    Remarks
                  </h6>

                  <p className="text-sm mb-0">
                    {staff.remarks}
                  </p>

                </div>

              </div>
            )}

          </div>

        </div>


        {/* =================================================
            FOOTER
        ================================================== */}

        <div className="staff-modal-footer">

          <button
            type="button"
            className="btn btn-light mb-0"
            onClick={onClose}
          >
            Close
          </button>

        </div>

      </div>

    </div>,
    document.body
  );
}


/* =========================================================
   DELETE MODAL
========================================================= */

function DeleteStaffModal({
  staff,
  onClose,
  onConfirm,
  deleting,
}) {
  if (!staff) {
    return null;
  }


  return createPortal(
    <div
      className="staff-delete-overlay"
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget &&
          !deleting
        ) {
          onClose();
        }
      }}
    >

      <div className="staff-delete-modal">

        <div className="staff-delete-icon">
          <i className="ni ni-fat-remove"></i>
        </div>

        <h5 className="mb-2">
          Delete Staff?
        </h5>

        <p className="text-sm text-secondary mb-4">
          Are you sure you want to delete{" "}
          <strong>
            {staff.full_name}
          </strong>
          ?
          <br />
          This action cannot be undone.
        </p>


        <div className="d-flex justify-content-center gap-2">

          <button
            type="button"
            className="btn btn-light mb-0"
            onClick={onClose}
            disabled={deleting}
          >
            Cancel
          </button>

          <button
            type="button"
            className="btn btn-danger mb-0"
            onClick={onConfirm}
            disabled={deleting}
          >
            {deleting ? (
              <>
                <span className="spinner-border spinner-border-sm me-2"></span>
                Deleting...
              </>
            ) : (
              <>
                <i className="ni ni-fat-remove me-2"></i>
                Delete
              </>
            )}
          </button>

        </div>

      </div>

    </div>,
    document.body
  );
}


/* =========================================================
   MAIN STAFF PAGE
========================================================= */

function Staff() {

  const [staff, setStaff] = useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [search, setSearch] =
    useState("");

  const [staffType, setStaffType] =
    useState("");

  const [status, setStatus] =
    useState("");

  const [employmentType, setEmploymentType] =
    useState("");

  const [department, setDepartment] =
    useState("");

  const [page, setPage] =
    useState(1);

  const [pageSize] =
    useState(10);


  const [showModal, setShowModal] =
    useState(false);

  const [editing, setEditing] =
    useState(null);

  const [form, setForm] =
    useState(initialForm);

  const [saving, setSaving] =
    useState(false);

  const [formError, setFormError] =
    useState("");


  /* =====================================================
     PHOTO STATE
  ===================================================== */

  const [photoFile, setPhotoFile] =
    useState(null);

  const [photoPreview, setPhotoPreview] =
    useState("");


  const [viewStaff, setViewStaff] =
    useState(null);

  const [deleteStaffMember, setDeleteStaffMember] =
    useState(null);

  const [deleting, setDeleting] =
    useState(false);


  /* =====================================================
     LOAD STAFF
  ===================================================== */

  const loadStaff = useCallback(
    async () => {
      setLoading(true);
      setError("");

      try {
        const response = await getStaff({
          search: search || undefined,
          staff_type:
            staffType || undefined,
          status:
            status || undefined,
          employment_type:
            employmentType || undefined,
          department:
            department || undefined,
        });

        const data = Array.isArray(response)
          ? response
          : response?.results || [];

        setStaff(data);
        setPage(1);

      } catch (err) {
        console.error(
          "Failed to load staff:",
          err
        );

        setError(
          getErrorMessage(err)
        );

      } finally {
        setLoading(false);
      }
    },
    [
      search,
      staffType,
      status,
      employmentType,
      department,
    ]
  );


  useEffect(() => {
    loadStaff();
  }, [loadStaff]);


  /* =====================================================
     SUMMARY
  ===================================================== */

  const summary = useMemo(() => {

    const total = staff.length;

    const teachers = staff.filter(
      (item) =>
        item.staff_type === "teacher"
    ).length;

    const nonTeaching = staff.filter(
      (item) =>
        item.staff_type === "non_teaching"
    ).length;

    const active = staff.filter(
      (item) =>
        item.status === "active"
    ).length;

    return {
      total,
      teachers,
      nonTeaching,
      active,
    };

  }, [staff]);


  /* =====================================================
     PAGINATION
  ===================================================== */

  const totalPages =
    Math.max(
      1,
      Math.ceil(
        staff.length / pageSize
      )
    );


  const paginatedStaff =
    useMemo(() => {

      const start =
        (page - 1) * pageSize;

      return staff.slice(
        start,
        start + pageSize
      );

    }, [
      staff,
      page,
      pageSize,
    ]);


  /* =====================================================
     PHOTO CHANGE
  ===================================================== */

  const handlePhotoChange = (event) => {

    const file =
      event.target.files?.[0];

    if (!file) {
      return;
    }


    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];


    if (!allowedTypes.includes(file.type)) {

      setFormError(
        "Only JPG, PNG or WEBP images are allowed."
      );

      event.target.value = "";

      return;
    }


    if (file.size > 2 * 1024 * 1024) {

      setFormError(
        "Photo size must be less than 2 MB."
      );

      event.target.value = "";

      return;
    }


    setFormError("");

    setPhotoFile(file);


    const reader = new FileReader();

    reader.onloadend = () => {
      setPhotoPreview(reader.result);
    };

    reader.readAsDataURL(file);
  };


  /* =====================================================
     OPEN ADD
  ===================================================== */

  const handleAdd = () => {

    setEditing(null);

    setForm({
      ...initialForm,
      staff_type: "non_teaching",
    });

    setPhotoFile(null);
    setPhotoPreview("");

    setFormError("");

    setShowModal(true);
  };


  /* =====================================================
     OPEN EDIT
  ===================================================== */

  const handleEdit = (member) => {

    setEditing(member);

    setForm({

      first_name:
        member.first_name || "",

      last_name:
        member.last_name || "",

      staff_type:
        member.staff_type ||
        "non_teaching",

      gender:
        member.gender || "",

      date_of_birth:
        member.date_of_birth || "",

      phone:
        member.phone || "",

      alternate_phone:
        member.alternate_phone || "",

      email:
        member.email || "",

      qualification:
        member.qualification || "",

      specialization:
        member.specialization || "",

      department:
        member.department || "",

      designation:
        member.designation || "",

      employment_type:
        member.employment_type ||
        "permanent",

      joining_date:
        member.joining_date || "",

      salary:
        member.salary ?? "",

      address:
        member.address || "",

      city:
        member.city || "",

      state:
        member.state || "",

      pincode:
        member.pincode || "",

      country:
        member.country || "India",

      emergency_contact_name:
        member.emergency_contact_name || "",

      emergency_contact_relation:
        member.emergency_contact_relation || "",

      emergency_contact_phone:
        member.emergency_contact_phone || "",

      status:
        member.status || "active",

      remarks:
        member.remarks || "",
    });


    /* Existing photo */

    setPhotoFile(null);

    setPhotoPreview(
      member.photo_url || ""
    );

    setFormError("");

    setShowModal(true);
  };


  /* =====================================================
     SUBMIT
  ===================================================== */

  const handleSubmit = async (event) => {

    event.preventDefault();

    setSaving(true);
    setFormError("");

    try {

      const payload = new FormData();


      Object.entries(form).forEach(
        ([key, value]) => {

          if (
            value !== null &&
            value !== undefined &&
            value !== ""
          ) {
            payload.append(
              key,
              value
            );
          }

        }
      );


      /* Salary */

      if (form.salary !== "") {

        payload.set(
          "salary",
          form.salary
        );

      }


      /* Photo */

      if (photoFile) {

        payload.append(
          "photo",
          photoFile
        );

      }


      if (editing) {

        await updateStaff(
          editing.id,
          payload
        );

      } else {

        await createStaff(
          payload
        );

      }


      setShowModal(false);

      setEditing(null);

      setForm(initialForm);

      setPhotoFile(null);

      setPhotoPreview("");

      await loadStaff();

    } catch (err) {

      console.error(
        "Failed to save staff:",
        err
      );

      setFormError(
        getErrorMessage(err)
      );

    } finally {

      setSaving(false);

    }
  };


  /* =====================================================
     DELETE
  ===================================================== */

  const handleDelete = async () => {

    if (!deleteStaffMember) {
      return;
    }

    setDeleting(true);
    setError("");

    try {

      await deleteStaff(
        deleteStaffMember.id
      );

      setDeleteStaffMember(null);

      await loadStaff();

    } catch (err) {

      console.error(
        "Failed to delete staff:",
        err
      );

      setError(
        getErrorMessage(err)
      );

    } finally {

      setDeleting(false);

    }
  };


  /* =====================================================
     PAGE CHANGE
  ===================================================== */

  const changePage = (nextPage) => {

    if (
      nextPage < 1 ||
      nextPage > totalPages
    ) {
      return;
    }

    setPage(nextPage);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };


  /* =====================================================
     RENDER
  ===================================================== */

  return (
    <div className="staff-page">

      {/* =================================================
          PAGE HEADER
      ================================================== */}

      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">

        <div>

          <h4 className="font-weight-bolder mb-1">
            Staff Management
          </h4>

          <p className="text-secondary mb-0">
            Manage teachers and non-teaching staff.
          </p>

        </div>


        <button
          type="button"
          className="btn bg-gradient-primary mb-0"
          onClick={handleAdd}
        >
          <i className="ni ni-fat-add me-2"></i>
          Add Staff
        </button>

      </div>


      {/* =================================================
          SUMMARY CARDS
      ================================================== */}

      <div className="row g-3 mb-4">

        <div className="col-xl-3 col-md-6">

          <div className="card staff-stat-card">

            <div className="card-body">

              <div className="d-flex justify-content-between align-items-center">

                <div>
                  <p className="text-sm text-secondary mb-1">
                    Total Staff
                  </p>

                  <h4 className="mb-0">
                    {summary.total}
                  </h4>
                </div>

                <div className="staff-stat-icon bg-gradient-primary">
                  <i className="ni ni-badge"></i>
                </div>

              </div>

            </div>

          </div>

        </div>


        <div className="col-xl-3 col-md-6">

          <div className="card staff-stat-card">

            <div className="card-body">

              <div className="d-flex justify-content-between align-items-center">

                <div>
                  <p className="text-sm text-secondary mb-1">
                    Teachers
                  </p>

                  <h4 className="mb-0">
                    {summary.teachers}
                  </h4>
                </div>

                <div className="staff-stat-icon bg-gradient-info">
                  <i className="ni ni-hat-3"></i>
                </div>

              </div>

            </div>

          </div>

        </div>


        <div className="col-xl-3 col-md-6">

          <div className="card staff-stat-card">

            <div className="card-body">

              <div className="d-flex justify-content-between align-items-center">

                <div>
                  <p className="text-sm text-secondary mb-1">
                    Non-Teaching
                  </p>

                  <h4 className="mb-0">
                    {summary.nonTeaching}
                  </h4>
                </div>

                <div className="staff-stat-icon bg-gradient-warning">
                  <i className="ni ni-single-02"></i>
                </div>

              </div>

            </div>

          </div>

        </div>


        <div className="col-xl-3 col-md-6">

          <div className="card staff-stat-card">

            <div className="card-body">

              <div className="d-flex justify-content-between align-items-center">

                <div>
                  <p className="text-sm text-secondary mb-1">
                    Active Staff
                  </p>

                  <h4 className="mb-0">
                    {summary.active}
                  </h4>
                </div>

                <div className="staff-stat-icon bg-gradient-success">
                  <i className="ni ni-check-bold"></i>
                </div>

              </div>

            </div>

          </div>

        </div>

      </div>


      {/* =================================================
          FILTER CARD
      ================================================== */}

      <div className="card mb-4">

        <div className="card-body">

          <div className="row g-3 align-items-end">

            <div className="col-xl-4 col-md-6">

              <label className="form-label">
                Search Staff
              </label>

              <div className="input-group">

                <span className="input-group-text">
                  <i className="ni ni-zoom-split-in"></i>
                </span>

                <input
                  type="text"
                  className="form-control"
                  placeholder="Name, employee ID, phone..."
                  value={search}
                  onChange={(event) =>
                    setSearch(
                      event.target.value
                    )
                  }
                />

              </div>

            </div>


            <div className="col-xl-2 col-md-6">

              <label className="form-label">
                Staff Type
              </label>

              <select
                className="form-select"
                value={staffType}
                onChange={(event) =>
                  setStaffType(
                    event.target.value
                  )
                }
              >
                <option value="">
                  All Types
                </option>

                <option value="teacher">
                  Teacher
                </option>

                <option value="non_teaching">
                  Non-Teaching
                </option>
              </select>

            </div>


            <div className="col-xl-2 col-md-6">

              <label className="form-label">
                Status
              </label>

              <select
                className="form-select"
                value={status}
                onChange={(event) =>
                  setStatus(
                    event.target.value
                  )
                }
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

                <option value="resigned">
                  Resigned
                </option>

                <option value="terminated">
                  Terminated
                </option>
              </select>

            </div>


            <div className="col-xl-2 col-md-6">

              <label className="form-label">
                Employment
              </label>

              <select
                className="form-select"
                value={employmentType}
                onChange={(event) =>
                  setEmploymentType(
                    event.target.value
                  )
                }
              >
                <option value="">
                  All
                </option>

                <option value="permanent">
                  Permanent
                </option>

                <option value="temporary">
                  Temporary
                </option>

                <option value="contract">
                  Contract
                </option>

                <option value="part_time">
                  Part Time
                </option>
              </select>

            </div>


            <div className="col-xl-2 col-md-6">

              <label className="form-label">
                Department
              </label>

              <input
                type="text"
                className="form-control"
                placeholder="Department"
                value={department}
                onChange={(event) =>
                  setDepartment(
                    event.target.value
                  )
                }
              />

            </div>

          </div>

        </div>

      </div>


      {/* =================================================
          ERROR
      ================================================== */}

      {error && (
        <div className="alert alert-danger">
          <i className="ni ni-fat-remove me-2"></i>
          {error}
        </div>
      )}


      {/* =================================================
          TABLE
      ================================================== */}

      <div className="card">

        <div className="card-header pb-0">

          <div className="d-flex justify-content-between align-items-center">

            <div>
              <h6 className="mb-1">
                Staff Directory
              </h6>

              <p className="text-sm text-secondary mb-0">
                {staff.length} record
                {staff.length !== 1
                  ? "s"
                  : ""}
              </p>
            </div>


            <button
              type="button"
              className="btn btn-sm btn-outline-primary mb-0"
              onClick={loadStaff}
              disabled={loading}
            >
              <i className="ni ni-refresh-02 me-1"></i>
              Refresh
            </button>

          </div>

        </div>


        <div className="card-body px-0 pb-0">

          {loading ? (

            <div className="staff-loading">

              <div
                className="spinner-border text-primary"
                role="status"
              ></div>

              <p className="text-sm text-secondary mt-3 mb-0">
                Loading staff...
              </p>

            </div>

          ) : paginatedStaff.length === 0 ? (

            <div className="staff-empty">

              <div className="staff-empty-icon">
                <i className="ni ni-badge"></i>
              </div>

              <h6>
                No Staff Found
              </h6>

              <p className="text-sm text-secondary">
                No staff records match your current filters.
              </p>

              <button
                type="button"
                className="btn bg-gradient-primary btn-sm"
                onClick={handleAdd}
              >
                <i className="ni ni-fat-add me-1"></i>
                Add Staff
              </button>

            </div>

          ) : (

            <div className="table-responsive">

              <table className="table align-items-center mb-0">

                <thead>

                  <tr>

                    <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                      Employee
                    </th>

                    <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                      Type
                    </th>

                    <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                      Department
                    </th>

                    <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                      Designation
                    </th>

                    <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                      Contact
                    </th>

                    <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                      Employment
                    </th>

                    <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                      Status
                    </th>

                    <th className="text-secondary opacity-7">
                    </th>

                  </tr>

                </thead>


                <tbody>

                  {paginatedStaff.map(
                    (member) => (

                      <tr key={member.id}>

                        {/* Employee */}

                        <td>

                          <div className="d-flex px-3 py-1">

                            {member.photo_url ? (

                              <img
                                src={member.photo_url}
                                alt={member.full_name}
                                className="staff-table-avatar"
                              />

                            ) : (

                              <div className="staff-table-avatar staff-table-avatar-fallback">
                                {getInitials(member)}
                              </div>

                            )}


                            <div className="d-flex flex-column justify-content-center ms-3">

                              <h6 className="mb-0 text-sm">
                                {member.full_name}
                              </h6>

                              <p className="text-xs text-secondary mb-0">
                                {member.employee_id}
                              </p>

                            </div>

                          </div>

                        </td>


                        {/* Type */}

                        <td>

                          <span
                            className={`badge ${
                              member.staff_type ===
                              "teacher"
                                ? "bg-gradient-info"
                                : "bg-gradient-warning"
                            }`}
                          >
                            {member.staff_type_display ||
                              (member.staff_type ===
                              "teacher"
                                ? "Teacher"
                                : "Non-Teaching")}
                          </span>

                        </td>


                        {/* Department */}

                        <td>

                          <p className="text-sm font-weight-bold mb-0">
                            {member.department ||
                              "-"}
                          </p>

                        </td>


                        {/* Designation */}

                        <td>

                          <p className="text-sm mb-0">
                            {member.designation ||
                              "-"}
                          </p>

                        </td>


                        {/* Contact */}

                        <td>

                          <p className="text-sm mb-0">
                            {member.phone ||
                              "-"}
                          </p>

                          <p className="text-xs text-secondary mb-0">
                            {member.email ||
                              ""}
                          </p>

                        </td>


                        {/* Employment */}

                        <td>

                          <p className="text-sm mb-0">
                            {member.employment_type_display ||
                              member.employment_type ||
                              "-"}
                          </p>

                          <p className="text-xs text-secondary mb-0">
                            {formatDate(
                              member.joining_date
                            )}
                          </p>

                        </td>


                        {/* Status */}

                        <td>

                          <span
                            className={`badge ${
                              member.status ===
                              "active"
                                ? "bg-gradient-success"
                                : member.status ===
                                  "resigned"
                                ? "bg-gradient-warning"
                                : member.status ===
                                  "terminated"
                                ? "bg-gradient-danger"
                                : "bg-gradient-secondary"
                            }`}
                          >
                            {member.status_display ||
                              member.status}
                          </span>

                        </td>


                        {/* Actions */}

                        <td className="text-end pe-3">

                          <div className="dropdown">

                            <button
                              type="button"
                              className="btn btn-link text-secondary mb-0 p-2"
                              data-bs-toggle="dropdown"
                              aria-expanded="false"
                            >
                              <i className="ni ni-bold-down"></i>
                            </button>


                            <ul className="dropdown-menu dropdown-menu-end">

                              <li>

                                <button
                                  type="button"
                                  className="dropdown-item"
                                  onClick={() =>
                                    setViewStaff(
                                      member
                                    )
                                  }
                                >
                                  <i className="ni ni-single-copy-04 me-2"></i>
                                  View Details
                                </button>

                              </li>


                              <li>

                                <button
                                  type="button"
                                  className="dropdown-item"
                                  onClick={() =>
                                    handleEdit(
                                      member
                                    )
                                  }
                                >
                                  <i className="ni ni-ruler-pencil me-2"></i>
                                  Edit
                                </button>

                              </li>


                              <li>
                                <hr className="dropdown-divider" />
                              </li>


                              <li>

                                <button
                                  type="button"
                                  className="dropdown-item text-danger"
                                  onClick={() =>
                                    setDeleteStaffMember(
                                      member
                                    )
                                  }
                                >
                                  <i className="ni ni-fat-remove me-2"></i>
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

        </div>


        {/* =================================================
            PAGINATION
        ================================================== */}

        {!loading &&
          paginatedStaff.length > 0 && (

            <div className="card-footer d-flex flex-wrap justify-content-between align-items-center gap-3">

              <p className="text-sm text-secondary mb-0">

                Showing{" "}

                <strong>
                  {(page - 1) *
                    pageSize +
                    1}
                </strong>

                {" "}to{" "}

                <strong>
                  {Math.min(
                    page * pageSize,
                    staff.length
                  )}
                </strong>

                {" "}of{" "}

                <strong>
                  {staff.length}
                </strong>

              </p>


              <nav>

                <ul className="pagination mb-0">

                  <li
                    className={`page-item ${
                      page === 1
                        ? "disabled"
                        : ""
                    }`}
                  >

                    <button
                      type="button"
                      className="page-link"
                      onClick={() =>
                        changePage(
                          page - 1
                        )
                      }
                      disabled={
                        page === 1
                      }
                    >
                      <i className="ni ni-bold-left"></i>
                    </button>

                  </li>


                  {Array.from(
                    {
                      length: totalPages,
                    },
                    (_, index) => (
                      <li
                        key={index + 1}
                        className={`page-item ${
                          page ===
                          index + 1
                            ? "active"
                            : ""
                        }`}
                      >

                        <button
                          type="button"
                          className="page-link"
                          onClick={() =>
                            changePage(
                              index + 1
                            )
                          }
                        >
                          {index + 1}
                        </button>

                      </li>
                    )
                  )}


                  <li
                    className={`page-item ${
                      page ===
                      totalPages
                        ? "disabled"
                        : ""
                    }`}
                  >

                    <button
                      type="button"
                      className="page-link"
                      onClick={() =>
                        changePage(
                          page + 1
                        )
                      }
                      disabled={
                        page ===
                        totalPages
                      }
                    >
                      <i className="ni ni-bold-right"></i>
                    </button>

                  </li>

                </ul>

              </nav>

            </div>

          )}

      </div>


      {/* =================================================
          MODALS
      ================================================== */}

      <StaffModal
        open={showModal}
        editing={editing}
        form={form}
        setForm={setForm}
        onClose={() => {
          if (!saving) {
            setShowModal(false);
          }
        }}
        onSubmit={handleSubmit}
        saving={saving}
        error={formError}
        photoPreview={photoPreview}
        onPhotoChange={handlePhotoChange}
      />


      <ViewStaffModal
        staff={viewStaff}
        onClose={() =>
          setViewStaff(null)
        }
      />


      <DeleteStaffModal
        staff={deleteStaffMember}
        onClose={() =>
          !deleting &&
          setDeleteStaffMember(null)
        }
        onConfirm={handleDelete}
        deleting={deleting}
      />

    </div>
  );
}


export default Staff;