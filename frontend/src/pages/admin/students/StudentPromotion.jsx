import { useEffect, useMemo, useState } from "react";

import {
  getPromotionStudents,
  getPromotions,
  promoteStudents,
  getStudentPromotionHistory,
} from "../../../services/studentPromotions";


/* =========================================================
   CONSTANTS
========================================================= */

const CLASS_OPTIONS = [
  "Nursery",
  "LKG",
  "UKG",
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "11",
  "12",
];

const SECTION_OPTIONS = [
  "A",
  "B",
  "C",
  "D",
  "E",
];

const SESSION_OPTIONS = [
  "2025-26",
  "2026-27",
  "2027-28",
  "2028-29",
  "2029-30",
];

const BACKEND_URL = "http://127.0.0.1:8000";


/* =========================================================
   COMPONENT
========================================================= */

function StudentPromotion() {

  /* =======================================================
     DATA
  ======================================================= */

  const [students, setStudents] = useState([]);
  const [promotions, setPromotions] = useState([]);

  /* =======================================================
     SELECTION
  ======================================================= */

  const [selectedStudents, setSelectedStudents] = useState([]);

  /* =======================================================
     FILTERS
  ======================================================= */

  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const [sectionFilter, setSectionFilter] = useState("");

  /* =======================================================
     PROMOTION SETTINGS
  ======================================================= */

  const [currentSession, setCurrentSession] =
    useState("2025-26");

  const [newSession, setNewSession] =
    useState("2026-27");

  const [newClass, setNewClass] =
    useState("");

  const [newSection, setNewSection] =
    useState("");

  const [remarks, setRemarks] =
    useState("");

  /* =======================================================
     STATES
  ======================================================= */

  const [loading, setLoading] =
    useState(true);

  const [promoting, setPromoting] =
    useState(false);

  const [historyLoading, setHistoryLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  /* =======================================================
     HISTORY
  ======================================================= */

  const [showHistory, setShowHistory] =
    useState(false);

  const [historyStudent, setHistoryStudent] =
    useState(null);

  const [history, setHistory] =
    useState([]);


  /* =======================================================
     LOAD ELIGIBLE STUDENTS
  ======================================================= */

  async function loadStudents(customFilters = null) {

    try {
      setLoading(true);
      setError("");

      const filters =
        customFilters || {
          search: search.trim(),
          class_name: classFilter,
          section: sectionFilter,
        };

      const response =
        await getPromotionStudents(filters);

      console.log(
        "Promotion Students Response:",
        response
      );

      const data =
        Array.isArray(response)
          ? response
          : Array.isArray(response?.data)
          ? response.data
          : [];

      setStudents(data);

      /*
       * Remove selections which are no longer
       * present in the current result.
       */
      setSelectedStudents((previous) =>
        previous.filter((id) =>
          data.some(
            (student) => student.id === id
          )
        )
      );

    } catch (err) {

      console.error(
        "Promotion Students Error:",
        err
      );

      setStudents([]);
      setSelectedStudents([]);

      setError(
        err?.response?.data?.detail ||
        err?.message ||
        "Unable to load eligible students."
      );

    } finally {
      setLoading(false);
    }
  }


  /* =======================================================
     LOAD PROMOTION HISTORY
  ======================================================= */

  async function loadPromotions() {

    try {

      const response =
        await getPromotions();

      console.log(
        "Promotion History Response:",
        response
      );

      const data =
        Array.isArray(response)
          ? response
          : Array.isArray(response?.data)
          ? response.data
          : [];

      setPromotions(data);

    } catch (err) {

      console.error(
        "Promotion History Error:",
        err
      );

    }
  }


  /* =======================================================
     INITIAL LOAD
  ======================================================= */

  useEffect(() => {

    loadStudents();
    loadPromotions();

  }, []);


  /* =======================================================
     BODY SCROLL LOCK
  ======================================================= */

  useEffect(() => {

    if (showHistory) {

      document.body.classList.add(
        "modal-open"
      );

      document.body.style.overflow =
        "hidden";

    } else {

      document.body.classList.remove(
        "modal-open"
      );

      document.body.style.overflow =
        "";

    }

    return () => {

      document.body.classList.remove(
        "modal-open"
      );

      document.body.style.overflow =
        "";

    };

  }, [showHistory]);


  /* =======================================================
     SUMMARY
  ======================================================= */

  const summary = useMemo(() => {

    const eligible =
      students.length;

    const selected =
      selectedStudents.length;

    const alreadySelected =
      promotions.filter(
        (promotion) =>
          promotion.to_session ===
          newSession
      ).length;

    return {
      eligible,
      selected,
      alreadySelected,
    };

  }, [
    students,
    selectedStudents,
    promotions,
    newSession,
  ]);


  /* =======================================================
     SEARCH
  ======================================================= */

  function handleSearch() {

    loadStudents({
      search: search.trim(),
      class_name: classFilter,
      section: sectionFilter,
    });

  }


  /* =======================================================
     CLEAR FILTERS
  ======================================================= */

  function handleClearFilters() {

    setSearch("");
    setClassFilter("");
    setSectionFilter("");
    setSelectedStudents([]);

    loadStudents({
      search: "",
      class_name: "",
      section: "",
    });

  }


  /* =======================================================
     SELECT ALL
  ======================================================= */

  const allSelected =
    students.length > 0 &&
    students.every((student) =>
      selectedStudents.includes(
        student.id
      )
    );


  function handleSelectAll() {

    if (allSelected) {

      setSelectedStudents([]);

      return;
    }

    setSelectedStudents(
      students.map(
        (student) => student.id
      )
    );

  }


  /* =======================================================
     SELECT SINGLE
  ======================================================= */

  function handleSelectStudent(
    studentId
  ) {

    setSelectedStudents(
      (previous) => {

        if (
          previous.includes(studentId)
        ) {

          return previous.filter(
            (id) =>
              id !== studentId
          );

        }

        return [
          ...previous,
          studentId,
        ];

      }
    );

  }


  /* =======================================================
     VALIDATION
  ======================================================= */

  function validatePromotion() {

    if (
      selectedStudents.length === 0
    ) {
      return "Please select at least one student.";
    }

    if (!currentSession) {
      return "Current academic session is required.";
    }

    if (!newSession) {
      return "New academic session is required.";
    }

    if (
      currentSession === newSession
    ) {
      return "Current and new academic session cannot be the same.";
    }

    if (!newClass) {
      return "Please select the class to promote students to.";
    }

    return null;
  }


  /* =======================================================
     PROMOTE STUDENTS
  ======================================================= */

  async function handlePromotion() {

    setError("");
    setSuccess("");

    const validationError =
      validatePromotion();

    if (validationError) {

      setError(validationError);

      return;
    }

    const confirmed =
      window.confirm(
        `Are you sure you want to promote ${selectedStudents.length} selected student(s) to Class ${newClass} for ${newSession}?`
      );

    if (!confirmed) {
      return;
    }

    try {

      setPromoting(true);

      const response =
        await promoteStudents({
          student_ids:
            selectedStudents,

          from_session:
            currentSession,

          to_session:
            newSession,

          to_class:
            newClass,

          to_section:
            newSection,

          remarks:
            remarks.trim(),
        });

      console.log(
        "Promotion Response:",
        response
      );

      setSuccess(
        response?.message ||
        response?.data?.message ||
        `${selectedStudents.length} student(s) promoted successfully.`
      );

      setSelectedStudents([]);
      setRemarks("");

      await Promise.all([
        loadStudents({
          search: search.trim(),
          class_name: classFilter,
          section: sectionFilter,
        }),
        loadPromotions(),
      ]);

    } catch (err) {

      console.error(
        "Promotion Error:",
        err
      );

      setError(
        err?.response?.data?.detail ||
        err?.response?.data?.message ||
        err?.message ||
        "Student promotion failed."
      );

    } finally {

      setPromoting(false);

    }

  }


  /* =======================================================
     STUDENT HISTORY
  ======================================================= */

  async function openHistory(student) {

    setHistoryStudent(student);
    setHistory([]);
    setShowHistory(true);
    setHistoryLoading(true);
    setError("");

    try {

      const response =
        await getStudentPromotionHistory(
          student.id
        );

      console.log(
        "Student History Response:",
        response
      );

      const data =
        Array.isArray(response)
          ? response
          : Array.isArray(response?.data)
          ? response.data
          : [];

      setHistory(data);

    } catch (err) {

      console.error(
        "Student History Error:",
        err
      );

      setError(
        err?.response?.data?.detail ||
        err?.message ||
        "Unable to load student promotion history."
      );

    } finally {

      setHistoryLoading(false);

    }

  }


  /* =======================================================
     CLOSE HISTORY
  ======================================================= */

  function closeHistory() {

    setShowHistory(false);
    setHistoryStudent(null);
    setHistory([]);

  }


  /* =======================================================
     HELPERS
  ======================================================= */

  function getStudentName(student) {

    if (student?.name) {
      return student.name;
    }

    if (student?.full_name) {
      return student.full_name;
    }

    return (
      `${student?.first_name || ""} ${
        student?.last_name || ""
      }`.trim() ||
      "Unnamed Student"
    );

  }


  function getInitials(student) {

    const name =
      getStudentName(student);

    const parts =
      name.split(" ");

    if (parts.length === 1) {
      return (
        parts[0]
          ?.charAt(0)
          ?.toUpperCase() ||
        "S"
      );
    }

    return (
      `${parts[0]?.charAt(0) || ""}${
        parts[parts.length - 1]?.charAt(0) ||
        ""
      }`
        .toUpperCase()
    );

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


  function formatDate(date) {

    if (!date) {
      return "—";
    }

    const parsedDate =
      new Date(date);

    if (
      Number.isNaN(
        parsedDate.getTime()
      )
    ) {
      return date;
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


  function formatClass(
    className,
    section
  ) {

    if (!className) {
      return "—";
    }

    return `Class ${className}${
      section
        ? ` - ${section}`
        : ""
    }`;

  }


  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <>
      {/* ===================================================
          PAGE HEADER
      =================================================== */}

      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4">

        <div>

          <div className="d-flex align-items-center mb-1">

            <div className="icon icon-shape icon-sm bg-gradient-primary shadow text-center border-radius-md me-3">
              <i className="bi bi-arrow-up-circle-fill text-white"></i>
            </div>

            <div>

              <h4 className="font-weight-bolder mb-0">
                Student Promotion
              </h4>

              <p className="text-sm text-secondary mb-0">
                Promote students to the next academic
                session and maintain promotion history.
              </p>

            </div>

          </div>

        </div>


        <button
          type="button"
          className="btn bg-gradient-primary mb-0 mt-3 mt-md-0"
          onClick={handlePromotion}
          disabled={
            promoting ||
            selectedStudents.length === 0
          }
        >

          {promoting ? (
            <>
              <span
                className="spinner-border spinner-border-sm me-2"
                role="status"
              />
              Promoting...
            </>
          ) : (
            <>
              <i className="bi bi-arrow-up-circle me-2"></i>
              Promote Selected
              {selectedStudents.length > 0 &&
                ` (${selectedStudents.length})`}
            </>
          )}

        </button>

      </div>


      {/* ===================================================
          ALERTS
      =================================================== */}

      {error && (
        <div
          className="alert alert-danger alert-dismissible fade show"
          role="alert"
        >

          <i className="bi bi-exclamation-triangle-fill me-2"></i>

          {error}

          <button
            type="button"
            className="btn-close"
            aria-label="Close"
            onClick={() =>
              setError("")
            }
          />

        </div>
      )}


      {success && (
        <div
          className="alert alert-success alert-dismissible fade show"
          role="alert"
        >

          <i className="bi bi-check-circle-fill me-2"></i>

          {success}

          <button
            type="button"
            className="btn-close"
            aria-label="Close"
            onClick={() =>
              setSuccess("")
            }
          />

        </div>
      )}


      {/* ===================================================
          SUMMARY CARDS
      =================================================== */}

      <div className="row mb-4">

        {/* Eligible */}

        <div className="col-xl-3 col-md-6 mb-3">

          <div className="card h-100">

            <div className="card-body p-3">

              <div className="d-flex align-items-center">

                <div className="icon icon-shape icon-sm bg-gradient-primary shadow text-center border-radius-md">

                  <i className="bi bi-people-fill text-white"></i>

                </div>

                <div className="ms-3">

                  <p className="text-sm text-secondary mb-0">
                    Eligible Students
                  </p>

                  <h5 className="font-weight-bolder mb-0">
                    {loading
                      ? "..."
                      : summary.eligible}
                  </h5>

                </div>

              </div>

            </div>

          </div>

        </div>


        {/* Selected */}

        <div className="col-xl-3 col-md-6 mb-3">

          <div className="card h-100">

            <div className="card-body p-3">

              <div className="d-flex align-items-center">

                <div className="icon icon-shape icon-sm bg-gradient-success shadow text-center border-radius-md">

                  <i className="bi bi-check2-circle text-white"></i>

                </div>

                <div className="ms-3">

                  <p className="text-sm text-secondary mb-0">
                    Selected
                  </p>

                  <h5 className="font-weight-bolder mb-0">
                    {summary.selected}
                  </h5>

                </div>

              </div>

            </div>

          </div>

        </div>


        {/* Target */}

        <div className="col-xl-3 col-md-6 mb-3">

          <div className="card h-100">

            <div className="card-body p-3">

              <div className="d-flex align-items-center">

                <div className="icon icon-shape icon-sm bg-gradient-info shadow text-center border-radius-md">

                  <i className="bi bi-arrow-up-circle-fill text-white"></i>

                </div>

                <div className="ms-3">

                  <p className="text-sm text-secondary mb-0">
                    Promotion Target
                  </p>

                  <h5 className="font-weight-bolder mb-0">

                    {newClass
                      ? `Class ${newClass}`
                      : "Not Set"}

                  </h5>

                  {newSection && (
                    <p className="text-xs text-secondary mb-0">
                      Section {newSection}
                    </p>
                  )}

                </div>

              </div>

            </div>

          </div>

        </div>


        {/* New Session */}

        <div className="col-xl-3 col-md-6 mb-3">

          <div className="card h-100">

            <div className="card-body p-3">

              <div className="d-flex align-items-center">

                <div className="icon icon-shape icon-sm bg-gradient-warning shadow text-center border-radius-md">

                  <i className="bi bi-calendar3 text-white"></i>

                </div>

                <div className="ms-3">

                  <p className="text-sm text-secondary mb-0">
                    New Session
                  </p>

                  <h5 className="font-weight-bolder mb-0">
                    {newSession}
                  </h5>

                </div>

              </div>

            </div>

          </div>

        </div>

      </div>


      {/* ===================================================
          PROMOTION SETTINGS
      =================================================== */}

      <div className="card mb-4">

        <div className="card-header pb-0">

          <div className="d-flex align-items-center">

            <div className="icon icon-shape icon-sm bg-gradient-primary shadow text-center border-radius-md">

              <i className="bi bi-gear-fill text-white"></i>

            </div>

            <div className="ms-3">

              <h6 className="mb-1">
                Promotion Settings
              </h6>

              <p className="text-xs text-secondary mb-0">
                Configure source and destination academic details.
              </p>

            </div>

          </div>

        </div>


        <div className="card-body">

          <div className="row">

            {/* Current Session */}

            <div className="col-lg-3 col-md-6 mb-3">

              <label className="form-label text-sm">
                Current Session
              </label>

              <select
                className="form-select"
                value={currentSession}
                onChange={(e) =>
                  setCurrentSession(
                    e.target.value
                  )
                }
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


            {/* New Session */}

            <div className="col-lg-3 col-md-6 mb-3">

              <label className="form-label text-sm">
                New Session
              </label>

              <select
                className="form-select"
                value={newSession}
                onChange={(e) =>
                  setNewSession(
                    e.target.value
                  )
                }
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


            {/* Target Class */}

            <div className="col-lg-3 col-md-6 mb-3">

              <label className="form-label text-sm">
                Promote To Class
              </label>

              <select
                className="form-select"
                value={newClass}
                onChange={(e) =>
                  setNewClass(
                    e.target.value
                  )
                }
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
                      Class {className}
                    </option>
                  )
                )}

              </select>

            </div>


            {/* Target Section */}

            <div className="col-lg-3 col-md-6 mb-3">

              <label className="form-label text-sm">
                New Section
              </label>

              <select
                className="form-select"
                value={newSection}
                onChange={(e) =>
                  setNewSection(
                    e.target.value
                  )
                }
              >

                <option value="">
                  Not Assigned
                </option>

                {SECTION_OPTIONS.map(
                  (section) => (
                    <option
                      key={section}
                      value={section}
                    >
                      Section {section}
                    </option>
                  )
                )}

              </select>

            </div>

          </div>


          {/* Remarks */}

          <div className="row">

            <div className="col-12">

              <label className="form-label text-sm">
                Promotion Remarks
              </label>

              <textarea
                className="form-control"
                rows="2"
                placeholder="Optional remarks about this promotion..."
                value={remarks}
                onChange={(e) =>
                  setRemarks(
                    e.target.value
                  )
                }
              />

            </div>

          </div>


          {/* Warning */}

          {currentSession ===
            newSession && (
            <div className="alert alert-warning mt-3 mb-0">

              <i className="bi bi-exclamation-circle me-2"></i>

              Current and new academic sessions
              must be different.

            </div>
          )}

        </div>

      </div>


      {/* ===================================================
          FILTERS
      =================================================== */}

      <div className="card mb-4">

        <div className="card-header pb-0">

          <h6 className="mb-1">
            Find Students
          </h6>

          <p className="text-xs text-secondary mb-0">
            Search and filter eligible students before promotion.
          </p>

        </div>


        <div className="card-body">

          <div className="row align-items-end">

            {/* Search */}

            <div className="col-xl-5 col-lg-5 col-md-6 mb-3">

              <label className="form-label text-sm">
                Search Student
              </label>

              <div className="input-group">

                <span className="input-group-text">
                  <i className="bi bi-search"></i>
                </span>

                <input
                  type="text"
                  className="form-control"
                  placeholder="Name, admission number or student ID"
                  value={search}
                  onChange={(e) =>
                    setSearch(
                      e.target.value
                    )
                  }
                  onKeyDown={(e) => {

                    if (
                      e.key === "Enter"
                    ) {
                      handleSearch();
                    }

                  }}
                />

              </div>

            </div>


            {/* Class */}

            <div className="col-xl-2 col-lg-2 col-md-3 mb-3">

              <label className="form-label text-sm">
                Current Class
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

                <option value="">
                  All Classes
                </option>

                {CLASS_OPTIONS.map(
                  (className) => (
                    <option
                      key={className}
                      value={className}
                    >
                      Class {className}
                    </option>
                  )
                )}

              </select>

            </div>


            {/* Section */}

            <div className="col-xl-2 col-lg-2 col-md-3 mb-3">

              <label className="form-label text-sm">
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

                <option value="">
                  All Sections
                </option>

                {SECTION_OPTIONS.map(
                  (section) => (
                    <option
                      key={section}
                      value={section}
                    >
                      Section {section}
                    </option>
                  )
                )}

              </select>

            </div>


            {/* Buttons */}

            <div className="col-xl-3 col-lg-3 mb-3">

              <div className="d-flex gap-2">

                <button
                  type="button"
                  className="btn bg-gradient-primary mb-0 flex-grow-1"
                  onClick={handleSearch}
                  disabled={loading}
                >

                  {loading ? (
                    <span className="spinner-border spinner-border-sm me-2"></span>
                  ) : (
                    <i className="bi bi-search me-2"></i>
                  )}

                  Search

                </button>


                <button
                  type="button"
                  className="btn btn-outline-secondary mb-0"
                  onClick={
                    handleClearFilters
                  }
                >
                  <i className="bi bi-arrow-counterclockwise me-1"></i>
                  Clear
                </button>

              </div>

            </div>

          </div>

        </div>

      </div>


      {/* ===================================================
          ELIGIBLE STUDENTS
      =================================================== */}

      <div className="card mb-4">

        <div className="card-header pb-0">

          <div className="d-flex flex-wrap justify-content-between align-items-center">

            <div>

              <h6 className="mb-1">
                Eligible Students
              </h6>

              <p className="text-xs text-secondary mb-0">

                {students.length} eligible student
                {students.length !== 1
                  ? "s"
                  : ""}

                {" · "}

                {selectedStudents.length} selected

              </p>

            </div>


            {selectedStudents.length > 0 && (

              <div className="d-flex align-items-center gap-2 mt-2 mt-md-0">

                <span className="badge bg-gradient-success">
                  {selectedStudents.length} Selected
                </span>

                <button
                  type="button"
                  className="btn btn-sm bg-gradient-primary mb-0"
                  onClick={
                    handlePromotion
                  }
                  disabled={promoting}
                >

                  <i className="bi bi-arrow-up-circle me-1"></i>

                  Promote

                </button>

              </div>

            )}

          </div>

        </div>


        <div className="card-body px-0 pt-0">

          <div className="table-responsive">

            <table className="table align-items-center mb-0">

              <thead>

                <tr>

                  <th className="ps-4">

                    <div className="form-check mb-0">

                      <input
                        className="form-check-input"
                        type="checkbox"
                        checked={
                          allSelected
                        }
                        onChange={
                          handleSelectAll
                        }
                        disabled={
                          students.length ===
                          0
                        }
                      />

                    </div>

                  </th>

                  <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                    Student
                  </th>

                  <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                    Admission No.
                  </th>

                  <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                    Current Class
                  </th>

                  <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                    Section
                  </th>

                  <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                    Status
                  </th>

                  <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                    Action
                  </th>

                </tr>

              </thead>


              <tbody>

                {/* Loading */}

                {loading && (

                  <tr>

                    <td
                      colSpan="7"
                      className="text-center py-5"
                    >

                      <div
                        className="spinner-border text-primary"
                        role="status"
                      />

                      <p className="text-sm text-secondary mt-3 mb-0">
                        Loading eligible students...
                      </p>

                    </td>

                  </tr>

                )}


                {/* Empty */}

                {!loading &&
                  students.length ===
                    0 && (

                  <tr>

                    <td
                      colSpan="7"
                      className="text-center py-5"
                    >

                      <div className="icon icon-shape icon-lg bg-gradient-secondary shadow mx-auto mb-3 border-radius-md">

                        <i className="bi bi-people-fill text-white"></i>

                      </div>

                      <h6 className="mb-1">
                        No Eligible Students
                      </h6>

                      <p className="text-sm text-secondary mb-0">
                        No active students match
                        the selected filters.
                      </p>

                    </td>

                  </tr>

                )}


                {/* Students */}

                {!loading &&
                  students.length > 0 &&
                  students.map(
                    (student) => {

                      const selected =
                        selectedStudents.includes(
                          student.id
                        );

                      const studentName =
                        getStudentName(
                          student
                        );

                      return (
                        <tr
                          key={
                            student.id
                          }
                          className={
                            selected
                              ? "bg-gray-100"
                              : ""
                          }
                        >

                          {/* Checkbox */}

                          <td className="ps-4">

                            <div className="form-check mb-0">

                              <input
                                className="form-check-input"
                                type="checkbox"
                                checked={
                                  selected
                                }
                                onChange={() =>
                                  handleSelectStudent(
                                    student.id
                                  )
                                }
                              />

                            </div>

                          </td>


                          {/* Student */}

                          <td>

                            <div className="d-flex align-items-center px-2 py-1">

                              {student.photo ? (

                                <img
                                  src={getPhotoUrl(
                                    student.photo
                                  )}
                                  alt={
                                    studentName
                                  }
                                  className="avatar avatar-sm me-3"
                                  style={{
                                    objectFit:
                                      "cover",
                                  }}
                                />

                              ) : (

                                <div className="avatar avatar-sm me-3 bg-gradient-primary d-flex align-items-center justify-content-center">

                                  <span className="text-white text-xs font-weight-bold">
                                    {getInitials(
                                      student
                                    )}
                                  </span>

                                </div>

                              )}


                              <div>

                                <h6 className="mb-0 text-sm">
                                  {studentName}
                                </h6>

                                <p className="text-xs text-secondary mb-0">

                                  ID:{" "}
                                  {student.student_id ||
                                    "—"}

                                </p>

                              </div>

                            </div>

                          </td>


                          {/* Admission */}

                          <td>

                            <span className="text-xs font-weight-bold">

                              {student.admission_number ||
                                "—"}

                            </span>

                            {student.admission_date && (
                              <p className="text-xs text-secondary mb-0">
                                {formatDate(
                                  student.admission_date
                                )}
                              </p>
                            )}

                          </td>


                          {/* Class */}

                          <td>

                            <span className="badge badge-sm bg-gradient-info">

                              {formatClass(
                                student.class_name,
                                null
                              )}

                            </span>

                          </td>


                          {/* Section */}

                          <td>

                            <span className="text-xs font-weight-bold">

                              {student.section ||
                                "—"}

                            </span>

                          </td>


                          {/* Status */}

                          <td>

                            <span className="badge badge-sm bg-gradient-success">
                              {student.status ||
                                "Active"}
                            </span>

                          </td>


                          {/* History */}

                          <td>

                            <button
                              type="button"
                              className="btn btn-link text-primary text-sm px-2 mb-0"
                              onClick={() =>
                                openHistory(
                                  student
                                )
                              }
                            >

                              <i className="bi bi-clock-history me-1"></i>

                              History

                            </button>

                          </td>

                        </tr>
                      );

                    }
                  )}

              </tbody>

            </table>

          </div>

        </div>

      </div>


      {/* ===================================================
          RECENT PROMOTIONS
      =================================================== */}

      <div className="card mb-4">

        <div className="card-header pb-0">

          <div className="d-flex justify-content-between align-items-center">

            <div>

              <h6 className="mb-1">
                Recent Promotions
              </h6>

              <p className="text-xs text-secondary mb-0">
                Latest student promotion records.
              </p>

            </div>

            <span className="badge bg-gradient-primary">
              {promotions.length} Records
            </span>

          </div>

        </div>


        <div className="card-body px-0 pt-0">

          <div className="table-responsive">

            <table className="table align-items-center mb-0">

              <thead>

                <tr>

                  <th className="ps-4 text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                    Student
                  </th>

                  <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                    Previous Class
                  </th>

                  <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                    Promoted To
                  </th>

                  <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                    Session
                  </th>

                  <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                    Date
                  </th>

                </tr>

              </thead>


              <tbody>

                {promotions.length ===
                0 ? (

                  <tr>

                    <td
                      colSpan="5"
                      className="text-center py-5"
                    >

                      <div className="icon icon-shape icon-lg bg-gradient-secondary shadow mx-auto mb-3 border-radius-md">

                        <i className="bi bi-arrow-up-circle text-white"></i>

                      </div>

                      <h6 className="mb-1">
                        No Promotion Records
                      </h6>

                      <p className="text-sm text-secondary mb-0">
                        Promotion records will
                        appear here after students
                        are promoted.
                      </p>

                    </td>

                  </tr>

                ) : (

                  promotions
                    .slice(0, 10)
                    .map(
                      (promotion) => (

                        <tr
                          key={
                            promotion.id
                          }
                        >

                          <td className="ps-4">

                            <div className="d-flex align-items-center">

                              <div className="avatar avatar-sm bg-gradient-primary me-3 d-flex align-items-center justify-content-center">

                                <span className="text-white text-xs font-weight-bold">

                                  {(
                                    promotion.student_name ||
                                    "S"
                                  )
                                    .charAt(0)
                                    .toUpperCase()}

                                </span>

                              </div>

                              <div>

                                <span className="text-sm font-weight-bold d-block">

                                  {
                                    promotion.student_name ||
                                    "Unknown Student"
                                  }

                                </span>

                                <span className="text-xs text-secondary">

                                  {
                                    promotion.admission_number ||
                                    "—"
                                  }

                                </span>

                              </div>

                            </div>

                          </td>


                          <td>

                            <span className="text-xs font-weight-bold">

                              {formatClass(
                                promotion.from_class,
                                promotion.from_section
                              )}

                            </span>

                          </td>


                          <td>

                            <span className="badge badge-sm bg-gradient-success">

                              {formatClass(
                                promotion.to_class,
                                promotion.to_section
                              )}

                            </span>

                          </td>


                          <td>

                            <span className="text-xs font-weight-bold">

                              {
                                promotion.to_session ||
                                "—"
                              }

                            </span>

                          </td>


                          <td>

                            <span className="text-xs text-secondary">

                              {formatDate(
                                promotion.promotion_date
                              )}

                            </span>

                          </td>

                        </tr>

                      )
                    )

                )}

              </tbody>

            </table>

          </div>

        </div>

      </div>


      {/* ===================================================
          PROMOTION HISTORY MODAL
      =================================================== */}

      {showHistory &&
        historyStudent && (

        <div
          className="modal fade show d-block"
          tabIndex="-1"
          role="dialog"
          aria-modal="true"
          style={{
            backgroundColor:
              "rgba(0,0,0,0.55)",
            zIndex: 1055,
          }}
        >

          <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">

            <div className="modal-content">


              {/* Header */}

              <div className="modal-header">

                <div className="d-flex align-items-center">

                  <div className="avatar avatar-md bg-gradient-primary me-3 d-flex align-items-center justify-content-center">

                    <span className="text-white font-weight-bold">

                      {getInitials(
                        historyStudent
                      )}

                    </span>

                  </div>

                  <div>

                    <h5 className="modal-title mb-1">
                      Promotion History
                    </h5>

                    <p className="text-sm text-secondary mb-0">

                      {getStudentName(
                        historyStudent
                      )}

                      {" · "}

                      {
                        historyStudent.admission_number ||
                        "No Admission No."
                      }

                    </p>

                  </div>

                </div>


                <button
                  type="button"
                  className="btn-close"
                  aria-label="Close"
                  onClick={
                    closeHistory
                  }
                />

              </div>


              {/* Body */}

              <div className="modal-body">

                {/* Student summary */}

                <div className="card bg-gray-100 border-0 mb-4">

                  <div className="card-body p-3">

                    <div className="row">

                      <div className="col-md-4 mb-2 mb-md-0">

                        <small className="text-secondary d-block">
                          Student
                        </small>

                        <strong className="text-sm">
                          {getStudentName(
                            historyStudent
                          )}
                        </strong>

                      </div>

                      <div className="col-md-4 mb-2 mb-md-0">

                        <small className="text-secondary d-block">
                          Current Class
                        </small>

                        <strong className="text-sm">

                          {formatClass(
                            historyStudent.class_name,
                            historyStudent.section
                          )}

                        </strong>

                      </div>

                      <div className="col-md-4">

                        <small className="text-secondary d-block">
                          Student ID
                        </small>

                        <strong className="text-sm">

                          {
                            historyStudent.student_id ||
                            "—"
                          }

                        </strong>

                      </div>

                    </div>

                  </div>

                </div>


                {/* Loading */}

                {historyLoading && (

                  <div className="text-center py-5">

                    <div
                      className="spinner-border text-primary"
                      role="status"
                    />

                    <p className="text-sm text-secondary mt-3 mb-0">
                      Loading promotion history...
                    </p>

                  </div>

                )}


                {/* Empty */}

                {!historyLoading &&
                  history.length ===
                    0 && (

                  <div className="text-center py-5">

                    <div className="icon icon-shape icon-lg bg-gradient-secondary shadow mx-auto mb-3 border-radius-md">

                      <i className="bi bi-clock-history text-white"></i>

                    </div>

                    <h6 className="mb-1">
                      No Promotion History
                    </h6>

                    <p className="text-sm text-secondary mb-0">
                      No promotion records have
                      been created for this student.
                    </p>

                  </div>

                )}


                {/* History Timeline */}

                {!historyLoading &&
                  history.length > 0 && (

                  <div>

                    {history.map(
                      (item, index) => (

                        <div
                          key={
                            item.id ||
                            index
                          }
                          className="d-flex position-relative mb-4"
                        >

                          <div className="d-flex flex-column align-items-center">

                            <div className="icon icon-shape icon-sm bg-gradient-success shadow text-center border-radius-md flex-shrink-0">

                              <i className="bi bi-arrow-up text-white"></i>

                            </div>

                            {index !==
                              history.length -
                                1 && (
                              <div
                                style={{
                                  width:
                                    "2px",
                                  flex: 1,
                                  background:
                                    "#dee2e6",
                                  marginTop:
                                    "6px",
                                }}
                              />
                            )}

                          </div>


                          <div className="ms-3 flex-grow-1">

                            <div className="card border shadow-none">

                              <div className="card-body p-3">

                                <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">

                                  <div>

                                    <h6 className="text-sm font-weight-bold mb-1">

                                      {formatClass(
                                        item.from_class,
                                        item.from_section
                                      )}

                                      <i className="bi bi-arrow-right mx-2 text-primary"></i>

                                      {formatClass(
                                        item.to_class,
                                        item.to_section
                                      )}

                                    </h6>

                                    <p className="text-xs text-secondary mb-0">

                                      {
                                        item.from_session ||
                                        "—"
                                      }

                                      <i className="bi bi-arrow-right mx-2"></i>

                                      {
                                        item.to_session ||
                                        "—"
                                      }

                                    </p>

                                  </div>


                                  <span className="badge badge-sm bg-gradient-success">

                                    Promoted

                                  </span>

                                </div>


                                <hr className="horizontal dark my-3" />


                                <div className="row">

                                  <div className="col-md-6">

                                    <small className="text-secondary d-block">
                                      Promotion Date
                                    </small>

                                    <span className="text-xs font-weight-bold">

                                      {formatDate(
                                        item.promotion_date
                                      )}

                                    </span>

                                  </div>


                                  <div className="col-md-6">

                                    <small className="text-secondary d-block">
                                      Remarks
                                    </small>

                                    <span className="text-xs font-weight-bold">

                                      {item.remarks ||
                                        "No remarks"}

                                    </span>

                                  </div>

                                </div>

                              </div>

                            </div>

                          </div>

                        </div>

                      )
                    )}

                  </div>

                )}

              </div>


              {/* Footer */}

              <div className="modal-footer">

                <button
                  type="button"
                  className="btn btn-light mb-0"
                  onClick={
                    closeHistory
                  }
                >
                  Close
                </button>

              </div>

            </div>

          </div>

        </div>

      )}

    </>
  );
}


export default StudentPromotion;

