import { useEffect, useMemo, useState } from "react";

import {
  createHouse,
  deleteHouse,
  getHouses,
  updateHouse,
  updateHouseStatus,
} from "../../../services/houses";


const HOUSES_API_URL =
  "http://127.0.0.1:8000/api/school/houses";

const TEACHERS_API_URL =
  "http://127.0.0.1:8000/api/school/teachers";


const emptyForm = {
  name: "",
  code: "",
  color: "",
  house_master: "",
  description: "",
  status: "active",
};


// ==========================================
// AUTH HEADERS
// ==========================================

function getAuthHeaders() {
  const token = localStorage.getItem("access");

  return token
    ? {
        Authorization: `Bearer ${token}`,
      }
    : {};
}


// ==========================================
// GET TEACHERS
// ==========================================

async function getTeachers() {
  const response = await fetch(
    `${TEACHERS_API_URL}/`,
    {
      method: "GET",

      headers: {
        ...getAuthHeaders(),
        Accept: "application/json",
      },
    }
  );

  const rawText = await response.text();

  let data = null;

  if (rawText) {
    try {
      data = JSON.parse(rawText);
    } catch (error) {
      console.error(
        "Teachers API returned non-JSON response:",
        rawText
      );

      throw new Error(
        `Teachers API returned invalid response (${response.status}).`
      );
    }
  }

  if (!response.ok) {

    if (response.status === 401) {
      throw new Error(
        "Your session has expired. Please login again."
      );
    }

    if (response.status === 403) {
      throw new Error(
        "You do not have permission to view teachers."
      );
    }

    if (response.status === 404) {
      throw new Error(
        "Teachers API endpoint was not found."
      );
    }

    throw new Error(
      data?.message ||
      data?.detail ||
      `Unable to load teachers (${response.status}).`
    );
  }

  return data;
}


// ==========================================
// PAGE
// ==========================================

