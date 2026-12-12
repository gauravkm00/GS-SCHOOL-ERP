import { useEffect, useMemo, useState } from "react";

import {
  getAcademicSessions,
  createAcademicSession,
  updateAcademicSession,
  deleteAcademicSession,
  setActiveAcademicSession,
} from "../../../services/academicSessions";

const emptyForm = {
  session: "",
  start_date: "",
  end_date: "",
  status: "upcoming",
  description: "",
};

function AcademicSessions() {
  const [sessions, setSessions] = useState([]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState("all");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [activating, setActivating] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showModal, setShowModal] =
    useState(false);

  const [showViewModal, setShowViewModal] =
    useState(false);

  const [showDeleteModal, setShowDeleteModal] =
    useState(false);

  const [editingSession, setEditingSession] =
    useState(null);

  const [selectedSession, setSelectedSession] =
    useState(null);

  const [deleteSession, setDeleteSession] =
    useState(null);

  const [form, setForm] =
    useState(emptyForm);

  const [formError, setFormError] =
    useState("");

  /* =========================
     LOAD SESSIONS
  ========================= */

  const loadSessions = async () => {
    setLoading(true);
    setError("");

    try {
      const response =
        await getAcademicSessions();

      setSessions(response?.data || []);
    } catch (err) {
      console.error(err);

      setError(
        err.message ||
          "Unable to load academic sessions."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSessions();
  }, []);

  /* =========================
     AUTO CLEAR MESSAGES
  ========================= */

  useEffect(() => {
    if (!success) return;

    const timer = setTimeout(() => {
      setSuccess("");
    }, 3500);

    return () => clearTimeout(timer);
  }, [success]);

  /* =========================
     STATISTICS
  ========================= */

  const activeSession = sessions.find(
    (item) => item.status === "active"
  );

  const completedSessions =
    sessions.filter(
      (item) => item.status === "completed"
    ).length;

  const upcomingSessions =
    sessions.filter(
      (item) => item.status === "upcoming"
    ).length;

  /* =========================
     FILTER
  ========================= */

  const filteredSessions = useMemo(() => {
    const query = search
      .trim()
      .toLowerCase();

    return sessions.filter((item) => {
      const matchesSearch =
        !query ||
        item.session
          ?.toLowerCase()
          .includes(query) ||
        item.description
          ?.toLowerCase()
          .includes(query);

      const matchesStatus =
        statusFilter === "all" ||
        item.status === statusFilter;

      return (
        matchesSearch &&
        matchesStatus
      );
    });
  }, [
    sessions,
    search,
    statusFilter,
  ]);

  /* =========================
     FORM
  ========================= */

  const openAddModal = () => {
    setEditingSession(null);
    setForm({
      ...emptyForm,
    });
    setFormError("");
    setShowModal(true);
  };

  const openEditModal = (session) => {
    setEditingSession(session);

    setForm({
      session:
        session.session || "",
      start_date:
        session.start_date || "",
      end_date:
        session.end_date || "",
      status:
        session.status || "upcoming",
      description:
        session.description || "",
    });

    setFormError("");
    setShowModal(true);
  };

  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingSession(null);
    setForm({
      ...emptyForm,
    });
    setFormError("");
  };

  const handleChange = (e) => {
    const {
      name,
      value,
    } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setFormError("");
  };

  /* =========================
     SAVE
  ========================= */

  const handleSubmit = async (e) => {
    e.preventDefault();

    setFormError("");
    setError("");
    setSuccess("");

    const sessionName =
      form.session.trim();

    if (!sessionName) {
      setFormError(
        "Academic session is required."
      );
      return;
    }

    if (!form.start_date) {
      setFormError(
        "Start date is required."
      );
      return;
    }

    if (!form.end_date) {
      setFormError(
        "End date is required."
      );
      return;
    }

    if (
      form.end_date <=
      form.start_date
    ) {
      setFormError(
        "End date must be after start date."
      );
      return;
    }

    const payload = {
      session: sessionName,
      start_date: form.start_date,
      end_date: form.end_date,
      status: form.status,
      description:
        form.description.trim(),
    };

    setSaving(true);

    try {
      if (editingSession) {
        const response =
          await updateAcademicSession(
            editingSession.id,
            payload
          );

        setSuccess(
          response?.message ||
            "Academic session updated successfully."
        );
      } else {
        const response =
          await createAcademicSession(
            payload
          );

        setSuccess(
          response?.message ||
            "Academic session created successfully."
        );
      }

      closeModal();
      await loadSessions();
    } catch (err) {
      console.error(err);

      setFormError(
        err.message ||
          "Unable to save academic session."
      );
    } finally {
      setSaving(false);
    }
  };

  /* =========================
     VIEW
  ========================= */

  const openViewModal = (session) => {
    setSelectedSession(session);
    setShowViewModal(true);
  };

  const closeViewModal = () => {
    setSelectedSession(null);
    setShowViewModal(false);
  };

  /* =========================
     DELETE
  ========================= */

  const openDeleteModal = (session) => {
    setDeleteSession(session);
    setShowDeleteModal(true);
  };

  const closeDeleteModal = () => {
    if (deleting) return;

    setDeleteSession(null);
    setShowDeleteModal(false);
  };

  const confirmDelete = async () => {
    if (!deleteSession) return;

    setDeleting(true);
    setError("");
    setSuccess("");

    try {
      const response =
        await deleteAcademicSession(
          deleteSession.id
        );

      setSuccess(
        response?.message ||
          "Academic session deleted successfully."
      );

      closeDeleteModal();

      await loadSessions();
    } catch (err) {
      console.error(err);

      setError(
        err.message ||
          "Unable to delete academic session."
      );
    } finally {
      setDeleting(false);
    }
  };

  /* =========================
     SET ACTIVE
  ========================= */

  const handleSetActive = async (
    session
  ) => {
    setActivating(true);
    setError("");
    setSuccess("");

    try {
      const response =
        await setActiveAcademicSession(
          session.id
        );

      setSuccess(
        response?.message ||
          `${session.session} is now active.`
      );

      await loadSessions();
    } catch (err) {
      console.error(err);

      setError(
        err.message ||
          "Unable to activate session."
      );
    } finally {
      setActivating(false);
    }
  };

  /* =========================
     FORMAT DATE
  ========================= */

  const formatDate = (date) => {
    if (!date) return "-";

    const parsed =
      new Date(`${date}T00:00:00`);

    if (
      Number.isNaN(
        parsed.getTime()
      )
    ) {
      return date;
    }

    return parsed.toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  };

  return (
    <>
      <div className="container-fluid py-2">

        {/* =========================
            PAGE HEADER
        ========================= */}

        <div className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-4">
          <div>
            <h5 className="font-weight-bolder mb-1">
              Academic Sessions
            </h5>

            <p className="text-sm text-secondary mb-0">
              Manage your school's academic
              years and sessions.
            </p>
          </div>

          <button
            type="button"
            className="btn bg-gradient-primary mb-0"
            onClick={openAddModal}
            disabled={loading}
          >
            <i className="bi bi-plus-lg me-2"></i>
            Add Academic Session
          </button>
        </div>

        {/* =========================
            ALERTS
        ========================= */}

        {success && (
          <div className="alert alert-success text-white text-sm">
            <i className="bi bi-check-circle-fill me-2"></i>
            {success}
          </div>
        )}

        {error && (
          <div className="alert alert-danger text-white text-sm">
            <i className="bi bi-exclamation-triangle-fill me-2"></i>

            <span>{error}</span>

            <button
              type="button"
              className="btn btn-link text-white text-sm p-0 ms-3"
              onClick={loadSessions}
            >
              Retry
            </button>
          </div>
        )}

        {/* =========================
            STAT CARDS
        ========================= */}

        <div className="row">

          <StatCard
            title="Total Sessions"
            value={sessions.length}
            icon="bi bi-calendar3"
            iconClass="bg-gradient-primary"
          />

          <StatCard
            title="Active Session"
            value={
              activeSession?.session ||
              "Not Set"
            }
            icon="bi bi-check-circle-fill"
            iconClass="bg-gradient-success"
          />

          <StatCard
            title="Upcoming Sessions"
            value={upcomingSessions}
            icon="bi bi-calendar-plus"
            iconClass="bg-gradient-info"
          />

          <StatCard
            title="Completed Sessions"
            value={completedSessions}
            icon="bi bi-calendar-check-fill"
            iconClass="bg-gradient-warning"
          />

        </div>

        {/* =========================
            TABLE CARD
        ========================= */}

        <div className="card mt-4">

          <div className="card-header pb-0">

            <div className="row align-items-center">

              <div className="col-lg-5">

                <h6 className="mb-1">
                  Academic Session List
                </h6>

                <p className="text-sm text-secondary mb-0">
                  View and manage all academic
                  sessions.
                </p>

              </div>

              <div className="col-lg-7 mt-3 mt-lg-0">

                <div className="row g-2 justify-content-lg-end">

                  <div className="col-md-7">

                    <div className="input-group input-group-outline">

                      <span className="input-group-text">
                        <i className="bi bi-search"></i>
                      </span>

                      <input
                        type="text"
                        className="form-control"
                        placeholder="Search session..."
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

                      <option value="upcoming">
                        Upcoming
                      </option>

                      <option value="completed">
                        Completed
                      </option>
                    </select>

                  </div>

                </div>

              </div>

            </div>

          </div>

          <div className="card-body px-0 pt-4">

            {/* LOADING */}

            {loading ? (
              <LoadingState />
            ) : (
              <>

                {/* EMPTY */}

                {filteredSessions.length ===
                0 ? (
                  <EmptyState
                    search={search}
                    onAdd={openAddModal}
                  />
                ) : (
                  <div className="table-responsive">

                    <table className="table align-items-center mb-0">

                      <thead>
                        <tr>

                          <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7 ps-4">
                            #
                          </th>

                          <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                            Academic Session
                          </th>

                          <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                            Start Date
                          </th>

                          <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                            End Date
                          </th>

                          <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                            Status
                          </th>

                          <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                            Description
                          </th>

                          <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7 text-center">
                            Actions
                          </th>

                        </tr>
                      </thead>

                      <tbody>

                        {filteredSessions.map(
                          (item, index) => (
                            <tr
                              key={item.id}
                            >

                              <td className="ps-4">
                                <p className="text-sm font-weight-bold mb-0">
                                  {index + 1}
                                </p>
                              </td>

                              <td>

                                <div className="d-flex align-items-center">

                                  <div className="avatar avatar-sm bg-gradient-primary rounded-circle me-3 d-flex align-items-center justify-content-center">
                                    <i className="bi bi-calendar-event text-white"></i>
                                  </div>

                                  <div>

                                    <h6 className="mb-0 text-sm">
                                      {item.session}
                                    </h6>

                                    {item.status ===
                                      "active" && (
                                      <span className="text-xs text-success">
                                        Current session
                                      </span>
                                    )}

                                  </div>

                                </div>

                              </td>

                              <td>
                                <p className="text-sm font-weight-bold mb-0">
                                  {formatDate(
                                    item.start_date
                                  )}
                                </p>
                              </td>

                              <td>
                                <p className="text-sm font-weight-bold mb-0">
                                  {formatDate(
                                    item.end_date
                                  )}
                                </p>
                              </td>

                              <td>
                                <StatusBadge
                                  status={
                                    item.status
                                  }
                                />
                              </td>

                              <td>
                                <p className="text-sm text-secondary mb-0">
                                  {item.description ||
                                    "—"}
                                </p>
                              </td>

                              <td className="text-center">

                                <div className="d-flex justify-content-center gap-1">

                                  {/* VIEW */}

                                  <button
                                    type="button"
                                    className="btn btn-link text-info p-2 mb-0"
                                    title="View"
                                    onClick={() =>
                                      openViewModal(
                                        item
                                      )
                                    }
                                  >
                                    <i className="bi bi-eye-fill"></i>
                                  </button>

                                  {/* EDIT */}

                                  <button
                                    type="button"
                                    className="btn btn-link text-primary p-2 mb-0"
                                    title="Edit"
                                    onClick={() =>
                                      openEditModal(
                                        item
                                      )
                                    }
                                  >
                                    <i className="bi bi-pencil-square"></i>
                                  </button>

                                  {/* SET ACTIVE */}

                                  {item.status !==
                                    "active" && (
                                    <button
                                      type="button"
                                      className="btn btn-link text-success p-2 mb-0"
                                      title="Set Active"
                                      disabled={
                                        activating
                                      }
                                      onClick={() =>
                                        handleSetActive(
                                          item
                                        )
                                      }
                                    >
                                      {activating ? (
                                        <span
                                          className="spinner-border spinner-border-sm"
                                          role="status"
                                        ></span>
                                      ) : (
                                        <i className="bi bi-check-circle-fill"></i>
                                      )}
                                    </button>
                                  )}

                                  {/* DELETE */}

                                  <button
                                    type="button"
                                    className="btn btn-link text-danger p-2 mb-0"
                                    title="Delete"
                                    onClick={() =>
                                      openDeleteModal(
                                        item
                                      )
                                    }
                                  >
                                    <i className="bi bi-trash-fill"></i>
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

                {/* FOOTER */}

                {filteredSessions.length >
                  0 && (
                  <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 px-4 pt-3">

                    <p className="text-sm text-secondary mb-0">
                      Showing{" "}
                      <strong>
                        {
                          filteredSessions.length
                        }
                      </strong>{" "}
                      of{" "}
                      <strong>
                        {sessions.length}
                      </strong>{" "}
                      sessions
                    </p>

                    {activeSession && (
                      <span className="badge bg-gradient-success">
                        <i className="bi bi-check-circle me-1"></i>
                        {activeSession.session}{" "}
                        Active
                      </span>
                    )}

                  </div>
                )}

              </>
            )}

          </div>

        </div>

      </div>

      {/* =========================
          ADD / EDIT MODAL
      ========================= */}

      {showModal && (
        <div
          className="modal-backdrop-custom"
          onMouseDown={(e) => {
            if (
              e.target ===
              e.currentTarget
            ) {
              closeModal();
            }
          }}
        >

          <div className="modal-dialog-custom">

            <div className="card border-0 shadow-lg">

              <div className="card-header pb-0">

                <div className="d-flex justify-content-between align-items-center">

                  <div>
                    <h5 className="mb-1">
                      {editingSession
                        ? "Edit Academic Session"
                        : "Add Academic Session"}
                    </h5>

                    <p className="text-sm text-secondary mb-0">
                      {editingSession
                        ? "Update academic session details."
                        : "Create a new academic session."}
                    </p>
                  </div>

                  <button
                    type="button"
                    className="btn btn-link text-secondary p-0"
                    onClick={closeModal}
                    disabled={saving}
                  >
                    <i className="bi bi-x-lg fs-5"></i>
                  </button>

                </div>

              </div>

              <form onSubmit={handleSubmit}>

                <div className="card-body">

                  {formError && (
                    <div className="alert alert-danger text-white text-sm">
                      <i className="bi bi-exclamation-circle me-2"></i>
                      {formError}
                    </div>
                  )}

                  <div className="row">

                    {/* SESSION */}

                    <div className="col-md-6 mb-3">

                      <label className="form-label text-sm font-weight-bold">
                        Academic Session *
                      </label>

                      <input
                        type="text"
                        name="session"
                        className="form-control"
                        placeholder="e.g. 2027-28"
                        value={
                          form.session
                        }
                        onChange={
                          handleChange
                        }
                        disabled={saving}
                      />

                    </div>

                    {/* STATUS */}

                    <div className="col-md-6 mb-3">

                      <label className="form-label text-sm font-weight-bold">
                        Status *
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
                        disabled={saving}
                      >

                        <option value="upcoming">
                          Upcoming
                        </option>

                        <option value="active">
                          Active
                        </option>

                        <option value="completed">
                          Completed
                        </option>

                      </select>

                    </div>

                    {/* START DATE */}

                    <div className="col-md-6 mb-3">

                      <label className="form-label text-sm font-weight-bold">
                        Start Date *
                      </label>

                      <input
                        type="date"
                        name="start_date"
                        className="form-control"
                        value={
                          form.start_date
                        }
                        onChange={
                          handleChange
                        }
                        disabled={saving}
                      />

                    </div>

                    {/* END DATE */}

                    <div className="col-md-6 mb-3">

                      <label className="form-label text-sm font-weight-bold">
                        End Date *
                      </label>

                      <input
                        type="date"
                        name="end_date"
                        className="form-control"
                        value={
                          form.end_date
                        }
                        onChange={
                          handleChange
                        }
                        disabled={saving}
                      />

                    </div>

                    {/* DESCRIPTION */}

                    <div className="col-12">

                      <label className="form-label text-sm font-weight-bold">
                        Description
                      </label>

                      <textarea
                        name="description"
                        className="form-control"
                        rows="3"
                        placeholder="Enter session description..."
                        value={
                          form.description
                        }
                        onChange={
                          handleChange
                        }
                        disabled={saving}
                      ></textarea>

                    </div>

                  </div>

                </div>

                <div className="card-footer pt-0">

                  <div className="d-flex justify-content-end gap-2">

                    <button
                      type="button"
                      className="btn btn-light mb-0"
                      onClick={closeModal}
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
                          <i className="bi bi-check-lg me-2"></i>

                          {editingSession
                            ? "Update Session"
                            : "Create Session"}
                        </>
                      )}

                    </button>

                  </div>

                </div>

              </form>

            </div>

          </div>

        </div>
      )}

      {/* =========================
          VIEW MODAL
      ========================= */}

      {showViewModal &&
        selectedSession && (
          <div
            className="modal-backdrop-custom"
            onMouseDown={(e) => {
              if (
                e.target ===
                e.currentTarget
              ) {
                closeViewModal();
              }
            }}
          >

            <div className="modal-dialog-custom">

              <div className="card border-0 shadow-lg">

                <div className="card-header pb-0">

                  <div className="d-flex justify-content-between align-items-center">

                    <div>
                      <h5 className="mb-1">
                        Session Details
                      </h5>

                      <p className="text-sm text-secondary mb-0">
                        Academic session information
                      </p>
                    </div>

                    <button
                      type="button"
                      className="btn btn-link text-secondary p-0"
                      onClick={
                        closeViewModal
                      }
                    >
                      <i className="bi bi-x-lg fs-5"></i>
                    </button>

                  </div>

                </div>

                <div className="card-body">

                  <div className="text-center mb-4">

                    <div className="icon icon-shape icon-xl bg-gradient-primary shadow text-center border-radius-xl mx-auto">
                      <i className="bi bi-calendar-event text-white text-lg"></i>
                    </div>

                    <h5 className="mt-3 mb-2">
                      {
                        selectedSession.session
                      }
                    </h5>

                    <StatusBadge
                      status={
                        selectedSession.status
                      }
                    />

                  </div>

                  <div className="row">

                    <DetailItem
                      label="Start Date"
                      value={formatDate(
                        selectedSession.start_date
                      )}
                      icon="bi bi-calendar-plus"
                    />

                    <DetailItem
                      label="End Date"
                      value={formatDate(
                        selectedSession.end_date
                      )}
                      icon="bi bi-calendar-minus"
                    />

                    <DetailItem
                      label="Status"
                      value={
                        selectedSession.status
                      }
                      icon="bi bi-check-circle"
                    />

                    <DetailItem
                      label="Description"
                      value={
                        selectedSession.description ||
                        "No description"
                      }
                      icon="bi bi-info-circle"
                    />

                  </div>

                </div>

                <div className="card-footer pt-0 text-end">

                  <button
                    type="button"
                    className="btn bg-gradient-primary mb-0"
                    onClick={
                      closeViewModal
                    }
                  >
                    Close
                  </button>

                </div>

              </div>

            </div>

          </div>
        )}

      {/* =========================
          DELETE MODAL
      ========================= */}

      {showDeleteModal &&
        deleteSession && (
          <div
            className="modal-backdrop-custom"
            onMouseDown={(e) => {
              if (
                e.target ===
                e.currentTarget
              ) {
                closeDeleteModal();
              }
            }}
          >

            <div className="modal-dialog-custom modal-sm-custom">

              <div className="card border-0 shadow-lg">

                <div className="card-body text-center p-4">

                  <div className="icon icon-shape icon-lg bg-gradient-danger shadow text-center border-radius-xl mx-auto">

                    <i className="bi bi-trash3-fill text-white text-lg"></i>

                  </div>

                  <h5 className="mt-4 mb-2">
                    Delete Session?
                  </h5>

                  <p className="text-sm text-secondary mb-4">

                    Are you sure you want to
                    delete{" "}

                    <strong>
                      {
                        deleteSession.session
                      }
                    </strong>
                    ?

                    <br />

                    This action cannot be
                    undone.

                  </p>

                  <div className="d-flex justify-content-center gap-2">

                    <button
                      type="button"
                      className="btn btn-light mb-0"
                      onClick={
                        closeDeleteModal
                      }
                      disabled={deleting}
                    >
                      Cancel
                    </button>

                    <button
                      type="button"
                      className="btn bg-gradient-danger mb-0"
                      onClick={
                        confirmDelete
                      }
                      disabled={deleting}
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
                          <i className="bi bi-trash3 me-2"></i>
                          Delete Session
                        </>
                      )}

                    </button>

                  </div>

                </div>

              </div>

            </div>

          </div>
        )}

      {/* MODAL CSS */}

      <style>{`
        .modal-backdrop-custom {
          position: fixed;
          inset: 0;
          z-index: 9999;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          background: rgba(17, 24, 39, 0.55);
          backdrop-filter: blur(4px);
        }

        .modal-dialog-custom {
          width: 100%;
          max-width: 650px;
          max-height: 90vh;
          overflow-y: auto;
        }

        .modal-sm-custom {
          max-width: 430px;
        }

        .modal-dialog-custom .card {
          border-radius: 1rem;
        }

        .modal-dialog-custom .card-header,
        .modal-dialog-custom .card-footer {
          background: transparent;
        }

        @media (max-width: 991.98px) {
          .table-responsive {
            overflow-x: auto;
          }
        }

        @media (max-width: 767.98px) {
          .modal-backdrop-custom {
            align-items: flex-start;
            padding-top: 40px;
          }

          .modal-dialog-custom {
            max-width: 100%;
          }
        }
      `}</style>
    </>
  );
}

/* =========================
   STAT CARD
========================= */

function StatCard({
  title,
  value,
  icon,
  iconClass,
}) {
  return (
    <div className="col-xl-3 col-sm-6 mb-4">

      <div className="card h-100">

        <div className="card-body p-3">

          <div className="row">

            <div className="col-8">

              <p className="text-sm mb-1 text-secondary">
                {title}
              </p>

              <h5 className="font-weight-bolder mb-0">
                {value}
              </h5>

            </div>

            <div className="col-4 text-end">

              <div
                className={`icon icon-shape ${iconClass} shadow text-center border-radius-md`}
              >
                <i
                  className={`${icon} text-lg opacity-10`}
                ></i>
              </div>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}

/* =========================
   STATUS BADGE
========================= */

function StatusBadge({
  status,
}) {
  const normalized =
    status?.toLowerCase();

  let badgeClass =
    "bg-gradient-secondary";

  let label =
    "Completed";

  if (normalized === "active") {
    badgeClass =
      "bg-gradient-success";

    label = "Active";
  }

  if (normalized === "upcoming") {
    badgeClass =
      "bg-gradient-info";

    label = "Upcoming";
  }

  return (
    <span
      className={`badge ${badgeClass} text-xxs`}
    >
      {label}
    </span>
  );
}

/* =========================
   DETAIL ITEM
========================= */

function DetailItem({
  label,
  value,
  icon,
}) {
  return (
    <div className="col-md-6 mb-3">

      <div className="p-3 border-radius-lg bg-gray-100">

        <div className="d-flex align-items-start">

          <i
            className={`${icon} text-primary me-2 mt-1`}
          ></i>

          <div>

            <p className="text-xs text-secondary mb-0">
              {label}
            </p>

            <p className="text-sm font-weight-bold text-dark mb-0">
              {value}
            </p>

          </div>

        </div>

      </div>

    </div>
  );
}

/* =========================
   LOADING STATE
========================= */

function LoadingState() {
  return (
    <div className="text-center py-6">

      <div
        className="spinner-border text-primary"
        role="status"
      >
        <span className="visually-hidden">
          Loading...
        </span>
      </div>

      <p className="text-sm text-secondary mt-3 mb-0">
        Loading academic sessions...
      </p>

    </div>
  );
}

/* =========================
   EMPTY STATE
========================= */

function EmptyState({
  search,
  onAdd,
}) {
  return (
    <div className="text-center py-6 px-4">

      <div className="icon icon-shape icon-lg bg-gradient-secondary shadow text-center border-radius-xl mx-auto mb-3">

        <i className="bi bi-calendar-x text-white text-lg"></i>

      </div>

      <h6 className="mb-1">
        No academic sessions found
      </h6>

      <p className="text-sm text-secondary mb-3">
        {search
          ? "No sessions match your search."
          : "No academic sessions have been created yet."}
      </p>

      {!search && (
        <button
          type="button"
          className="btn bg-gradient-primary btn-sm mb-0"
          onClick={onAdd}
        >
          <i className="bi bi-plus-lg me-2"></i>
          Add First Session
        </button>
      )}

    </div>
  );
}

export default AcademicSessions;

