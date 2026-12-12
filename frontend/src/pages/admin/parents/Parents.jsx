import { useEffect, useMemo, useState } from "react";

import {
  createParent,
  deleteParent,
  getParents,
  updateParent,
} from "../../../services/parents";


const initialForm = {
  first_name: "",
  last_name: "",
  gender: "",
  phone: "",
  alternate_phone: "",
  email: "",
  occupation: "",
  organization: "",
  qualification: "",
  address: "",
  city: "",
  state: "",
  country: "India",
  pincode: "",
  emergency_contact_name: "",
  emergency_contact_phone: "",
  remarks: "",
  status: "active",
};


const RELATIONS = [
  {
    value: "father",
    label: "Father",
  },
  {
    value: "mother",
    label: "Mother",
  },
  {
    value: "guardian",
    label: "Guardian",
  },
  {
    value: "grandfather",
    label: "Grandfather",
  },
  {
    value: "grandmother",
    label: "Grandmother",
  },
  {
    value: "uncle",
    label: "Uncle",
  },
  {
    value: "aunt",
    label: "Aunt",
  },
  {
    value: "other",
    label: "Other",
  },
];


function Parents() {
  const [parents, setParents] = useState([]);

  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] =
    useState("");

  const [relationFilter, setRelationFilter] =
    useState("");

  const [page, setPage] = useState(1);

  const [modal, setModal] = useState(null);

  const [selectedParent, setSelectedParent] =
    useState(null);

  const [form, setForm] =
    useState(initialForm);

  const [saving, setSaving] =
    useState(false);

  const [error, setError] =
    useState("");

  const [actionMenu, setActionMenu] =
    useState(null);

  const perPage = 10;


  /* =========================================================
     LOAD PARENTS
  ========================================================= */

  const loadParents = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getParents({
        search: search || undefined,
        status: statusFilter || undefined,
        relation: relationFilter || undefined,
      });

      setParents(
        Array.isArray(data)
          ? data
          : data.results || []
      );

    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
        "Failed to load parents."
      );

    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    const timer = setTimeout(() => {
      loadParents();
    }, 300);

    return () => clearTimeout(timer);
  }, [
    search,
    statusFilter,
    relationFilter,
  ]);


  /* =========================================================
     RESET PAGE
  ========================================================= */

  useEffect(() => {
    setPage(1);
  }, [
    search,
    statusFilter,
    relationFilter,
  ]);


  /* =========================================================
     MODAL BODY SCROLL LOCK
  ========================================================= */

  useEffect(() => {
    if (!modal) {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";

      return;
    }

    const previousBodyOverflow =
      document.body.style.overflow;

    const previousHtmlOverflow =
      document.documentElement.style.overflow;

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    return () => {
      document.body.style.overflow =
        previousBodyOverflow;

      document.documentElement.style.overflow =
        previousHtmlOverflow;
    };
  }, [modal]);


  /* =========================================================
     ESCAPE KEY
  ========================================================= */

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape" && modal) {
        closeModal();
      }
    };

    document.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {
      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, [modal]);


  /* =========================================================
     SUMMARY
  ========================================================= */

  const totalParents = parents.length;

  const activeParents = parents.filter(
    (parent) =>
      parent.status === "active"
  ).length;

  const inactiveParents = parents.filter(
    (parent) =>
      parent.status === "inactive"
  ).length;

  const totalChildren =
    parents.reduce(
      (total, parent) =>
        total +
        (parent.students?.length || 0),
      0
    );


  /* =========================================================
     PAGINATION
  ========================================================= */

  const totalPages = Math.max(
    1,
    Math.ceil(
      parents.length / perPage
    )
  );


  const currentParents = useMemo(() => {
    const start =
      (page - 1) * perPage;

    return parents.slice(
      start,
      start + perPage
    );
  }, [parents, page]);


  /* =========================================================
     MODALS
  ========================================================= */

  const openAdd = () => {
    setForm({
      ...initialForm,
    });

    setSelectedParent(null);
    setActionMenu(null);
    setModal("add");
  };


  const openEdit = (parent) => {
    setSelectedParent(parent);

    setForm({
      first_name:
        parent.first_name || "",

      last_name:
        parent.last_name || "",

      gender:
        parent.gender || "",

      phone:
        parent.phone || "",

      alternate_phone:
        parent.alternate_phone || "",

      email:
        parent.email || "",

      occupation:
        parent.occupation || "",

      organization:
        parent.organization || "",

      qualification:
        parent.qualification || "",

      address:
        parent.address || "",

      city:
        parent.city || "",

      state:
        parent.state || "",

      country:
        parent.country || "India",

      pincode:
        parent.pincode || "",

      emergency_contact_name:
        parent.emergency_contact_name ||
        "",

      emergency_contact_phone:
        parent.emergency_contact_phone ||
        "",

      remarks:
        parent.remarks || "",

      status:
        parent.status || "active",
    });

    setActionMenu(null);
    setModal("edit");
  };


  const openView = (parent) => {
    setSelectedParent(parent);
    setActionMenu(null);
    setModal("view");
  };


  const closeModal = () => {
    if (saving) {
      return;
    }

    setModal(null);
    setSelectedParent(null);
    setActionMenu(null);
  };


  /* =========================================================
     FORM
  ========================================================= */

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


  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);

      if (modal === "add") {
        await createParent(form);
      } else {
        await updateParent(
          selectedParent.id,
          form
        );
      }

      setModal(null);
      setSelectedParent(null);

      await loadParents();

    } catch (err) {
      console.error(err);

      alert(
        err.response?.data?.detail ||
        "Unable to save parent."
      );

    } finally {
      setSaving(false);
    }
  };


  /* =========================================================
     DELETE
  ========================================================= */

  const handleDelete = async (parent) => {
    setActionMenu(null);

    const confirmed =
      window.confirm(
        `Are you sure you want to delete ${parent.full_name}?`
      );

    if (!confirmed) {
      return;
    }

    try {
      await deleteParent(parent.id);

      await loadParents();

    } catch (err) {
      console.error(err);

      alert(
        err.response?.data?.detail ||
        "Unable to delete parent."
      );
    }
  };


  /* =========================================================
     ACTION MENU
  ========================================================= */

  const toggleActionMenu = (id) => {
    setActionMenu(
      actionMenu === id
        ? null
        : id
    );
  };


  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <div className="parents-page">

      {/* =====================================================
          PAGE HEADER
      ===================================================== */}

      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">

        <div>
          <h4 className="font-weight-bolder mb-1">
            Parents & Guardians
          </h4>

          <p className="text-sm text-secondary mb-0">
            Manage parents, guardians and
            student relationships.
          </p>
        </div>


        <button
          type="button"
          className="btn bg-gradient-primary mb-0"
          onClick={openAdd}
        >
          <i className="bi bi-person-plus me-2" />
          Add Parent
        </button>

      </div>


      {/* =====================================================
          SUMMARY CARDS
      ===================================================== */}

      <div className="row">

        <SummaryCard
          title="Total Parents"
          value={totalParents}
          icon="bi bi-people-fill"
        />

        <SummaryCard
          title="Active Parents"
          value={activeParents}
          icon="bi bi-person-check-fill"
        />

        <SummaryCard
          title="Inactive Parents"
          value={inactiveParents}
          icon="bi bi-person-x-fill"
        />

        <SummaryCard
          title="Linked Children"
          value={totalChildren}
          icon="bi bi-mortarboard-fill"
        />

      </div>


      {/* =====================================================
          FILTERS
      ===================================================== */}

      <div className="card mt-2">

        <div className="card-body">

          <div className="row g-3">

            <div className="col-xl-6 col-lg-5">

              <div className="input-group">

                <span className="input-group-text">
                  <i className="bi bi-search" />
                </span>

                <input
                  type="text"
                  className="form-control"
                  placeholder="Search parent, phone, email or student..."
                  value={search}
                  onChange={(event) =>
                    setSearch(
                      event.target.value
                    )
                  }
                />

              </div>

            </div>


            <div className="col-xl-3 col-lg-3">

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

                <option value="active">
                  Active
                </option>

                <option value="inactive">
                  Inactive
                </option>

              </select>

            </div>


            <div className="col-xl-3 col-lg-4">

              <select
                className="form-select"
                value={relationFilter}
                onChange={(event) =>
                  setRelationFilter(
                    event.target.value
                  )
                }
              >

                <option value="">
                  All Relations
                </option>

                {RELATIONS.map(
                  (relation) => (
                    <option
                      key={
                        relation.value
                      }
                      value={
                        relation.value
                      }
                    >
                      {relation.label}
                    </option>
                  )
                )}

              </select>

            </div>

          </div>

        </div>

      </div>


      {/* =====================================================
          TABLE
      ===================================================== */}

      <div className="card mt-4 parents-table-card">

        <div className="card-header pb-0">

          <div className="d-flex justify-content-between align-items-center">

            <div>

              <h6 className="mb-1">
                All Parents
              </h6>

              <p className="text-xs text-secondary mb-0">
                {parents.length} parent
                {parents.length !== 1
                  ? "s"
                  : ""}{" "}
                found
              </p>

            </div>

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
                Loading parents...
              </p>

            </div>

          ) : error ? (

            <div className="alert alert-danger m-4">
              {error}
            </div>

          ) : currentParents.length === 0 ? (

            <div className="text-center py-5">

              <div className="mb-3">

                <i className="bi bi-people fs-1 text-secondary" />

              </div>

              <h6 className="mt-2">
                No parents found
              </h6>

              <p className="text-sm text-secondary mb-3">
                No parent records match
                your current filters.
              </p>

              <button
                type="button"
                className="btn btn-sm bg-gradient-primary"
                onClick={openAdd}
              >
                <i className="bi bi-person-plus me-2" />
                Add Parent
              </button>

            </div>

          ) : (

            <div className="parents-table-wrapper">

              <table className="table align-items-center mb-0">

                <thead>

                  <tr>

                    <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7 ps-4">
                      Parent
                    </th>

                    <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                      Contact
                    </th>

                    <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                      Children
                    </th>

                    <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                      Status
                    </th>

                    <th className="text-secondary opacity-7">
                    </th>

                  </tr>

                </thead>


                <tbody>

                  {currentParents.map(
                    (parent) => (

                      <tr
                        key={parent.id}
                      >

                        {/* PARENT */}

                        <td>

                          <div className="d-flex px-3 py-2">

                            <div className="parent-avatar me-3">

                              <i className="bi bi-person-fill" />

                            </div>


                            <div className="d-flex flex-column justify-content-center">

                              <h6 className="mb-0 text-sm">
                                {parent.full_name}
                              </h6>

                              <p className="text-xs text-secondary mb-0">

                                {parent.occupation ||
                                  "Parent / Guardian"}

                              </p>

                            </div>

                          </div>

                        </td>


                        {/* CONTACT */}

                        <td>

                          <p className="text-xs font-weight-bold mb-1">

                            <i className="bi bi-telephone me-1" />

                            {parent.phone ||
                              "—"}

                          </p>

                          <p className="text-xs text-secondary mb-0">

                            <i className="bi bi-envelope me-1" />

                            {parent.email ||
                              "—"}

                          </p>

                        </td>


                        {/* CHILDREN */}

                        <td>

                          {parent.students?.length ? (

                            <div className="parent-children-list">

                              {parent.students
                                .slice(0, 2)
                                .map(
                                  (
                                    student
                                  ) => (

                                    <span
                                      key={
                                        student.id
                                      }
                                      className="parent-child-badge"
                                    >
                                      {
                                        student.student_name
                                      }
                                    </span>

                                  )
                                )}


                              {parent.students
                                .length > 2 && (

                                <span className="text-xs text-secondary">

                                  +
                                  {parent.students.length -
                                    2}{" "}
                                  more

                                </span>

                              )}

                            </div>

                          ) : (

                            <span className="text-xs text-secondary">
                              No student linked
                            </span>

                          )}

                        </td>


                        {/* STATUS */}

                        <td>

                          <span
                            className={
                              parent.status ===
                              "active"
                                ? "badge bg-gradient-success"
                                : "badge bg-gradient-secondary"
                            }
                          >
                            {parent.status_display}
                          </span>

                        </td>


                        {/* ACTIONS */}

                        <td className="text-end pe-4">

                          <div className="parent-action-wrapper">

                            <button
                              type="button"
                              className="parent-action-button"
                              onClick={() =>
                                toggleActionMenu(
                                  parent.id
                                )
                              }
                            >
                              <i className="bi bi-three-dots-vertical" />
                            </button>


                            {actionMenu ===
                              parent.id && (

                              <div className="parent-action-menu">

                                <button
                                  type="button"
                                  onClick={() =>
                                    openView(
                                      parent
                                    )
                                  }
                                >
                                  <i className="bi bi-eye" />
                                  View
                                </button>


                                <button
                                  type="button"
                                  onClick={() =>
                                    openEdit(
                                      parent
                                    )
                                  }
                                >
                                  <i className="bi bi-pencil" />
                                  Edit
                                </button>


                                <div className="parent-action-divider" />


                                <button
                                  type="button"
                                  className="text-danger"
                                  onClick={() =>
                                    handleDelete(
                                      parent
                                    )
                                  }
                                >
                                  <i className="bi bi-trash" />
                                  Delete
                                </button>

                              </div>

                            )}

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
          ================================================= */}

          {!loading &&
            currentParents.length > 0 && (

              <div className="parents-pagination">

                <div>

                  <p className="text-sm text-secondary mb-0">

                    Showing{" "}
                    {(page - 1) *
                      perPage +
                      1}

                    {" - "}

                    {Math.min(
                      page * perPage,
                      parents.length
                    )}

                    {" of "}

                    {parents.length}

                  </p>

                </div>


                <div className="d-flex gap-2">

                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary mb-0"
                    disabled={
                      page === 1
                    }
                    onClick={() =>
                      setPage(
                        (previous) =>
                          previous - 1
                      )
                    }
                  >
                    <i className="bi bi-chevron-left me-1" />
                    Previous
                  </button>


                  <button
                    type="button"
                    className="btn btn-sm btn-outline-primary mb-0"
                    disabled={
                      page >=
                      totalPages
                    }
                    onClick={() =>
                      setPage(
                        (previous) =>
                          previous + 1
                      )
                    }
                  >
                    Next
                    <i className="bi bi-chevron-right ms-1" />
                  </button>

                </div>

              </div>

            )}

        </div>

      </div>


      {/* =====================================================
          ADD / EDIT MODAL
      ===================================================== */}

      {(modal === "add" ||
        modal === "edit") && (

        <ParentFormModal
          title={
            modal === "add"
              ? "Add Parent"
              : "Edit Parent"
          }
          form={form}
          onChange={handleChange}
          onSubmit={handleSubmit}
          onClose={closeModal}
          saving={saving}
        />

      )}


      {/* =====================================================
          VIEW MODAL
      ===================================================== */}

      {modal === "view" &&
        selectedParent && (

          <ParentViewModal
            parent={selectedParent}
            onClose={closeModal}
          />

        )}

    </div>
  );
}


/* =========================================================
   SUMMARY CARD
========================================================= */

function SummaryCard({
  title,
  value,
  icon,
}) {
  return (
    <div className="col-xl-3 col-sm-6 mb-4">

      <div className="card">

        <div className="card-body p-3">

          <div className="d-flex justify-content-between align-items-center">

            <div>

              <p className="text-sm mb-1 font-weight-bold">
                {title}
              </p>

              <h5 className="font-weight-bolder mb-0">
                {value}
              </h5>

            </div>


            <div className="parent-stat-icon">

              <i className={icon} />

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}


/* =========================================================
   FORM MODAL
========================================================= */

function ParentFormModal({
  title,
  form,
  onChange,
  onSubmit,
  onClose,
  saving,
}) {
  const handleOverlayClick = (
    event
  ) => {
    if (
      event.target ===
      event.currentTarget
    ) {
      onClose();
    }
  };


  return (
    <div
      className="parent-modal-overlay"
      onMouseDown={handleOverlayClick}
    >

      <div
        className="parent-modal"
        onMouseDown={(event) =>
          event.stopPropagation()
        }
      >

        {/* HEADER */}

        <div className="parent-modal-header">

          <div>

            <h5 className="mb-1">
              {title}
            </h5>

            <p className="text-sm text-secondary mb-0">
              Enter parent / guardian
              details.
            </p>

          </div>


          <button
            type="button"
            className="parent-modal-close"
            onClick={onClose}
            disabled={saving}
          >
            <i className="bi bi-x-lg" />
          </button>

        </div>


        {/* FORM */}

        <form
          onSubmit={onSubmit}
          className="parent-modal-form"
        >

          {/* SCROLLABLE BODY */}

          <div className="parent-modal-body">

            <div className="row g-3">

              {/* FIRST NAME */}

              <div className="col-md-6">

                <label className="form-label">
                  First Name *
                </label>

                <input
                  type="text"
                  name="first_name"
                  className="form-control"
                  value={
                    form.first_name
                  }
                  onChange={onChange}
                  required
                />

              </div>


              {/* LAST NAME */}

              <div className="col-md-6">

                <label className="form-label">
                  Last Name
                </label>

                <input
                  type="text"
                  name="last_name"
                  className="form-control"
                  value={
                    form.last_name
                  }
                  onChange={onChange}
                />

              </div>


              {/* GENDER */}

              <div className="col-md-4">

                <label className="form-label">
                  Gender
                </label>

                <select
                  name="gender"
                  className="form-select"
                  value={form.gender}
                  onChange={onChange}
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


              {/* PHONE */}

              <div className="col-md-4">

                <label className="form-label">
                  Phone
                </label>

                <input
                  type="text"
                  name="phone"
                  className="form-control"
                  value={form.phone}
                  onChange={onChange}
                />

              </div>


              {/* ALT PHONE */}

              <div className="col-md-4">

                <label className="form-label">
                  Alternate Phone
                </label>

                <input
                  type="text"
                  name="alternate_phone"
                  className="form-control"
                  value={
                    form.alternate_phone
                  }
                  onChange={onChange}
                />

              </div>


              {/* EMAIL */}

              <div className="col-md-6">

                <label className="form-label">
                  Email
                </label>

                <input
                  type="email"
                  name="email"
                  className="form-control"
                  value={form.email}
                  onChange={onChange}
                />

              </div>


              {/* QUALIFICATION */}

              <div className="col-md-6">

                <label className="form-label">
                  Qualification
                </label>

                <input
                  type="text"
                  name="qualification"
                  className="form-control"
                  value={
                    form.qualification
                  }
                  onChange={onChange}
                />

              </div>


              {/* OCCUPATION */}

              <div className="col-md-6">

                <label className="form-label">
                  Occupation
                </label>

                <input
                  type="text"
                  name="occupation"
                  className="form-control"
                  value={
                    form.occupation
                  }
                  onChange={onChange}
                />

              </div>


              {/* ORGANIZATION */}

              <div className="col-md-6">

                <label className="form-label">
                  Organization
                </label>

                <input
                  type="text"
                  name="organization"
                  className="form-control"
                  value={
                    form.organization
                  }
                  onChange={onChange}
                />

              </div>


              {/* ADDRESS */}

              <div className="col-12">

                <label className="form-label">
                  Address
                </label>

                <textarea
                  name="address"
                  rows="3"
                  className="form-control"
                  value={form.address}
                  onChange={onChange}
                />

              </div>


              {/* CITY */}

              <div className="col-md-4">

                <label className="form-label">
                  City
                </label>

                <input
                  type="text"
                  name="city"
                  className="form-control"
                  value={form.city}
                  onChange={onChange}
                />

              </div>


              {/* STATE */}

              <div className="col-md-4">

                <label className="form-label">
                  State
                </label>

                <input
                  type="text"
                  name="state"
                  className="form-control"
                  value={form.state}
                  onChange={onChange}
                />

              </div>


              {/* PINCODE */}

              <div className="col-md-4">

                <label className="form-label">
                  Pincode
                </label>

                <input
                  type="text"
                  name="pincode"
                  className="form-control"
                  value={form.pincode}
                  onChange={onChange}
                />

              </div>


              {/* COUNTRY */}

              <div className="col-md-6">

                <label className="form-label">
                  Country
                </label>

                <input
                  type="text"
                  name="country"
                  className="form-control"
                  value={form.country}
                  onChange={onChange}
                />

              </div>


              {/* STATUS */}

              <div className="col-md-6">

                <label className="form-label">
                  Status
                </label>

                <select
                  name="status"
                  className="form-select"
                  value={form.status}
                  onChange={onChange}
                >

                  <option value="active">
                    Active
                  </option>

                  <option value="inactive">
                    Inactive
                  </option>

                </select>

              </div>


              {/* EMERGENCY NAME */}

              <div className="col-md-6">

                <label className="form-label">
                  Emergency Contact Name
                </label>

                <input
                  type="text"
                  name="emergency_contact_name"
                  className="form-control"
                  value={
                    form.emergency_contact_name
                  }
                  onChange={onChange}
                />

              </div>


              {/* EMERGENCY PHONE */}

              <div className="col-md-6">

                <label className="form-label">
                  Emergency Contact Phone
                </label>

                <input
                  type="text"
                  name="emergency_contact_phone"
                  className="form-control"
                  value={
                    form.emergency_contact_phone
                  }
                  onChange={onChange}
                />

              </div>


              {/* REMARKS */}

              <div className="col-12">

                <label className="form-label">
                  Remarks
                </label>

                <textarea
                  name="remarks"
                  rows="4"
                  className="form-control"
                  value={form.remarks}
                  onChange={onChange}
                />

              </div>

            </div>

          </div>


          {/* FOOTER */}

          <div className="parent-modal-footer">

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
                  <span className="spinner-border spinner-border-sm me-2" />
                  Saving...
                </>
              ) : (
                <>
                  <i className="bi bi-check-lg me-2" />
                  Save Parent
                </>
              )}

            </button>

          </div>

        </form>

      </div>

    </div>
  );
}


