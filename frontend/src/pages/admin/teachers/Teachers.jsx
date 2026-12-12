import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { createPortal } from "react-dom";

import {
  createStaff,
  deleteStaff,
  getStaff,
  updateStaff,
} from "../../../services/staff";

import "./Teachers.css";


/* =========================================================
   INITIAL FORM
========================================================= */

const initialForm = {
  first_name: "",
  last_name: "",
  staff_type: "teacher",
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


const getInitials = (teacher) => {
  const first =
    teacher?.first_name?.charAt(0) || "";

  const last =
    teacher?.last_name?.charAt(0) || "";

  return (
    `${first}${last}`.toUpperCase() || "T"
  );
};


const getStatusClass = (status) => {
  switch (status) {
    case "active":
      return "status-active";

    case "inactive":
      return "status-inactive";

    case "resigned":
      return "status-resigned";

    case "terminated":
      return "status-terminated";

    default:
      return "status-inactive";
  }
};


/* =========================================================
   PHOTO AVATAR
========================================================= */

function TeacherAvatar({
  teacher,
  size = "medium",
}) {
  if (teacher?.photo_url) {
    return (
      <img
        src={teacher.photo_url}
        alt={teacher.full_name || "Teacher"}
        className={`teacher-avatar teacher-avatar-${size}`}
      />
    );
  }

  return (
    <div
      className={`teacher-avatar teacher-avatar-${size} teacher-avatar-placeholder`}
    >
      {getInitials(teacher)}
    </div>
  );
}


/* =========================================================
   STAT CARD
========================================================= */

function StatCard({
  title,
  value,
  subtitle,
  icon,
  gradient,
}) {
  return (
    <div className="col-xl-3 col-md-6">

      <div className="teacher-stat-card">

        <div className="teacher-stat-content">

          <div>

            <p className="teacher-stat-title">
              {title}
            </p>

            <h3 className="teacher-stat-value">
              {value}
            </h3>

            <p className="teacher-stat-subtitle">
              {subtitle}
            </p>

          </div>

          <div
            className={`teacher-stat-icon bg-gradient-${gradient}`}
          >
            <i className={`ni ${icon}`}></i>
          </div>

        </div>

      </div>

    </div>
  );
}


/* =========================================================
   FORM FIELD
========================================================= */

function FieldLabel({
  children,
  required = false,
}) {
  return (
    <label className="teacher-form-label">
      {children}

      {required && (
        <span className="text-danger ms-1">
          *
        </span>
      )}
    </label>
  );
}


/* =========================================================
   TEACHER FORM MODAL
========================================================= */

function TeacherModal({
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
      if (
        event.key === "Escape" &&
        !saving
      ) {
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
  }, [
    open,
    saving,
    onClose,
  ]);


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
      className="teacher-modal-overlay"
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget &&
          !saving
        ) {
          onClose();
        }
      }}
    >

      <div className="teacher-form-modal">

        {/* =================================================
            MODAL HEADER
        ================================================== */}

        <div className="teacher-form-header">

          <div className="d-flex align-items-center gap-3">

            <div className="teacher-modal-icon">
              <i className="ni ni-hat-3"></i>
            </div>

            <div>

              <h5 className="mb-1">
                {editing
                  ? "Edit Teacher"
                  : "Add New Teacher"}
              </h5>

              <p className="mb-0 text-sm">
                {editing
                  ? "Update teacher profile and employment information."
                  : "Create a complete teacher profile for your school."}
              </p>

            </div>

          </div>


          <button
            type="button"
            className="teacher-modal-close"
            onClick={onClose}
            disabled={saving}
          >
            <i className="ni ni-fat-remove"></i>
          </button>

        </div>


        {/* =================================================
            FORM BODY
        ================================================== */}

        <form
          onSubmit={onSubmit}
          className="teacher-form"
        >

          <div className="teacher-form-body">

            {error && (
              <div className="teacher-form-alert">

                <i className="ni ni-fat-remove"></i>

                <div>
                  <strong>
                    Unable to save teacher
                  </strong>

                  <p className="mb-0 text-sm">
                    {error}
                  </p>
                </div>

              </div>
            )}


            {/* =================================================
                PERSONAL INFORMATION
            ================================================== */}

            <FormSection
              icon="ni-single-02"
              title="Personal Information"
              description="Basic identity and profile information"
            >

              <div className="row g-3">

                <div className="col-md-4">

                  <FieldLabel required>
                    First Name
                  </FieldLabel>

                  <input
                    type="text"
                    name="first_name"
                    className="form-control"
                    placeholder="Enter first name"
                    value={form.first_name}
                    onChange={handleChange}
                    required
                  />

                </div>


                <div className="col-md-4">

                  <FieldLabel>
                    Last Name
                  </FieldLabel>

                  <input
                    type="text"
                    name="last_name"
                    className="form-control"
                    placeholder="Enter last name"
                    value={form.last_name}
                    onChange={handleChange}
                  />

                </div>


                <div className="col-md-4">

                  <FieldLabel>
                    Gender
                  </FieldLabel>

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

                  <FieldLabel>
                    Date of Birth
                  </FieldLabel>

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

                <div className="col-md-8">

                  <FieldLabel>
                    Profile Photo
                  </FieldLabel>

                  <div className="teacher-photo-upload">

                    <TeacherAvatar
                      teacher={{
                        first_name:
                          form.first_name,
                        last_name:
                          form.last_name,
                        photo_url:
                          photoPreview,
                      }}
                      size="large"
                    />

                    <div className="teacher-photo-input">

                      <input
                        type="file"
                        className="form-control"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={onPhotoChange}
                      />

                      <small>
                        JPG, PNG or WEBP • Maximum 2 MB
                      </small>

                    </div>

                  </div>

                </div>

              </div>

            </FormSection>


            {/* =================================================
                CONTACT INFORMATION
            ================================================== */}

            <FormSection
              icon="ni-mobile-button"
              title="Contact Information"
              description="Phone and email details"
            >

              <div className="row g-3">

                <div className="col-md-4">

                  <FieldLabel required>
                    Phone
                  </FieldLabel>

                  <input
                    type="tel"
                    name="phone"
                    className="form-control"
                    placeholder="Enter phone number"
                    value={form.phone}
                    onChange={handleChange}
                    required
                  />

                </div>


                <div className="col-md-4">

                  <FieldLabel>
                    Alternate Phone
                  </FieldLabel>

                  <input
                    type="tel"
                    name="alternate_phone"
                    className="form-control"
                    placeholder="Alternate number"
                    value={form.alternate_phone}
                    onChange={handleChange}
                  />

                </div>


                <div className="col-md-4">

                  <FieldLabel>
                    Email
                  </FieldLabel>

                  <input
                    type="email"
                    name="email"
                    className="form-control"
                    placeholder="teacher@example.com"
                    value={form.email}
                    onChange={handleChange}
                  />

                </div>

              </div>

            </FormSection>


            {/* =================================================
                TEACHING INFORMATION
            ================================================== */}

            <FormSection
              icon="ni-hat-3"
              title="Teaching Information"
              description="Academic role and employment details"
            >

              <div className="row g-3">

                <div className="col-md-6">

                  <FieldLabel>
                    Qualification
                  </FieldLabel>

                  <input
                    type="text"
                    name="qualification"
                    className="form-control"
                    placeholder="e.g. M.Sc, B.Ed"
                    value={form.qualification}
                    onChange={handleChange}
                  />

                </div>


                <div className="col-md-6">

                  <FieldLabel>
                    Specialization / Subject
                  </FieldLabel>

                  <input
                    type="text"
                    name="specialization"
                    className="form-control"
                    placeholder="e.g. Mathematics"
                    value={form.specialization}
                    onChange={handleChange}
                  />

                </div>


                <div className="col-md-4">

                  <FieldLabel>
                    Department
                  </FieldLabel>

                  <input
                    type="text"
                    name="department"
                    className="form-control"
                    placeholder="e.g. Science"
                    value={form.department}
                    onChange={handleChange}
                  />

                </div>


                <div className="col-md-4">

                  <FieldLabel>
                    Designation
                  </FieldLabel>

                  <input
                    type="text"
                    name="designation"
                    className="form-control"
                    placeholder="e.g. Senior Teacher"
                    value={form.designation}
                    onChange={handleChange}
                  />

                </div>


                <div className="col-md-4">

                  <FieldLabel>
                    Employment Type
                  </FieldLabel>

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

                  <FieldLabel>
                    Joining Date
                  </FieldLabel>

                  <input
                    type="date"
                    name="joining_date"
                    className="form-control"
                    value={form.joining_date}
                    onChange={handleChange}
                  />

                </div>


                <div className="col-md-4">

                  <FieldLabel>
                    Monthly Salary
                  </FieldLabel>

                  <div className="input-group">

                    <span className="input-group-text">
                      ₹
                    </span>

                    <input
                      type="number"
                      name="salary"
                      className="form-control"
                      placeholder="0.00"
                      min="0"
                      step="0.01"
                      value={form.salary}
                      onChange={handleChange}
                    />

                  </div>

                </div>


                <div className="col-md-4">

                  <FieldLabel>
                    Status
                  </FieldLabel>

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

            </FormSection>


            {/* =================================================
                ADDRESS
            ================================================== */}

            <FormSection
              icon="ni-pin-3"
              title="Address"
              description="Residential address information"
            >

              <div className="row g-3">

                <div className="col-12">

                  <FieldLabel>
                    Address
                  </FieldLabel>

                  <textarea
                    name="address"
                    className="form-control"
                    rows="3"
                    placeholder="Enter complete address"
                    value={form.address}
                    onChange={handleChange}
                  />

                </div>


                <div className="col-md-3">

                  <FieldLabel>
                    City
                  </FieldLabel>

                  <input
                    type="text"
                    name="city"
                    className="form-control"
                    placeholder="City"
                    value={form.city}
                    onChange={handleChange}
                  />

                </div>


                <div className="col-md-3">

                  <FieldLabel>
                    State
                  </FieldLabel>

                  <input
                    type="text"
                    name="state"
                    className="form-control"
                    placeholder="State"
                    value={form.state}
                    onChange={handleChange}
                  />

                </div>


                <div className="col-md-3">

                  <FieldLabel>
                    Pincode
                  </FieldLabel>

                  <input
                    type="text"
                    name="pincode"
                    className="form-control"
                    placeholder="Pincode"
                    maxLength="10"
                    value={form.pincode}
                    onChange={handleChange}
                  />

                </div>


                <div className="col-md-3">

                  <FieldLabel>
                    Country
                  </FieldLabel>

                  <input
                    type="text"
                    name="country"
                    className="form-control"
                    value={form.country}
                    onChange={handleChange}
                  />

                </div>

              </div>

            </FormSection>


            {/* =================================================
                EMERGENCY CONTACT
            ================================================== */}

            <FormSection
              icon="ni-support-16"
              title="Emergency Contact"
              description="Emergency contact person details"
            >

              <div className="row g-3">

                <div className="col-md-4">

                  <FieldLabel>
                    Contact Name
                  </FieldLabel>

                  <input
                    type="text"
                    name="emergency_contact_name"
                    className="form-control"
                    placeholder="Full name"
                    value={
                      form.emergency_contact_name
                    }
                    onChange={handleChange}
                  />

                </div>


                <div className="col-md-4">

                  <FieldLabel>
                    Relation
                  </FieldLabel>

                  <input
                    type="text"
                    name="emergency_contact_relation"
                    className="form-control"
                    placeholder="e.g. Father, Mother"
                    value={
                      form.emergency_contact_relation
                    }
                    onChange={handleChange}
                  />

                </div>


                <div className="col-md-4">

                  <FieldLabel>
                    Phone
                  </FieldLabel>

                  <input
                    type="tel"
                    name="emergency_contact_phone"
                    className="form-control"
                    placeholder="Emergency number"
                    value={
                      form.emergency_contact_phone
                    }
                    onChange={handleChange}
                  />

                </div>

              </div>

            </FormSection>


            {/* =================================================
                REMARKS
            ================================================== */}

            <FormSection
              icon="ni-align-left-2"
              title="Additional Information"
              description="Optional notes about this teacher"
            >

              <textarea
                name="remarks"
                className="form-control"
                rows="4"
                placeholder="Add any additional notes..."
                value={form.remarks}
                onChange={handleChange}
              />

            </FormSection>

          </div>


          {/* =================================================
              FOOTER
          ================================================== */}

          <div className="teacher-form-footer">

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
              className="btn bg-gradient-primary mb-0 px-4"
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
                    ? "Update Teacher"
                    : "Save Teacher"}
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
   FORM SECTION
