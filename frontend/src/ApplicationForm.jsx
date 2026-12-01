import { useState } from "react";
import { createApplication, createCompany, updateApplication } from "./api";
import { SOURCES } from "./sources";

const emptyForm = {
  appliedCompanyId: "",
  endClientId: "",
  position: "",
  jobUrl: "",
  salaryMin: "",
  salaryMax: "",
  statusId: "",
  source: "",
  appliedDate: "",
  generalNotes: "",
  statusChangedAt: "", // only used when editing and the status changes
};

// Fills the form with an existing application (inputs need strings, not null).
function fromApplication(app) {
  return {
    appliedCompanyId: String(app.appliedCompany.id),
    endClientId: app.endClient ? String(app.endClient.id) : "",
    position: app.position ?? "",
    jobUrl: app.jobUrl ?? "",
    salaryMin: app.salaryMin ?? "",
    salaryMax: app.salaryMax ?? "",
    statusId: String(app.status.id),
    source: app.source ?? "",
    appliedDate: app.appliedDate ?? "",
    generalNotes: app.generalNotes ?? "",
    statusChangedAt: "",
  };
}

// `editing` = the application being edited (null/undefined = create a new one).
export default function ApplicationForm({
  companies, statuses, onSaved, onCompanyAdded, editing, onCancel,
}) {
  const [form, setForm] = useState(editing ? fromApplication(editing) : emptyForm);
  const statusChanged = editing && Number(form.statusId) !== editing.status.id;
  const [newCompany, setNewCompany] = useState("");
  const [error, setError] = useState(null);

  // Ένα handler για όλα τα πεδία: το name του input = το κλειδί στο state
  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault(); // να μην κάνει reload η σελίδα
    setError(null);
    try {
      const payload = {
        appliedCompanyId: Number(form.appliedCompanyId),
        endClientId: form.endClientId ? Number(form.endClientId) : null,
        position: form.position,
        jobUrl: form.jobUrl || null,
        salaryMin: form.salaryMin ? Number(form.salaryMin) : null,
        salaryMax: form.salaryMax ? Number(form.salaryMax) : null,
        statusId: Number(form.statusId),
        appliedDate: form.appliedDate || null,
        source: form.source || null,
        generalNotes: form.generalNotes || null,
      };
      if (editing) {
        await updateApplication(editing.id, {
          ...payload,
          statusChangedAt: statusChanged ? form.statusChangedAt || null : null,
        });
        onCancel(); // close the editor
      } else {
        await createApplication(payload);
        setForm(emptyForm);
      }
      onSaved();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAddCompany() {
    const name = newCompany.trim();
    if (!name) return;
    try {
      const company = await createCompany(name);
      setNewCompany("");
      onCompanyAdded(company);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="card">
      <h2>{editing ? `Edit application: ${editing.position}` : "Νέα αίτηση"}</h2>

      {!editing && (
        <div className="row">
          <input
            placeholder="Νέα εταιρεία (π.χ. Randstad)"
            value={newCompany}
            onChange={(e) => setNewCompany(e.target.value)}
          />
          <button type="button" onClick={handleAddCompany}>
            Προσθήκη εταιρείας
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="row">
          <select name="appliedCompanyId" value={form.appliedCompanyId} onChange={handleChange} required>
            <option value="">Εταιρεία αίτησης *</option>
            {companies.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>

          <select name="endClientId" value={form.endClientId} onChange={handleChange}>
            <option value="">Τελικός πελάτης (προαιρετικό)</option>
            {companies.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>

          <select name="statusId" value={form.statusId} onChange={handleChange} required>
            <option value="">Status *</option>
            {statuses.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>

          <select name="source" value={form.source} onChange={handleChange}>
            <option value="">Source (LinkedIn, referral...)</option>
            {SOURCES.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>

        <div className="row">
          <input name="position" placeholder="Θέση *" value={form.position} onChange={handleChange} required />
          <input name="jobUrl" placeholder="Link αγγελίας" value={form.jobUrl} onChange={handleChange} />
          <input name="appliedDate" type="date" value={form.appliedDate} onChange={handleChange} />
        </div>

        {statusChanged && (
          <div className="row">
            <label>
              Date of the status change (empty = today){" "}
              <input name="statusChangedAt" type="date" value={form.statusChangedAt} onChange={handleChange} />
            </label>
          </div>
        )}

        <div className="row">
          <input name="salaryMin" type="number" placeholder="Μισθός από" value={form.salaryMin} onChange={handleChange} />
          <input name="salaryMax" type="number" placeholder="Μισθός έως" value={form.salaryMax} onChange={handleChange} />
        </div>

        <textarea
          name="generalNotes"
          placeholder="Σημειώσεις"
          value={form.generalNotes}
          onChange={handleChange}
          rows={3}
        />

        <button type="submit">{editing ? "Save changes" : "Αποθήκευση"}</button>
        {editing && (
          <button type="button" onClick={onCancel}>Cancel</button>
        )}
        {error && <p className="error">{error}</p>}
      </form>
    </div>
  );
}