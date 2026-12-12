import { useCallback, useEffect, useMemo, useState } from "react";
import {
  createAcademicItem,
  deleteAcademicItem,
  getAcademicItems,
  getApiError,
  updateAcademicItem,
} from "../../services/academics";

const EMPTY = {};

function getValue(row, key) {
  return key.split(".").reduce((value, part) => value?.[part], row);
}

function normalizeRows(data) {
  return Array.isArray(data) ? data : [];
}

function displayValue(row, column) {
  const value = column.render
    ? column.render(row)
    : getValue(row, column.key);

  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Active" : "Inactive";
  return value;
}

function Field({ field, value, onChange, disabled, options }) {
  const common = {
    className: "form-control",
    name: field.name,
    value: value ?? "",
    onChange: (event) => onChange(field.name, event.target.value),
    disabled,
    required: Boolean(field.required),
    placeholder: field.placeholder || `Enter ${field.label.toLowerCase()}`,
  };

  return (
    <div className={field.col || "col-md-6"} key={field.name}>
      <label className="form-label text-sm">
        {field.label}
        {field.required && <span className="text-danger"> *</span>}
      </label>

      {field.type === "select" ? (
        <select {...common} className="form-select">
          <option value="">Select {field.label}</option>
          {(options || field.options || []).map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : field.type === "textarea" ? (
        <textarea {...common} rows={field.rows || 3} />
      ) : field.type === "checkbox" ? (
        <div className="form-check mt-2">
          <input
            className="form-check-input"
            type="checkbox"
            checked={Boolean(value)}
            disabled={disabled}
            onChange={(event) => onChange(field.name, event.target.checked)}
            id={`field-${field.name}`}
          />
          <label className="form-check-label" htmlFor={`field-${field.name}`}>
            {field.checkboxLabel || field.label}
          </label>
        </div>
      ) : (
        <input
          {...common}
          type={field.type || "text"}
          min={field.min}
          max={field.max}
          step={field.step}
        />
      )}
      {field.help && <small className="text-secondary">{field.help}</small>}
    </div>
  );
}

function ModalOverlay({ title, onClose, children, large = false }) {
  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
      style={{ background: "rgba(0,0,0,.55)", zIndex: 1050, padding: 16 }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="card w-100"
        style={{ maxWidth: large ? 850 : 620, maxHeight: "92vh", overflowY: "auto" }}
      >
        <div className="card-header d-flex justify-content-between align-items-center">
          <h6 className="mb-0">{title}</h6>
          <button className="btn btn-link text-secondary p-0 mb-0" onClick={onClose} type="button">
            <i className="bi bi-x-lg fs-5" />
          </button>
        </div>
        <div className="card-body">{children}</div>
      </div>
    </div>
  );
}

function SummaryCard({ title, value, icon, color }) {
  return (
    <div className="col-xl-3 col-sm-6 mb-3">
      <div className="card h-100">
        <div className="card-body p-3 d-flex justify-content-between align-items-center">
          <div>
            <p className="text-sm text-secondary mb-1">{title}</p>
            <h5 className="mb-0">{value}</h5>
          </div>
          <div className={`icon icon-shape shadow border-radius-md ${color || "bg-gradient-primary"}`}>
            <i className={`${icon} text-white`} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AcademicCrud({ config }) {
  const [rows, setRows] = useState([]);
  const [options, setOptions] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState("");
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const perPage = 10;

  const loadRows = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getAcademicItems(config.resource);
      setRows(normalizeRows(data));
      setPage(1);
    } catch (err) {
      setError(getApiError(err, `Failed to load ${config.title.toLowerCase()}.`));
    } finally {
      setLoading(false);
    }
  }, [config.resource, config.title]);

  const loadOptions = useCallback(async () => {
    const entries = await Promise.all(
      (config.fields || [])
        .filter((field) => field.optionsResource)
        .map(async (field) => {
          try {
            const data = await getAcademicItems(field.optionsResource);
            return [field.name, data.map((item) => ({
              value: item.id,
              label: field.optionLabel
                ? field.optionLabel(item)
                : item.full_name || item.name || item.subject_name || item.title || `#${item.id}`,
            }))];
          } catch {
            return [field.name, []];
          }
        })
    );
    setOptions(Object.fromEntries(entries));
  }, [config.fields]);

  useEffect(() => {
    loadRows();
    loadOptions();
  }, [loadRows, loadOptions]);

  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase();
    return rows.filter((row) => {
      const matchesSearch =
        !query ||
        config.columns.some((column) =>
          String(displayValue(row, column)).toLowerCase().includes(query)
        );

      const matchesStatus =
        !statusFilter ||
        String(row.status ?? row.is_active ?? "") === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [rows, search, statusFilter, config.columns]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / perPage));
  const currentPage = Math.min(page, totalPages);
  const visibleRows = filteredRows.slice((currentPage - 1) * perPage, currentPage * perPage);

  const summary = useMemo(() => ({
    total: rows.length,
    active: rows.filter((row) => row.is_active === true || row.status === "active").length,
    inactive: rows.filter((row) => row.is_active === false || row.status === "inactive").length,
  }), [rows]);

  const openCreate = () => {
    setSelected(null);
    setForm({ ...(config.defaults || {}) });
    setError("");
    setModal("form");
  };

  const openEdit = (row) => {
    setSelected(row);
    const next = {};
    config.fields.forEach((field) => {
      const value = row[field.name];
      next[field.name] = value === null || value === undefined ? "" : value;
    });
    setForm(next);
    setError("");
    setModal("form");
  };

  const closeModal = () => {
    if (submitting) return;
    setModal("");
    setSelected(null);
    setForm(EMPTY);
  };

  const changeForm = (name, value) => setForm((old) => ({ ...old, [name]: value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const payload = {};
      config.fields.forEach((field) => {
        let value = form[field.name];
        if (value === "") value = null;
        if (value !== null && field.type === "number") value = Number(value);
        if (field.type === "checkbox") value = Boolean(value);
        if (value !== null || field.sendNull) payload[field.name] = value;
      });

      if (selected) {
        await updateAcademicItem(config.resource, selected.id, payload);
        setSuccess(`${config.singular} updated successfully.`);
      } else {
        await createAcademicItem(config.resource, payload);
        setSuccess(`${config.singular} created successfully.`);
      }

      setModal("");
      setSelected(null);
      await loadRows();
    } catch (err) {
      setError(getApiError(err, `Unable to save ${config.singular.toLowerCase()}.`));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (row) => {
    const label = config.rowTitle ? config.rowTitle(row) : `#${row.id}`;
    if (!window.confirm(`Are you sure you want to delete ${label}?`)) return;

    try {
      setError("");
      setSuccess("");
      await deleteAcademicItem(config.resource, row.id);
      setSuccess(`${config.singular} deleted successfully.`);
      await loadRows();
    } catch (err) {
      setError(getApiError(err, `Unable to delete ${config.singular.toLowerCase()}.`));
    }
  };

  return (
    <>
      <div className="row mb-4">
        <div className="col-12">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
            <div>
              <h5 className="mb-1">{config.title}</h5>
              <p className="text-sm text-secondary mb-0">{config.description}</p>
            </div>
            <button type="button" className="btn bg-gradient-primary mb-0" onClick={openCreate}>
              <i className="bi bi-plus-lg me-2" /> Add {config.singular}
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger alert-dismissible fade show text-sm" role="alert">
          <i className="bi bi-exclamation-triangle me-2" />{error}
          <button type="button" className="btn-close" onClick={() => setError("")} />
        </div>
      )}
      {success && (
        <div className="alert alert-success alert-dismissible fade show text-sm" role="alert">
          <i className="bi bi-check-circle me-2" />{success}
          <button type="button" className="btn-close" onClick={() => setSuccess("")} />
        </div>
      )}

      <div className="row">
        <SummaryCard title={`Total ${config.title}`} value={summary.total} icon="bi bi-collection" />
        <SummaryCard title="Active" value={summary.active} icon="bi bi-check-circle" color="bg-gradient-success" />
        <SummaryCard title="Inactive" value={summary.inactive} icon="bi bi-pause-circle" color="bg-gradient-warning" />
        <SummaryCard title="Showing" value={filteredRows.length} icon="bi bi-list-ul" color="bg-gradient-info" />
      </div>

      <div className="card mb-4">
        <div className="card-header pb-0"><h6 className="mb-0">Search & Filters</h6></div>
        <div className="card-body">
          <div className="row g-3 align-items-end">
            <div className="col-lg-6 col-md-8">
              <label className="form-label text-sm">Search {config.title}</label>
              <div className="input-group">
                <span className="input-group-text"><i className="bi bi-search" /></span>
                <input className="form-control" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder={`Search ${config.title.toLowerCase()}...`} />
              </div>
            </div>
            <div className="col-lg-3 col-md-4">
              <label className="form-label text-sm">Status</label>
              <select className="form-select" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
                <option value="">All Status</option>
                <option value="true">Active</option>
                <option value="false">Inactive</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <div className="col-lg-3">
              <button className="btn btn-light mb-0 w-100" type="button" onClick={() => { setSearch(""); setStatusFilter(""); setPage(1); }}>
                <i className="bi bi-arrow-counterclockwise me-2" />Clear Filters
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header pb-0 d-flex justify-content-between">
          <h6 className="mb-0">{config.title} List</h6>
          <span className="text-sm text-secondary">{filteredRows.length} records</span>
        </div>
        <div className="card-body px-0 pb-2">
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status" />
              <p className="text-sm text-secondary mt-3 mb-0">Loading {config.title.toLowerCase()}...</p>
            </div>
          ) : filteredRows.length === 0 ? (
            <div className="text-center py-5 px-3">
              <i className="bi bi-inbox text-secondary" style={{ fontSize: 42 }} />
              <h6 className="mt-3">No records found</h6>
              <p className="text-sm text-secondary">Add a {config.singular.toLowerCase()} to get started.</p>
              <button className="btn btn-sm bg-gradient-primary" onClick={openCreate} type="button">Add {config.singular}</button>
            </div>
          ) : (
            <>
              <div className="table-responsive">
                <table className="table align-items-center mb-0">
                  <thead>
                    <tr>
                      <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">#</th>
                      {config.columns.map((column) => (
                        <th key={column.key} className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">{column.label}</th>
                      ))}
                      <th className="text-secondary opacity-7">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleRows.map((row, index) => (
                      <tr key={row.id}>
                        <td className="ps-4"><span className="text-xs font-weight-bold">{(currentPage - 1) * perPage + index + 1}</span></td>
                        {config.columns.map((column) => (
                          <td key={column.key}>
                            <span className="text-xs font-weight-bold">{displayValue(row, column)}</span>
                          </td>
                        ))}
                        <td>
                          <div className="d-flex gap-1">
                            <button type="button" className="btn btn-link text-info mb-0 px-2" title="View" onClick={() => { setSelected(row); setModal("view"); }}>
                              <i className="bi bi-eye" />
                            </button>
                            <button type="button" className="btn btn-link text-primary mb-0 px-2" title="Edit" onClick={() => openEdit(row)}>
                              <i className="bi bi-pencil-square" />
                            </button>
                            <button type="button" className="btn btn-link text-danger mb-0 px-2" title="Delete" onClick={() => handleDelete(row)}>
                              <i className="bi bi-trash" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2 px-4 pt-3">
                <p className="text-sm text-secondary mb-0">
                  Showing {(currentPage - 1) * perPage + 1}–{Math.min(currentPage * perPage, filteredRows.length)} of {filteredRows.length}
                </p>
                <div className="d-flex gap-2">
                  <button className="btn btn-sm btn-light mb-0" disabled={currentPage <= 1} onClick={() => setPage((p) => p - 1)}>Previous</button>
                  <span className="text-sm align-self-center">{currentPage} / {totalPages}</span>
                  <button className="btn btn-sm btn-light mb-0" disabled={currentPage >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {modal === "form" && (
        <ModalOverlay title={`${selected ? "Edit" : "Add"} ${config.singular}`} onClose={closeModal} large>
          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              {config.fields.map((field) => (
                <Field
                  key={field.name}
                  field={field}
                  value={form[field.name]}
                  onChange={changeForm}
                  disabled={submitting}
                  options={options[field.name]}
                />
              ))}
            </div>
            <div className="d-flex justify-content-end gap-2 mt-4">
              <button type="button" className="btn btn-light mb-0" onClick={closeModal} disabled={submitting}>Cancel</button>
              <button type="submit" className="btn bg-gradient-primary mb-0" disabled={submitting}>
                {submitting ? <><span className="spinner-border spinner-border-sm me-2" />Saving...</> : <><i className="bi bi-check2 me-2" />Save {config.singular}</>}
              </button>
            </div>
          </form>
        </ModalOverlay>
      )}

      {modal === "view" && selected && (
        <ModalOverlay title={`${config.singular} Details`} onClose={closeModal} large>
          {config.fields.map((field) => (
            <div className="d-flex border-bottom py-2" key={field.name}>
              <div className="text-sm text-secondary" style={{ width: 190, minWidth: 190 }}>{field.label}</div>
              <div className="text-sm font-weight-bold">{String(selected[field.name] ?? "—")}</div>
            </div>
          ))}
          <div className="d-flex justify-content-end mt-3">
            <button className="btn btn-light mb-0" onClick={closeModal} type="button">Close</button>
          </div>
        </ModalOverlay>
      )}
    </>
  );
}