========================================================= */

function FormSection({
  icon,
  title,
  description,
  children,
}) {
  return (
    <section className="teacher-form-section">

      <div className="teacher-section-header">

        <div className="teacher-section-icon">
          <i className={`ni ${icon}`}></i>
        </div>

        <div>

          <h6 className="mb-1">
            {title}
          </h6>

          <p className="mb-0 text-xs text-secondary">
            {description}
          </p>

        </div>

      </div>

      <div className="teacher-section-content">
        {children}
      </div>

    </section>
  );
}


/* =========================================================
   VIEW TEACHER MODAL
========================================================= */

function ViewTeacherModal({
  teacher,
  onClose,
  onEdit,
}) {
  useEffect(() => {
    if (!teacher) return;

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
  }, [
    teacher,
    onClose,
  ]);


  if (!teacher) {
    return null;
  }


  return createPortal(
    <div
      className="teacher-modal-overlay"
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget
        ) {
          onClose();
        }
      }}
    >

      <div className="teacher-view-modal">

        {/* =================================================
            PROFILE HEADER
        ================================================== */}

        <div className="teacher-profile-header">

          <div className="teacher-profile-main">

            <TeacherAvatar
              teacher={teacher}
              size="xlarge"
            />

            <div>

              <span className="teacher-profile-label">
                TEACHER PROFILE
              </span>

              <h4 className="mb-1">
                {teacher.full_name}
              </h4>

              <p className="mb-2 text-sm">
                {teacher.employee_id}
              </p>

              <div className="d-flex flex-wrap gap-2">

                <span
                  className={`teacher-status ${getStatusClass(
                    teacher.status
                  )}`}
                >
                  {teacher.status_display ||
                    teacher.status}
                </span>

                {teacher.designation && (
                  <span className="teacher-profile-badge">
                    {teacher.designation}
                  </span>
                )}

              </div>

            </div>

          </div>


          <button
            type="button"
            className="teacher-modal-close"
            onClick={onClose}
          >
            <i className="ni ni-fat-remove"></i>
          </button>

        </div>


        {/* =================================================
            PROFILE BODY
        ================================================== */}

        <div className="teacher-view-body">

          <div className="row g-4">

            {/* TEACHING */}

            <div className="col-lg-6">

              <InfoCard
                icon="ni-hat-3"
                title="Teaching Profile"
              >

                <DetailRow
                  label="Department"
                  value={teacher.department}
                />

                <DetailRow
                  label="Specialization"
                  value={teacher.specialization}
                />

                <DetailRow
                  label="Qualification"
                  value={teacher.qualification}
                />

                <DetailRow
                  label="Designation"
                  value={teacher.designation}
                />

                <DetailRow
                  label="Employment"
                  value={
                    teacher.employment_type_display ||
                    teacher.employment_type
                  }
                />

                <DetailRow
                  label="Joining Date"
                  value={formatDate(
                    teacher.joining_date
                  )}
                />

                <DetailRow
                  label="Monthly Salary"
                  value={formatSalary(
                    teacher.salary
                  )}
                />

              </InfoCard>

            </div>


            {/* PERSONAL */}

            <div className="col-lg-6">

              <InfoCard
                icon="ni-single-02"
                title="Personal Information"
              >

                <DetailRow
                  label="Gender"
                  value={
                    teacher.gender_display ||
                    teacher.gender
                  }
                />

                <DetailRow
                  label="Date of Birth"
                  value={formatDate(
                    teacher.date_of_birth
                  )}
                />

                <DetailRow
                  label="Phone"
                  value={teacher.phone}
                />

                <DetailRow
                  label="Alternate Phone"
                  value={
                    teacher.alternate_phone
                  }
                />

                <DetailRow
                  label="Email"
                  value={teacher.email}
                />

              </InfoCard>

            </div>


            {/* ADDRESS */}

            <div className="col-lg-6">

              <InfoCard
                icon="ni-pin-3"
                title="Address"
              >

                <p className="teacher-address">
                  {teacher.address || "-"}
                </p>

                <DetailRow
                  label="City"
                  value={teacher.city}
                />

                <DetailRow
                  label="State"
                  value={teacher.state}
                />

                <DetailRow
                  label="Pincode"
                  value={teacher.pincode}
                />

                <DetailRow
                  label="Country"
                  value={teacher.country}
                />

              </InfoCard>

            </div>


            {/* EMERGENCY */}

            <div className="col-lg-6">

              <InfoCard
                icon="ni-support-16"
                title="Emergency Contact"
              >

                <DetailRow
                  label="Name"
                  value={
                    teacher.emergency_contact_name
                  }
                />

                <DetailRow
                  label="Relation"
                  value={
                    teacher.emergency_contact_relation
                  }
                />

                <DetailRow
                  label="Phone"
                  value={
                    teacher.emergency_contact_phone
                  }
                />

              </InfoCard>

            </div>


            {/* REMARKS */}

            {teacher.remarks && (
              <div className="col-12">

                <InfoCard
                  icon="ni-align-left-2"
                  title="Remarks"
                >

                  <p className="teacher-address mb-0">
                    {teacher.remarks}
                  </p>

                </InfoCard>

              </div>
            )}

          </div>

        </div>


        {/* FOOTER */}

        <div className="teacher-view-footer">

          <button
            type="button"
            className="btn btn-light mb-0"
            onClick={onClose}
          >
            Close
          </button>

          <button
            type="button"
            className="btn bg-gradient-primary mb-0"
            onClick={() => {
              onClose();
              onEdit(teacher);
            }}
          >
            <i className="ni ni-ruler-pencil me-2"></i>
            Edit Teacher
          </button>

        </div>

      </div>

    </div>,
    document.body
  );
}