/* =========================================================
   VIEW MODAL
========================================================= */

function ParentViewModal({
  parent,
  onClose,
}) {
  const handleOverlayClick = (
    event
  ) => {
    if (
      event.target ===
      event.currentTarget
    ) {
      onClose();
    }
  };


  return (
    <div
      className="parent-modal-overlay"
      onMouseDown={handleOverlayClick}
    >

      <div
        className="parent-modal parent-view-modal"
        onMouseDown={(event) =>
          event.stopPropagation()
        }
      >

        {/* HEADER */}

        <div className="parent-modal-header">

          <div>

            <div className="d-flex align-items-center gap-3">

              <div className="parent-view-avatar">

                <i className="bi bi-person-fill" />

              </div>

              <div>

                <h5 className="mb-1">
                  {parent.full_name}
                </h5>

                <p className="text-sm text-secondary mb-0">
                  Parent / Guardian
                </p>

              </div>

            </div>

          </div>


          <button
            type="button"
            className="parent-modal-close"
            onClick={onClose}
          >
            <i className="bi bi-x-lg" />
          </button>

        </div>


        {/* BODY */}

        <div className="parent-modal-body">

          <div className="row g-4">

            <Info
              label="Phone"
              value={parent.phone}
              icon="bi bi-telephone"
            />

            <Info
              label="Alternate Phone"
              value={
                parent.alternate_phone
              }
              icon="bi bi-phone"
            />

            <Info
              label="Email"
              value={parent.email}
              icon="bi bi-envelope"
            />

            <Info
              label="Gender"
              value={parent.gender}
              icon="bi bi-person"
            />

            <Info
              label="Occupation"
              value={
                parent.occupation
              }
              icon="bi bi-briefcase"
            />

            <Info
              label="Organization"
              value={
                parent.organization
              }
              icon="bi bi-building"
            />

            <Info
              label="Qualification"
              value={
                parent.qualification
              }
              icon="bi bi-mortarboard"
            />

            <Info
              label="City"
              value={parent.city}
              icon="bi bi-geo-alt"
            />

            <Info
              label="State"
              value={parent.state}
              icon="bi bi-map"
            />

            <Info
              label="Country"
              value={parent.country}
              icon="bi bi-globe"
            />

            <Info
              label="Pincode"
              value={parent.pincode}
              icon="bi bi-mailbox"
            />

            <Info
              label="Status"
              value={
                parent.status_display
              }
              icon="bi bi-check-circle"
            />


            {/* EMERGENCY */}

            <div className="col-12">

              <div className="parent-view-section">

                <h6 className="parent-section-title">

                  <i className="bi bi-shield-exclamation me-2" />

                  Emergency Contact

                </h6>


                <div className="row g-3">

                  <Info
                    label="Name"
                    value={
                      parent.emergency_contact_name
                    }
                    icon="bi bi-person"
                  />

                  <Info
                    label="Phone"
                    value={
                      parent.emergency_contact_phone
                    }
                    icon="bi bi-telephone"
                  />

                </div>

              </div>

            </div>


            {/* STUDENTS */}

            <div className="col-12">

              <div className="parent-view-section">

                <div className="d-flex justify-content-between align-items-center mb-3">

                  <h6 className="parent-section-title mb-0">

                    <i className="bi bi-mortarboard me-2" />

                    Linked Students

                  </h6>


                  <span className="badge bg-gradient-primary">

                    {parent.students?.length ||
                      0}

                    {" "}
                    Student
                    {parent.students?.length ===
                    1
                      ? ""
                      : "s"}

                  </span>

                </div>


                {parent.students?.length ? (

                  <div className="parent-students-table-wrapper">

                    <table className="table align-items-center mb-0">

                      <thead>

                        <tr>

                          <th>
                            Student
                          </th>

                          <th>
                            Admission No.
                          </th>

                          <th>
                            Relation
                          </th>

                          <th>
                            Primary
                          </th>

                          <th>
                            Emergency
                          </th>

                        </tr>

                      </thead>


                      <tbody>

                        {parent.students.map(
                          (student) => (

                            <tr
                              key={
                                student.id
                              }
                            >

                              <td>

                                <div className="d-flex align-items-center">

                                  <div className="student-mini-avatar me-2">

                                    <i className="bi bi-person" />

                                  </div>

                                  <span className="text-sm font-weight-bold">

                                    {
                                      student.student_name
                                    }

                                  </span>

                                </div>

                              </td>


                              <td>
                                <span className="text-sm">
                                  {
                                    student.admission_number ||
                                    "—"
                                  }
                                </span>
                              </td>


                              <td>

                                <span className="badge bg-gray-100 text-dark">

                                  {
                                    student.relation_display ||
                                    student.relation ||
                                    "—"
                                  }

                                </span>

                              </td>


                              <td>

                                {student.is_primary ? (

                                  <span className="badge bg-gradient-success">
                                    Yes
                                  </span>

                                ) : (

                                  <span className="text-xs text-secondary">
                                    No
                                  </span>

                                )}

                              </td>


                              <td>

                                {student.is_emergency_contact ? (

                                  <span className="badge bg-gradient-warning">
                                    Yes
                                  </span>

                                ) : (

                                  <span className="text-xs text-secondary">
                                    No
                                  </span>

                                )}

                              </td>

                            </tr>

                          )
                        )}

                      </tbody>

                    </table>

                  </div>

                ) : (

                  <div className="text-center py-4">

                    <i className="bi bi-mortarboard fs-2 text-secondary" />

                    <p className="text-sm text-secondary mb-0 mt-2">
                      No students linked
                    </p>

                  </div>

                )}

              </div>

            </div>


            {/* ADDRESS */}

            <div className="col-12">

              <div className="parent-view-section">

                <h6 className="parent-section-title">

                  <i className="bi bi-geo-alt me-2" />

                  Address

                </h6>

                <p className="text-sm mb-0">

                  {parent.address ||
                    "No address available."}

                </p>

              </div>

            </div>


            {/* REMARKS */}

            <div className="col-12">

              <div className="parent-view-section">

                <h6 className="parent-section-title">

                  <i className="bi bi-chat-left-text me-2" />

                  Remarks

                </h6>

                <p className="text-sm mb-0">

                  {parent.remarks ||
                    "No remarks."}

                </p>

              </div>

            </div>

          </div>

        </div>


        {/* FOOTER */}

        <div className="parent-modal-footer">

          <button
            type="button"
            className="btn btn-light mb-0"
            onClick={onClose}
          >
            Close
          </button>

        </div>

      </div>

    </div>
  );
}


/* =========================================================
   INFO
========================================================= */

function Info({
  label,
  value,
  icon,
}) {
  return (
    <div className="col-md-6">

      <div className="parent-info-item">

        <div className="parent-info-icon">

          <i className={icon} />

        </div>

        <div>

          <p className="text-xs text-secondary mb-1">
            {label}
          </p>

          <p className="text-sm font-weight-bold mb-0 text-wrap">

            {value || "—"}

          </p>

        </div>

      </div>

    </div>
  );
}


export default Parents;