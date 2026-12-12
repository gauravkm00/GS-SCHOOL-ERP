import { useEffect, useState } from "react";

import {
  getSchoolProfile,
  createSchoolProfile,
  updateSchoolProfile,
} from "../../../services/school";

const initialSchool = {
  schoolName: "",
  schoolCode: "",
  registrationNo: "",
  affiliation: "",
  address: "",
  city: "",
  state: "Bihar",
  pincode: "",
  phone: "",
  email: "",
  website: "",
  principalName: "",
};

function SchoolProfile() {
  const [school, setSchool] = useState(initialSchool);

  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);

  const [profileExists, setProfileExists] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  /* ========================================================
     LOAD SCHOOL PROFILE
  ======================================================== */

  useEffect(() => {
    loadSchoolProfile();
  }, []);

  const loadSchoolProfile = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getSchoolProfile();

      if (response.exists && response.data) {
        const data = response.data;

        setProfileExists(true);

        setSchool({
          schoolName: data.school_name || "",
          schoolCode: data.school_code || "",
          registrationNo:
            data.registration_number || "",
          affiliation: data.affiliation || "",
          address: data.address || "",
          city: data.city || "",
          state: data.state || "Bihar",
          pincode: data.pincode || "",
          phone: data.phone || "",
          email: data.email || "",
          website: data.website || "",
          principalName:
            data.principal_name || "",
        });

        if (data.logo) {
          setLogoPreview(data.logo);
        }
      } else {
        setProfileExists(false);
      }
    } catch (err) {
      setError(
        err?.message ||
          "Unable to load school profile."
      );
    } finally {
      setLoading(false);
    }
  };

  /* ========================================================
     INPUT CHANGE
  ======================================================== */

  const handleChange = (e) => {
    const { name, value } = e.target;

    setSchool((prev) => ({
      ...prev,
      [name]: value,
    }));

    setSaved(false);
    setError("");
  };

  /* ========================================================
     LOGO CHANGE
  ======================================================== */

  const handleLogoChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }

    const maxSize = 2 * 1024 * 1024;

    if (file.size > maxSize) {
      setError("Logo size must be less than 2 MB.");
      return;
    }

    setLogoFile(file);

    const previewUrl = URL.createObjectURL(file);

    setLogoPreview(previewUrl);

    setSaved(false);
    setError("");
  };

  /* ========================================================
     FORM SUBMIT
  ======================================================== */

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setSaved(false);
    setError("");

    const formData = new FormData();

    formData.append(
      "school_name",
      school.schoolName.trim()
    );

    formData.append(
      "school_code",
      school.schoolCode.trim().toUpperCase()
    );

    formData.append(
      "registration_number",
      school.registrationNo.trim()
    );

    formData.append(
      "affiliation",
      school.affiliation.trim()
    );

    formData.append(
      "address",
      school.address.trim()
    );

    formData.append(
      "city",
      school.city.trim()
    );

    formData.append(
      "state",
      school.state.trim()
    );

    formData.append(
      "pincode",
      school.pincode.trim()
    );

    formData.append(
      "phone",
      school.phone.trim()
    );

    formData.append(
      "email",
      school.email.trim()
    );

    formData.append(
      "website",
      school.website.trim()
    );

    formData.append(
      "principal_name",
      school.principalName.trim()
    );

    if (logoFile) {
      formData.append(
        "logo",
        logoFile
      );
    }

    try {
      let response;

      if (profileExists) {
        response =
          await updateSchoolProfile(
            formData
          );
      } else {
        response =
          await createSchoolProfile(
            formData
          );
      }

      if (response.success) {
        setProfileExists(true);
        setSaved(true);

        if (response.data) {
          const data = response.data;

          setSchool({
            schoolName:
              data.school_name || "",
            schoolCode:
              data.school_code || "",
            registrationNo:
              data.registration_number || "",
            affiliation:
              data.affiliation || "",
            address:
              data.address || "",
            city:
              data.city || "",
            state:
              data.state || "Bihar",
            pincode:
              data.pincode || "",
            phone:
              data.phone || "",
            email:
              data.email || "",
            website:
              data.website || "",
            principalName:
              data.principal_name || "",
          });

          if (data.logo) {
            setLogoPreview(data.logo);
          }
        }

        setLogoFile(null);
      }
    } catch (err) {
      setError(
        err?.message ||
          "Unable to save school profile."
      );
    } finally {
      setSaving(false);
    }
  };

  /* ========================================================
     CANCEL / RESET
  ======================================================== */

  const handleCancel = () => {
    loadSchoolProfile();
    setSaved(false);
    setError("");
    setLogoFile(null);
  };

  /* ========================================================
     LOADING
  ======================================================== */

  if (loading) {
    return (
      <div className="container-fluid py-5">
        <div className="card border-0 shadow-sm border-radius-xl">
          <div className="card-body text-center py-5">
            <div
              className="spinner-border text-primary"
              role="status"
            >
              <span className="visually-hidden">
                Loading...
              </span>
            </div>

            <p className="text-sm text-secondary mt-3 mb-0">
              Loading school profile...
            </p>
          </div>
        </div>
      </div>
    );
  }

  /* ========================================================
     PROFILE COMPLETION
  ======================================================== */

  const profileFields = [
    school.schoolName,
    school.schoolCode,
    school.registrationNo,
    school.affiliation,
    school.address,
    school.city,
    school.state,
    school.pincode,
    school.phone,
    school.email,
    school.website,
    school.principalName,
    logoPreview,
  ];

  const completedFields =
    profileFields.filter(
      (field) =>
        field !== null &&
        field !== undefined &&
        String(field).trim() !== ""
    ).length;

  const profileProgress = Math.round(
    (completedFields /
      profileFields.length) *
      100
  );

  return (
    <div className="container-fluid py-2">

      {/* ==================================================
          HEADER
      ================================================== */}

      <div className="row">
        <div className="col-12">
          <div className="d-flex justify-content-between align-items-center mb-4">

            <div>
              <h4 className="font-weight-bolder mb-1">
                School Profile
              </h4>

              <p className="text-sm text-secondary mb-0">
                Manage your school's basic information
                and contact details.
              </p>
            </div>

            <div>
              <span className="badge bg-gradient-success px-3 py-2">
                <i className="bi bi-building me-1"></i>
                School Setup
              </span>
            </div>

          </div>
        </div>
      </div>

      {/* ==================================================
          SUCCESS
      ================================================== */}

      {saved && (
        <div
          className="alert alert-success text-white"
          role="alert"
        >
          <i className="bi bi-check-circle me-2"></i>
          School profile saved successfully.
        </div>
      )}

      {/* ==================================================
          ERROR
      ================================================== */}

      {error && (
        <div
          className="alert alert-danger text-white"
          role="alert"
        >
          <i className="bi bi-exclamation-triangle me-2"></i>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>

        <div className="row">

          {/* ==================================================
              LEFT COLUMN
          ================================================== */}

          <div className="col-lg-8">

            {/* ==================================================
                BASIC INFORMATION
            ================================================== */}

            <div className="card mb-4">

              <div className="card-header pb-0">

                <h6 className="mb-1">
                  <i className="bi bi-building me-2"></i>
                  Basic Information
                </h6>

                <p className="text-sm text-secondary">
                  Enter the basic details of your school.
                </p>

              </div>

              <div className="card-body">

                <div className="row">

                  <div className="col-md-8 mb-3">

                    <label className="form-label">
                      School Name{" "}
                      <span className="text-danger">
                        *
                      </span>
                    </label>

                    <input
                      type="text"
                      name="schoolName"
                      value={school.schoolName}
                      onChange={handleChange}
                      className="form-control"
                      placeholder="Enter school name"
                      required
                    />

                  </div>

                  <div className="col-md-4 mb-3">

                    <label className="form-label">
                      School Code{" "}
                      <span className="text-danger">
                        *
                      </span>
                    </label>

                    <input
                      type="text"
                      name="schoolCode"
                      value={school.schoolCode}
                      onChange={handleChange}
                      className="form-control"
                      placeholder="e.g. GS-001"
                      required
                    />

                  </div>

                  <div className="col-md-6 mb-3">

                    <label className="form-label">
                      Registration Number
                    </label>

                    <input
                      type="text"
                      name="registrationNo"
                      value={
                        school.registrationNo
                      }
                      onChange={handleChange}
                      className="form-control"
                      placeholder="Registration number"
                    />

                  </div>

                  <div className="col-md-6 mb-3">

                    <label className="form-label">
                      Affiliation
                    </label>

                    <input
                      type="text"
                      name="affiliation"
                      value={school.affiliation}
                      onChange={handleChange}
                      className="form-control"
                      placeholder="CBSE / ICSE / BSEB / Other"
                    />

                  </div>

                </div>

              </div>

            </div>


            {/* ==================================================
                CONTACT INFORMATION
            ================================================== */}

            <div className="card mb-4">

              <div className="card-header pb-0">

                <h6 className="mb-1">
                  <i className="bi bi-telephone me-2"></i>
                  Contact Information
                </h6>

                <p className="text-sm text-secondary">
                  School address and communication details.
                </p>

              </div>

              <div className="card-body">

                <div className="row">

                  <div className="col-12 mb-3">

                    <label className="form-label">
                      Address
                    </label>

                    <textarea
                      name="address"
                      value={school.address}
                      onChange={handleChange}
                      className="form-control"
                      rows="3"
                      placeholder="Enter complete school address"
                    />

                  </div>


                  <div className="col-md-4 mb-3">

                    <label className="form-label">
                      City
                    </label>

                    <input
                      type="text"
                      name="city"
                      value={school.city}
                      onChange={handleChange}
                      className="form-control"
                      placeholder="City"
                    />

                  </div>


                  <div className="col-md-4 mb-3">

                    <label className="form-label">
                      State
                    </label>

                    <input
                      type="text"
                      name="state"
                      value={school.state}
                      onChange={handleChange}
                      className="form-control"
                      placeholder="State"
                    />

                  </div>


                  <div className="col-md-4 mb-3">

                    <label className="form-label">
                      Pincode
                    </label>

                    <input
                      type="text"
                      name="pincode"
                      value={school.pincode}
                      onChange={handleChange}
                      className="form-control"
                      placeholder="Pincode"
                      maxLength="6"
                    />

                  </div>


                  <div className="col-md-6 mb-3">

                    <label className="form-label">
                      Phone
                    </label>

                    <input
                      type="tel"
                      name="phone"
                      value={school.phone}
                      onChange={handleChange}
                      className="form-control"
                      placeholder="School phone number"
                    />

                  </div>


                  <div className="col-md-6 mb-3">

                    <label className="form-label">
                      Email
                    </label>

                    <input
                      type="email"
                      name="email"
                      value={school.email}
                      onChange={handleChange}
                      className="form-control"
                      placeholder="school@example.com"
                    />

                  </div>


                  <div className="col-md-6 mb-3">

                    <label className="form-label">
                      Website
                    </label>

                    <input
                      type="url"
                      name="website"
                      value={school.website}
                      onChange={handleChange}
                      className="form-control"
                      placeholder="https://example.com"
                    />

                  </div>


                  <div className="col-md-6 mb-3">

                    <label className="form-label">
                      Principal Name
                    </label>

                    <input
                      type="text"
                      name="principalName"
                      value={
                        school.principalName
                      }
                      onChange={handleChange}
                      className="form-control"
                      placeholder="Principal name"
                    />

                  </div>

                </div>

              </div>

            </div>

          </div>


          {/* ==================================================
              RIGHT COLUMN
          ================================================== */}

          <div className="col-lg-4">

            {/* ==================================================
                LOGO
            ================================================== */}

            <div className="card mb-4">

              <div className="card-header pb-0">

                <h6 className="mb-1">
                  <i className="bi bi-image me-2"></i>
                  School Logo
                </h6>

                <p className="text-sm text-secondary">
                  Upload your school logo.
                </p>

              </div>

              <div className="card-body text-center">

                <div
                  className="border-radius-lg d-flex align-items-center justify-content-center mb-3 mx-auto"
                  style={{
                    width: "180px",
                    height: "180px",
                    background: "#f8f9fa",
                    overflow: "hidden",
                  }}
                >

                  {logoPreview ? (
                    <img
                      src={logoPreview}
                      alt="School Logo"
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "contain",
                      }}
                    />
                  ) : (
                    <div>

                      <i className="bi bi-building fs-1 text-secondary"></i>

                      <p className="text-sm text-secondary mb-0 mt-2">
                        No logo uploaded
                      </p>

                    </div>
                  )}

                </div>


                <label className="btn bg-gradient-primary btn-sm mb-0">

                  <i className="bi bi-upload me-2"></i>
                  Upload Logo

                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleLogoChange}
                    hidden
                  />

                </label>


                <p className="text-xs text-secondary mt-2 mb-0">
                  JPG, PNG or WEBP • Max 2 MB
                </p>

              </div>

            </div>


            {/* ==================================================
                PROFILE STATUS
            ================================================== */}

            <div className="card">

              <div className="card-body">

                <div className="d-flex align-items-center mb-3">

                  <div className="icon icon-shape icon-sm bg-gradient-success shadow text-center border-radius-md me-3">

                    <i className="bi bi-check-lg text-white"></i>

                  </div>

                  <div>

                    <h6 className="mb-0">
                      Profile Status
                    </h6>

                    <p className="text-xs text-secondary mb-0">
                      {profileExists
                        ? "Profile created"
                        : "Basic setup"}
                    </p>

                  </div>

                </div>


                <div className="progress mb-2">

                  <div
                    className="progress-bar bg-gradient-success"
                    role="progressbar"
                    style={{
                      width: `${profileProgress}%`,
                    }}
                  ></div>

                </div>


                <p className="text-xs text-secondary mb-0">
                  {profileProgress}% profile completed.
                </p>

              </div>

            </div>

          </div>

        </div>


        {/* ==================================================
            SAVE BUTTON
        ================================================== */}

        <div className="row">

          <div className="col-12">

            <div className="card">

              <div className="card-body d-flex justify-content-end gap-2">

                <button
                  type="button"
                  className="btn btn-light mb-0"
                  onClick={handleCancel}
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
                      <i className="bi bi-check2-circle me-2"></i>
                      Save School Profile
                    </>
                  )}

                </button>

              </div>

            </div>

          </div>

        </div>

      </form>

    </div>
  );
}

export default SchoolProfile;