/* =========================================================
   INFO CARD
========================================================= */

function InfoCard({
  icon,
  title,
  children,
}) {
  return (
    <div className="teacher-info-card">

      <div className="teacher-info-card-header">

        <div className="teacher-info-card-icon">
          <i className={`ni ${icon}`}></i>
        </div>

        <h6 className="mb-0">
          {title}
        </h6>

      </div>

      <div className="teacher-info-card-body">
        {children}
      </div>

    </div>
  );
}


/* =========================================================
   DETAIL ROW
========================================================= */

function DetailRow({
  label,
  value,
}) {
  return (
    <div className="teacher-detail-row">

      <span>
        {label}
      </span>

      <strong>
        {value || "-"}
      </strong>

    </div>
  );
}


/* =========================================================
   DELETE MODAL
========================================================= */

function DeleteTeacherModal({
  teacher,
  onClose,
  onConfirm,
  deleting,
}) {
  if (!teacher) {
    return null;
  }


  return createPortal(
    <div
      className="teacher-modal-overlay"
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget &&
          !deleting
        ) {
          onClose();
        }
      }}
    >

      <div className="teacher-delete-modal">

        <div className="teacher-delete-icon">
          <i className="ni ni-fat-remove"></i>
        </div>

        <h5>
          Delete Teacher?
        </h5>

        <p className="text-sm text-secondary">
          Are you sure you want to permanently
          delete
          <strong className="mx-1">
            {teacher.full_name}
          </strong>
          ?
        </p>

        <p className="text-xs text-secondary">
          This action cannot be undone.
        </p>


        <div className="teacher-delete-actions">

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
                Delete Teacher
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
   MAIN PAGE