function Houses() {

  const [houses, setHouses] = useState([]);

  const [teachers, setTeachers] = useState([]);

  const [loading, setLoading] = useState(true);

  const [teachersLoading, setTeachersLoading] =
    useState(true);

  const [saving, setSaving] = useState(false);

  const [deleting, setDeleting] = useState(false);

  const [changingStatus, setChangingStatus] =
    useState(null);

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] =
    useState("all");

  const [showModal, setShowModal] =
    useState(false);

  const [showViewModal, setShowViewModal] =
    useState(false);

  const [showDeleteModal, setShowDeleteModal] =
    useState(false);

  const [editingHouse, setEditingHouse] =
    useState(null);

  const [selectedHouse, setSelectedHouse] =
    useState(null);

  const [form, setForm] =
    useState(emptyForm);


  // ==========================================
  // LOAD HOUSES
  // ==========================================

  async function loadHouses() {

    setLoading(true);
    setError("");

    try {

      const response = await getHouses();

      setHouses(
        response?.data || []
      );

    } catch (err) {

      console.error(err);

      setError(
        err.message ||
        "Failed to load houses."
      );

    } finally {

      setLoading(false);

    }
  }


  // ==========================================
  // LOAD TEACHERS
  // ==========================================

  async function loadTeachers() {

    setTeachersLoading(true);

    try {

      const response =
        await getTeachers();

      const teacherData =
        response?.data ||
        response?.results ||
        [];

      setTeachers(
        Array.isArray(teacherData)
          ? teacherData
          : []
      );

    } catch (err) {

      console.error(
        "Teacher loading error:",
        err
      );

      setTeachers([]);

      setError(
        err.message ||
        "Failed to load teachers."
      );

    } finally {

      setTeachersLoading(false);

    }
  }


  // ==========================================
  // INITIAL LOAD
  // ==========================================

  useEffect(() => {

    loadHouses();

    loadTeachers();

  }, []);


  // ==========================================
  // STATS
  // ==========================================

  const stats = useMemo(() => {

    const total =
      houses.length;

    const active =
      houses.filter(
        (house) =>
          house.status === "active"
      ).length;

    const inactive =
      houses.filter(
        (house) =>
          house.status === "inactive"
      ).length;

    return {
      total,
      active,
      inactive,
    };

  }, [houses]);


  // ==========================================
  // FILTER
  // ==========================================

  const filteredHouses = useMemo(() => {

    const keyword =
      search.trim().toLowerCase();

    return houses.filter((house) => {

      const matchesSearch =
        !keyword ||
        house.name
          ?.toLowerCase()
          .includes(keyword) ||
        house.code
          ?.toLowerCase()
          .includes(keyword) ||
        house.house_master
          ?.toLowerCase()
          .includes(keyword);

      const matchesStatus =
        statusFilter === "all" ||
        house.status === statusFilter;

      return (
        matchesSearch &&
        matchesStatus
      );
    });

  }, [
    houses,
    search,
    statusFilter,
  ]);


  // ==========================================
  // OPEN ADD
  // ==========================================

  function openAddModal() {

    setEditingHouse(null);

    setForm({
      ...emptyForm,
    });

    setError("");

    setSuccess("");

    setShowModal(true);
  }


  // ==========================================
  // OPEN EDIT
  // ==========================================

  function openEditModal(house) {

    setEditingHouse(house);

    setForm({
      name:
        house.name || "",

      code:
        house.code || "",

      color:
        house.color || "",

      house_master:
        house.house_master || "",

      description:
        house.description || "",

      status:
        house.status || "active",
    });

    setError("");

    setSuccess("");

    setShowModal(true);
  }


  // ==========================================
  // VIEW
  // ==========================================

  function openViewModal(house) {

    setSelectedHouse(house);

    setShowViewModal(true);
  }


  // ==========================================
  // DELETE
  // ==========================================

  function openDeleteModal(house) {

    setSelectedHouse(house);

    setShowDeleteModal(true);
  }


  // ==========================================
  // CLOSE MODALS
  // ==========================================

  function closeModals() {

    setShowModal(false);

    setShowViewModal(false);

    setShowDeleteModal(false);

    setEditingHouse(null);

    setSelectedHouse(null);
  }


  // ==========================================
  // FORM CHANGE
  // ==========================================

  function handleChange(event) {

    const {
      name,
      value,
    } = event.target;

    setForm((previous) => ({

      ...previous,

      [name]:
        name === "code"
          ? value.toUpperCase()
          : value,

    }));
  }


  // ==========================================
  // SUBMIT
  // ==========================================

  async function handleSubmit(event) {

    event.preventDefault();

    setError("");

    setSuccess("");


    if (!form.name.trim()) {

      setError(
        "House name is required."
      );

      return;
    }


    if (!form.code.trim()) {

      setError(
        "House code is required."
      );

      return;
    }


    setSaving(true);


    try {

      if (editingHouse) {

        await updateHouse(
          editingHouse.id,
          form
        );

        setSuccess(
          "House updated successfully."
        );

      } else {

        await createHouse(form);

        setSuccess(
          "House created successfully."
        );
      }


      closeModals();

      await loadHouses();

    } catch (err) {

      console.error(err);

      setError(
        err.message ||
        "Unable to save house."
      );

    } finally {

      setSaving(false);

    }
  }


  // ==========================================
  // DELETE
  // ==========================================

  async function handleDelete() {

    if (!selectedHouse) {
      return;
    }

    setDeleting(true);

    setError("");

    setSuccess("");


    try {

      await deleteHouse(
        selectedHouse.id
      );

      closeModals();

      setSuccess(
        "House deleted successfully."
      );

      await loadHouses();

    } catch (err) {

      console.error(err);

      setError(
        err.message ||
        "Unable to delete house."
      );

    } finally {

      setDeleting(false);

    }
  }


  // ==========================================
  // STATUS
  // ==========================================

  async function handleStatusChange(
    house
  ) {

    const newStatus =
      house.status === "active"
        ? "inactive"
        : "active";


    setChangingStatus(
      house.id
    );

    setError("");

    setSuccess("");


    try {

      await updateHouseStatus(
        house.id,
        newStatus
      );

      setSuccess(
        "House status updated successfully."
      );

      await loadHouses();

    } catch (err) {

      console.error(err);

      setError(
        err.message ||
        "Unable to update house status."
      );

    } finally {

      setChangingStatus(null);

    }
  }


  // ==========================================
  // DATE
  // ==========================================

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


  // ==========================================
  // TEACHER DISPLAY NAME
  // ==========================================

  function getTeacherName(teacher) {

    if (!teacher) {
      return "";
    }

    if (teacher.name) {
      return teacher.name;
    }

    if (
      teacher.first_name ||
      teacher.last_name
    ) {

      return [
        teacher.first_name,
        teacher.last_name,
      ]
        .filter(Boolean)
        .join(" ");
    }

    if (teacher.user_name) {
      return teacher.user_name;
    }

    if (teacher.username) {
      return teacher.username;
    }

    return `Teacher #${teacher.id}`;
  }


  // ==========================================
  // RENDER
  // ==========================================

  return (
    <>

      {/* ======================================
          PAGE HEADER
      ====================================== */}

      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">

        <div>

          <h4 className="font-weight-bolder mb-1">
            Houses
          </h4>

          <p className="text-sm text-secondary mb-0">
            Manage school houses and house masters.
          </p>

        </div>


        <button
          type="button"
          className="btn bg-gradient-primary mb-0"
          onClick={openAddModal}
        >

          <i className="bi bi-plus-lg me-2"></i>

          Add House

        </button>

      </div>


      {/* ======================================
          SUCCESS
      ====================================== */}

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


      {/* ======================================
          ERROR
      ====================================== */}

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


      {/* ======================================
          STATS
      ====================================== */}

      <div className="row mb-4">

        {/* TOTAL */}

        <div className="col-xl-4 col-md-6 mb-4">

          <div className="card">

            <div className="card-body p-3">

              <div className="row">

                <div className="col-8">

                  <p className="text-sm mb-1">
                    Total Houses
                  </p>

                  <h5 className="font-weight-bolder mb-0">
                    {stats.total}
                  </h5>

                </div>

                <div className="col-4 text-end">

                  <div className="icon icon-shape bg-gradient-primary shadow text-center border-radius-md">

                    <i className="bi bi-buildings text-lg opacity-10"></i>

                  </div>

                </div>

              </div>

            </div>

          </div>

        </div>


        {/* ACTIVE */}

        <div className="col-xl-4 col-md-6 mb-4">

          <div className="card">

            <div className="card-body p-3">

              <div className="row">

                <div className="col-8">

                  <p className="text-sm mb-1">
                    Active Houses
                  </p>

                  <h5 className="font-weight-bolder mb-0">
                    {stats.active}
                  </h5>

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


        {/* INACTIVE */}

        <div className="col-xl-4 col-md-6 mb-4">

          <div className="card">

            <div className="card-body p-3">

              <div className="row">

                <div className="col-8">

                  <p className="text-sm mb-1">
                    Inactive Houses
                  </p>

                  <h5 className="font-weight-bolder mb-0">
                    {stats.inactive}
                  </h5>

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


      {/* ======================================
          TABLE
      ====================================== */}

      <div className="card">

        <div className="card-header pb-0">

          <div className="row">

            <div className="col-lg-6">

              <h6>
                All Houses
              </h6>

            </div>


            <div className="col-lg-6">

              <div className="row g-2">

                <div className="col-md-7">

                  <div className="input-group">

                    <span className="input-group-text">
                      <i className="bi bi-search"></i>
                    </span>

                    <input
                      type="text"
                      className="form-control"
                      placeholder="Search house..."
                      value={search}
                      onChange={(e) =>
                        setSearch(
                          e.target.value
                        )
                      }
                    />

                  </div>

                </div>


                <div className="col-md-5">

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

                  </select>

                </div>

              </div>

            </div>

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
                Loading houses...
              </p>

            </div>

          ) : filteredHouses.length === 0 ? (

            <div className="text-center py-5">

              <i className="bi bi-buildings fs-1 text-secondary"></i>

              <h6 className="mt-3">
                No houses found
              </h6>

              <p className="text-sm text-secondary">
                Add your first school house.
              </p>

              <button
                className="btn bg-gradient-primary btn-sm"
                onClick={openAddModal}
              >

                <i className="bi bi-plus-lg me-2"></i>

                Add House

              </button>

            </div>

          ) : (

            <div className="table-responsive p-0">

              <table className="table align-items-center mb-0">

                <thead>

                  <tr>

                    <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7 ps-4">
                      House
                    </th>

                    <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                      Code
                    </th>

                    <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                      House Master
                    </th>

                    <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                      Status
                    </th>

                    <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                      Created
                    </th>

                    <th></th>

                  </tr>

                </thead>


                <tbody>

                  {filteredHouses.map(
                    (house) => (

                      <tr key={house.id}>

                        {/* HOUSE */}

                        <td className="ps-4">

                          <div className="d-flex align-items-center">

                            <div
                              className="avatar avatar-sm me-3 border-radius-md"
                              style={{
                                background:
                                  house.color ||
                                  "#cb0c9f",
                              }}
                            >

                              <i className="bi bi-house-heart text-white"></i>

                            </div>


                            <div>

                              <h6 className="mb-0 text-sm">
                                {house.name}
                              </h6>

                              <p className="text-xs text-secondary mb-0">
                                {house.description ||
                                  "No description"}
                              </p>

                            </div>

                          </div>

                        </td>


                        {/* CODE */}

                        <td>

                          <span className="text-xs font-weight-bold">
                            {house.code}
                          </span>

                        </td>


                        {/* MASTER */}

                        <td>

                          <span className="text-sm">

                            {house.house_master ||
                              "Not assigned"}

                          </span>

                        </td>


                        {/* STATUS */}

                        <td>

                          <span
                            className={`badge badge-sm ${
                              house.status ===
                              "active"
                                ? "bg-gradient-success"
                                : "bg-gradient-secondary"
                            }`}
                          >

                            {house.status}

                          </span>

                        </td>


                        {/* CREATED */}

                        <td>

                          <span className="text-xs font-weight-bold">

                            {formatDate(
                              house.created_at
                            )}

                          </span>

                        </td>


                        {/* ACTION */}

                        <td className="align-middle">

                          <div className="dropdown">

                            <button
                              className="btn btn-link text-secondary mb-0"
                              type="button"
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
                                      house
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
                                      house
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
                                    house.id
                                  }
                                  onClick={() =>
                                    handleStatusChange(
                                      house
                                    )
                                  }
                                >

                                  <i
                                    className={`bi ${
                                      house.status ===
                                      "active"
                                        ? "bi-pause-circle"
                                        : "bi-check-circle"
                                    } me-2`}
                                  ></i>

                                  {house.status ===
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
                                      house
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

        </div>

      </div>


      {/* ======================================
          ADD / EDIT MODAL
      ====================================== */}

      {showModal && (

        <div
          className="modal fade show d-block"
          tabIndex="-1"
          style={{
            background:
              "rgba(0,0,0,0.5)",
          }}
        >

          <div className="modal-dialog modal-lg modal-dialog-centered">

            <div className="modal-content">

              <div className="modal-header">

                <h5 className="modal-title">

                  {editingHouse
                    ? "Edit House"
                    : "Add House"}

                </h5>


                <button
                  type="button"
                  className="btn-close"
                  onClick={closeModals}
                ></button>

              </div>


              <form onSubmit={handleSubmit}>

                <div className="modal-body">

                  <div className="row">

                    {/* NAME */}

                    <div className="col-md-6 mb-3">

                      <label className="form-label">
                        House Name *
                      </label>

                      <input
                        type="text"
                        name="name"
                        className="form-control"
                        placeholder="e.g. Tagore House"
                        value={form.name}
                        onChange={handleChange}
                      />

                    </div>


                    {/* CODE */}

                    <div className="col-md-6 mb-3">

                      <label className="form-label">
                        House Code *
                      </label>

                      <input
                        type="text"
                        name="code"
                        className="form-control"
                        placeholder="e.g. TAG"
                        value={form.code}
                        onChange={handleChange}
                      />

                    </div>


                    {/* COLOR */}

                    <div className="col-md-6 mb-3">

                      <label className="form-label">
                        House Color
                      </label>

                      <input
                        type="text"
                        name="color"
                        className="form-control"
                        placeholder="e.g. #cb0c9f"
                        value={form.color}
                        onChange={handleChange}
                      />

                    </div>


                    {/* HOUSE MASTER */}

                    <div className="col-md-6 mb-3">

                      <label className="form-label">

                        House Master

                      </label>


                      <select
                        name="house_master"
                        className="form-select"
                        value={
                          form.house_master
                        }
                        onChange={
                          handleChange
                        }
                        disabled={
                          teachersLoading
                        }
                      >

                        <option value="">

                          {teachersLoading
                            ? "Loading teachers..."
                            : teachers.length ===
                                0
                              ? "No teachers available"
                              : "Select House Master"}

                        </option>


                        {teachers.map(
                          (teacher) => (

                            <option
                              key={
                                teacher.id
                              }
                              value={
                                getTeacherName(
                                  teacher
                                )
                              }
                            >

                              {getTeacherName(
                                teacher
                              )}

                              {teacher.employee_id
                                ? ` (${teacher.employee_id})`
                                : ""}

                            </option>

                          )
                        )}

                      </select>


                      {!teachersLoading &&
                        teachers.length ===
                          0 && (

                          <small className="text-danger">

                            No teachers found.
                            Add teachers first.

                          </small>

                        )}

                    </div>


                    {/* STATUS */}

                    <div className="col-md-6 mb-3">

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

                      </select>

                    </div>


                    {/* DESCRIPTION */}

                    <div className="col-12 mb-3">

                      <label className="form-label">
                        Description
                      </label>

                      <textarea
                        name="description"
                        rows="4"
                        className="form-control"
                        placeholder="Enter house description..."
                        value={
                          form.description
                        }
                        onChange={handleChange}
                      ></textarea>

                    </div>

                  </div>

                </div>


                <div className="modal-footer">

                  <button
                    type="button"
                    className="btn btn-light"
                    onClick={closeModals}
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

                        {editingHouse
                          ? "Update House"
                          : "Save House"}

                      </>

                    )}

                  </button>

                </div>

              </form>

            </div>

          </div>

        </div>

      )}


      {/* ======================================
          VIEW MODAL
      ====================================== */}

      {showViewModal &&
        selectedHouse && (

          <div
            className="modal fade show d-block"
            tabIndex="-1"
            style={{
              background:
                "rgba(0,0,0,0.5)",
            }}
          >

            <div className="modal-dialog modal-dialog-centered">

              <div className="modal-content">

                <div className="modal-header">

                  <h5 className="modal-title">
                    House Details
                  </h5>

                  <button
                    className="btn-close"
                    onClick={closeModals}
                  ></button>

                </div>


                <div className="modal-body">

                  <div className="text-center mb-4">

                    <div
                      className="avatar avatar-xl mx-auto mb-3"
                      style={{
                        background:
                          selectedHouse.color ||
                          "#cb0c9f",
                      }}
                    >

                      <i className="bi bi-house-heart text-white fs-4"></i>

                    </div>


                    <h5 className="mb-1">
                      {selectedHouse.name}
                    </h5>


                    <p className="text-sm text-secondary mb-0">
                      {selectedHouse.code}
                    </p>

                  </div>


                  <div className="row">

                    <div className="col-6 mb-3">

                      <small className="text-secondary d-block">
                        House Master
                      </small>

                      <strong>

                        {selectedHouse.house_master ||
                          "Not assigned"}

                      </strong>

                    </div>


                    <div className="col-6 mb-3">

                      <small className="text-secondary d-block">
                        Status
                      </small>

                      <span
                        className={`badge ${
                          selectedHouse.status ===
                          "active"
                            ? "bg-gradient-success"
                            : "bg-gradient-secondary"
                        }`}
                      >

                        {selectedHouse.status}

                      </span>

                    </div>


                    <div className="col-12 mb-3">

                      <small className="text-secondary d-block">
                        Description
                      </small>

                      <span>

                        {selectedHouse.description ||
                          "No description available."}

                      </span>

                    </div>


                    <div className="col-6">

                      <small className="text-secondary d-block">
                        Created
                      </small>

                      <strong>

                        {formatDate(
                          selectedHouse.created_at
                        )}

                      </strong>

                    </div>


                    <div className="col-6">

                      <small className="text-secondary d-block">
                        Updated
                      </small>

                      <strong>

                        {formatDate(
                          selectedHouse.updated_at
                        )}

                      </strong>

                    </div>

                  </div>

                </div>


                <div className="modal-footer">

                  <button
                    className="btn btn-light"
                    onClick={closeModals}
                  >
                    Close
                  </button>


                  <button
                    className="btn bg-gradient-primary"
                    onClick={() => {

                      const house =
                        selectedHouse;

                      closeModals();

                      openEditModal(
                        house
                      );

                    }}
                  >

                    <i className="bi bi-pencil me-2"></i>

                    Edit

                  </button>

                </div>

              </div>

            </div>

          </div>

        )}


      {/* ======================================
          DELETE MODAL
      ====================================== */}

      {showDeleteModal &&
        selectedHouse && (

          <div
            className="modal fade show d-block"
            tabIndex="-1"
            style={{
              background:
                "rgba(0,0,0,0.5)",
            }}
          >

            <div className="modal-dialog modal-dialog-centered">

              <div className="modal-content">

                <div className="modal-body text-center p-4">

                  <div className="icon icon-shape icon-lg bg-gradient-danger shadow mx-auto mb-3 border-radius-md">

                    <i className="bi bi-trash text-white"></i>

                  </div>


                  <h5>
                    Delete House?
                  </h5>


                  <p className="text-secondary">

                    Are you sure you want to delete{" "}

                    <strong>
                      {selectedHouse.name}
                    </strong>

                    ?

                    <br />

                    This action cannot be undone.

                  </p>


                  <div className="d-flex justify-content-center gap-2">

                    <button
                      className="btn btn-light"
                      onClick={closeModals}
                      disabled={deleting}
                    >
                      Cancel
                    </button>


                    <button
                      className="btn bg-gradient-danger"
                      onClick={
                        handleDelete
                      }
                      disabled={deleting}
                    >

                      {deleting ? (

                        <>

                          <span className="spinner-border spinner-border-sm me-2"></span>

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

          </div>

        )}

    </>
  );
}


export default Houses;