========================================================= */

function Teachers() {

  const [teachers, setTeachers] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [search, setSearch] =
    useState("");

  const [status, setStatus] =
    useState("");

  const [employmentType, setEmploymentType] =
    useState("");

  const [department, setDepartment] =
    useState("");

  const [page, setPage] =
    useState(1);

  const pageSize = 10;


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

  const [photoFile, setPhotoFile] =
    useState(null);

  const [photoPreview, setPhotoPreview] =
    useState("");

  const [viewTeacher, setViewTeacher] =
    useState(null);

  const [deleteTeacher, setDeleteTeacher] =
    useState(null);

  const [deleting, setDeleting] =
    useState(false);


  /* =====================================================
     LOAD TEACHERS
  ===================================================== */

  const loadTeachers = useCallback(
    async () => {

      setLoading(true);
      setError("");

      try {

        const response =
          await getStaff({
            staff_type: "teacher",
            search:
              search || undefined,
            status:
              status || undefined,
            employment_type:
              employmentType || undefined,
            department:
              department || undefined,
          });


        const data =
          Array.isArray(response)
            ? response
            : response?.results || [];


        setTeachers(data);
        setPage(1);

      } catch (err) {

        console.error(
          "Failed to load teachers:",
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
      status,
      employmentType,
      department,
    ]
  );


  useEffect(() => {
    loadTeachers();
  }, [loadTeachers]);


  /* =====================================================
     SUMMARY
  ===================================================== */

  const summary = useMemo(() => {

    const total =
      teachers.length;

    const active =
      teachers.filter(
        (teacher) =>
          teacher.status === "active"
      ).length;

    const inactive =
      teachers.filter(
        (teacher) =>
          teacher.status === "inactive"
      ).length;

    const permanent =
      teachers.filter(
        (teacher) =>
          teacher.employment_type ===
          "permanent"
      ).length;

    return {
      total,
      active,
      inactive,
      permanent,
    };

  }, [teachers]);


  /* =====================================================
     PAGINATION
  ===================================================== */

  const totalPages =
    Math.max(
      1,
      Math.ceil(
        teachers.length /
          pageSize
      )
    );


  const paginatedTeachers =
    useMemo(() => {

      const start =
        (page - 1) *
        pageSize;

      return teachers.slice(
        start,
        start + pageSize
      );

    }, [
      teachers,
      page,
    ]);


  /* =====================================================
     ADD
  ===================================================== */

  const handleAdd = () => {

    setEditing(null);

    setForm({
      ...initialForm,
      staff_type: "teacher",
    });

    setPhotoFile(null);
    setPhotoPreview("");

    setFormError("");
    setShowModal(true);
  };


  /* =====================================================
     EDIT
  ===================================================== */

  const handleEdit = (teacher) => {

    setEditing(teacher);

    setForm({

      first_name:
        teacher.first_name || "",

      last_name:
        teacher.last_name || "",

      staff_type: "teacher",

      gender:
        teacher.gender || "",

      date_of_birth:
        teacher.date_of_birth || "",

      phone:
        teacher.phone || "",

      alternate_phone:
        teacher.alternate_phone || "",

      email:
        teacher.email || "",

      qualification:
        teacher.qualification || "",

      specialization:
        teacher.specialization || "",

      department:
        teacher.department || "",

      designation:
        teacher.designation || "",

      employment_type:
        teacher.employment_type ||
        "permanent",

      joining_date:
        teacher.joining_date || "",

      salary:
        teacher.salary ?? "",

      address:
        teacher.address || "",

      city:
        teacher.city || "",

      state:
        teacher.state || "",

      pincode:
        teacher.pincode || "",

      country:
        teacher.country || "India",

      emergency_contact_name:
        teacher.emergency_contact_name || "",

      emergency_contact_relation:
        teacher.emergency_contact_relation ||
        "",

      emergency_contact_phone:
        teacher.emergency_contact_phone || "",

      status:
        teacher.status || "active",

      remarks:
        teacher.remarks || "",
    });

    setPhotoFile(null);

    setPhotoPreview(
      teacher.photo_url || ""
    );

    setFormError("");
    setShowModal(true);
  };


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


    if (
      !allowedTypes.includes(
        file.type
      )
    ) {

      setFormError(
        "Only JPG, PNG and WEBP images are allowed."
      );

      event.target.value = "";

      return;
    }


    if (
      file.size >
      2 * 1024 * 1024
    ) {

      setFormError(
        "Photo size must be less than 2 MB."
      );

      event.target.value = "";

      return;
    }


    setFormError("");

    setPhotoFile(file);


    const reader =
      new FileReader();

    reader.onloadend = () => {

      setPhotoPreview(
        reader.result
      );

    };

    reader.readAsDataURL(file);
  };


  /* =====================================================
     SUBMIT
  ===================================================== */

  const handleSubmit = async (
    event
  ) => {

    event.preventDefault();

    setSaving(true);
    setFormError("");

    try {

      const payload =
        new FormData();


      Object.entries(form).forEach(
        ([key, value]) => {

          payload.append(
            key,
            value ?? ""
          );

        }
      );


      payload.set(
        "staff_type",
        "teacher"
      );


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

      await loadTeachers();

    } catch (err) {

      console.error(
        "Failed to save teacher:",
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

    if (!deleteTeacher) {
      return;
    }

    setDeleting(true);
    setError("");

    try {

      await deleteStaff(
        deleteTeacher.id
      );

      setDeleteTeacher(null);

      await loadTeachers();

    } catch (err) {

      console.error(
        "Failed to delete teacher:",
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
     RESET FILTERS
  ===================================================== */

  const resetFilters = () => {

    setSearch("");
    setStatus("");
    setEmploymentType("");
    setDepartment("");
    setPage(1);
  };


  const hasFilters =
    search ||
    status ||
    employmentType ||
    department;


  /* =====================================================
     PAGINATION
  ===================================================== */

  const changePage = (
    nextPage
  ) => {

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
    <div className="teachers-page">

      {/* =================================================
          PAGE HEADER
      ================================================== */}

      <div className="teacher-page-header">

        <div>

          <div className="teacher-breadcrumb">
            Teachers & Staff
            <i className="ni ni-bold-right"></i>
            Teachers
          </div>

          <div className="d-flex align-items-center gap-3">

            <div className="teacher-page-title-icon">
              <i className="ni ni-hat-3"></i>
            </div>

            <div>

              <h3 className="teacher-page-title">
                Teachers
              </h3>

              <p className="teacher-page-subtitle">
                Manage teachers, profiles,
                employment and contact information.
              </p>

            </div>

          </div>

        </div>


        <button
          type="button"
          className="btn bg-gradient-primary teacher-add-btn"
          onClick={handleAdd}
        >
          <i className="ni ni-fat-add me-2"></i>
          Add Teacher
        </button>

      </div>


      {/* =================================================
          STATS
      ================================================== */}

      <div className="row g-3 mb-4">

        <StatCard
          title="Total Teachers"
          value={summary.total}
          subtitle="All teaching staff"
          icon="ni-hat-3"
          gradient="primary"
        />

        <StatCard
          title="Active Teachers"
          value={summary.active}
          subtitle="Currently active"
          icon="ni-check-bold"
          gradient="success"
        />

        <StatCard
          title="Inactive Teachers"
          value={summary.inactive}
          subtitle="Currently inactive"
          icon="ni-single-02"
          gradient="warning"
        />

        <StatCard
          title="Permanent"
          value={summary.permanent}
          subtitle="Permanent employees"
          icon="ni-badge"
          gradient="info"
        />

      </div>


      {/* =================================================
          FILTER CARD
      ================================================== */}

      <div className="teacher-filter-card">

        <div className="teacher-filter-header">

          <div>

            <h6 className="mb-1">
              Teacher Directory
            </h6>

            <p className="text-xs text-secondary mb-0">
              Search and filter your teaching staff.
            </p>

          </div>

          {hasFilters && (
            <button
              type="button"
              className="btn btn-sm btn-light mb-0"
              onClick={resetFilters}
            >
              <i className="ni ni-refresh-02 me-1"></i>
              Reset Filters
            </button>
          )}

        </div>


        <div className="row g-3">

          {/* SEARCH */}

          <div className="col-xl-5 col-lg-6">

            <label className="teacher-form-label">
              Search
            </label>

            <div className="teacher-search-box">

              <i className="ni ni-zoom-split-in"></i>

              <input
                type="text"
                placeholder="Search by name, employee ID, phone..."
                value={search}
                onChange={(event) =>
                  setSearch(
                    event.target.value
                  )
                }
              />

              {search && (
                <button
                  type="button"
                  onClick={() =>
                    setSearch("")
                  }
                >
                  <i className="ni ni-fat-remove"></i>
                </button>
              )}

            </div>

          </div>


          {/* STATUS */}

          <div className="col-xl-2 col-lg-3 col-md-6">

            <label className="teacher-form-label">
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


          {/* EMPLOYMENT */}

          <div className="col-xl-2 col-lg-3 col-md-6">

            <label className="teacher-form-label">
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
                All Types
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


          {/* DEPARTMENT */}

          <div className="col-xl-3 col-lg-6 col-md-6">

            <label className="teacher-form-label">
              Department
            </label>

            <input
              type="text"
              className="form-control"
              placeholder="e.g. Science"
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


      {/* =================================================
          ERROR
      ================================================== */}

      {error && (
        <div className="teacher-page-alert">

          <i className="ni ni-fat-remove"></i>

          <div>
            {error}
          </div>

          <button
            type="button"
            onClick={() => setError("")}
          >
            <i className="ni ni-fat-remove"></i>
          </button>

        </div>
      )}


      {/* =================================================
          TABLE CARD
      ================================================== */}

      <div className="teacher-table-card">

        <div className="teacher-table-header">

          <div>

            <h6 className="mb-1">
              All Teachers
            </h6>

            <p className="text-xs text-secondary mb-0">
              {teachers.length} teacher
              {teachers.length !== 1
                ? "s"
                : ""}{" "}
              found
            </p>

          </div>


          <button
            type="button"
            className="teacher-refresh-btn"
            onClick={loadTeachers}
            disabled={loading}
          >

            <i className="ni ni-refresh-02"></i>

            Refresh

          </button>

        </div>


        {/* =================================================
            TABLE
        ================================================== */}

        {loading ? (

          <div className="teacher-loading">

            <div className="teacher-loading-spinner">
              <span className="spinner-border"></span>
            </div>

            <h6>
              Loading Teachers
            </h6>

            <p className="text-sm text-secondary mb-0">
              Please wait while teacher records are loading...
            </p>

          </div>

        ) : paginatedTeachers.length === 0 ? (

          <div className="teacher-empty">

            <div className="teacher-empty-icon">
              <i className="ni ni-hat-3"></i>
            </div>

            <h5>
              No Teachers Found
            </h5>

            <p className="text-sm text-secondary">
              {hasFilters
                ? "Try changing your search or filter criteria."
                : "Start by adding your first teacher."}
            </p>

            {hasFilters ? (
              <button
                type="button"
                className="btn btn-light btn-sm mb-0"
                onClick={resetFilters}
              >
                Clear Filters
              </button>
            ) : (
              <button
                type="button"
                className="btn bg-gradient-primary btn-sm mb-0"
                onClick={handleAdd}
              >
                <i className="ni ni-fat-add me-1"></i>
                Add Teacher
              </button>
            )}

          </div>

        ) : (

          <div className="table-responsive">

            <table className="teacher-table">

              <thead>

                <tr>

                  <th>
                    Teacher
                  </th>

                  <th>
                    Department
                  </th>

                  <th>
                    Subject
                  </th>

                  <th>
                    Designation
                  </th>

                  <th>
                    Contact
                  </th>

                  <th>
                    Employment
                  </th>

                  <th>
                    Status
                  </th>

                  <th className="text-end">
                    Action
                  </th>

                </tr>

              </thead>


              <tbody>

                {paginatedTeachers.map(
                  (teacher) => (

                    <tr
                      key={teacher.id}
                    >

                      {/* TEACHER */}

                      <td>

                        <div className="teacher-person">

                          <TeacherAvatar
                            teacher={teacher}
                            size="medium"
                          />

                          <div>

                            <h6>
                              {teacher.full_name}
                            </h6>

                            <p>
                              {teacher.employee_id}
                            </p>

                          </div>

                        </div>

                      </td>


                      {/* DEPARTMENT */}

                      <td>

                        <span className="teacher-table-main">
                          {teacher.department ||
                            "—"}
                        </span>

                      </td>


                      {/* SUBJECT */}

                      <td>

                        <span className="teacher-table-main">
                          {teacher.specialization ||
                            "—"}
                        </span>

                      </td>


                      {/* DESIGNATION */}

                      <td>

                        <span className="teacher-table-main">
                          {teacher.designation ||
                            "—"}
                        </span>

                      </td>


                      {/* CONTACT */}

                      <td>

                        <span className="teacher-table-main">
                          {teacher.phone ||
                            "—"}
                        </span>

                        {teacher.email && (
                          <small>
                            {teacher.email}
                          </small>
                        )}

                      </td>


                      {/* EMPLOYMENT */}

                      <td>

                        <span className="teacher-table-main">
                          {teacher.employment_type_display ||
                            teacher.employment_type ||
                            "—"}
                        </span>

                        <small>
                          Joined{" "}
                          {formatDate(
                            teacher.joining_date
                          )}
                        </small>

                      </td>


                      {/* STATUS */}

                      <td>

                        <span
                          className={`teacher-status ${getStatusClass(
                            teacher.status
                          )}`}
                        >
                          <span></span>

                          {teacher.status_display ||
                            teacher.status}
                        </span>

                      </td>


                      {/* ACTION */}

                      <td>

                        <div className="teacher-actions">

                          <button
                            type="button"
                            title="View"
                            onClick={() =>
                              setViewTeacher(
                                teacher
                              )
                            }
                          >
                            <i className="ni ni-single-copy-04"></i>
                          </button>

                          <button
                            type="button"
                            title="Edit"
                            onClick={() =>
                              handleEdit(
                                teacher
                              )
                            }
                          >
                            <i className="ni ni-ruler-pencil"></i>
                          </button>

                          <button
                            type="button"
                            title="Delete"
                            className="teacher-delete-action"
                            onClick={() =>
                              setDeleteTeacher(
                                teacher
                              )
                            }
                          >
                            <i className="ni ni-fat-remove"></i>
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


        {/* =================================================
            PAGINATION
        ================================================== */}

        {!loading &&
          paginatedTeachers.length > 0 && (

            <div className="teacher-pagination">

              <div className="teacher-pagination-info">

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
                    teachers.length
                  )}
                </strong>

                {" "}of{" "}

                <strong>
                  {teachers.length}
                </strong>

              </div>


              <div className="teacher-pagination-buttons">

                <button
                  type="button"
                  disabled={
                    page === 1
                  }
                  onClick={() =>
                    changePage(
                      page - 1
                    )
                  }
                >
                  <i className="ni ni-bold-left"></i>
                </button>


                {Array.from(
                  {
                    length: totalPages,
                  },
                  (_, index) => {

                    const pageNumber =
                      index + 1;

                    return (
                      <button
                        key={pageNumber}
                        type="button"
                        className={
                          page ===
                          pageNumber
                            ? "active"
                            : ""
                        }
                        onClick={() =>
                          changePage(
                            pageNumber
                          )
                        }
                      >
                        {pageNumber}
                      </button>
                    );

                  }
                )}


                <button
                  type="button"
                  disabled={
                    page ===
                    totalPages
                  }
                  onClick={() =>
                    changePage(
                      page + 1
                    )
                  }
                >
                  <i className="ni ni-bold-right"></i>
                </button>

              </div>

            </div>

          )}

      </div>


      {/* =================================================
          ADD / EDIT
      ================================================== */}

      <TeacherModal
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
        onPhotoChange={
          handlePhotoChange
        }
      />


      {/* =================================================
          VIEW
      ================================================== */}

      <ViewTeacherModal
        teacher={viewTeacher}
        onClose={() =>
          setViewTeacher(null)
        }
        onEdit={handleEdit}
      />


      {/* =================================================
          DELETE
      ================================================== */}

      <DeleteTeacherModal
        teacher={deleteTeacher}
        onClose={() => {
          if (!deleting) {
            setDeleteTeacher(null);
          }
        }}
        onConfirm={handleDelete}
        deleting={deleting}
      />

    </div>
  );
}


export default Teachers;