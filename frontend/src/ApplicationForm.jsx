import { useState } from "react";
import { createApplication, createCompany } from "./api";

const emptyForm = {
  appliedCompanyId: "",
  endClientId: "",
  position: "",
  jobUrl: "",
  salaryMin: "",
  salaryMax: "",
  statusId: "",
  appliedDate: "",
  generalNotes: "",
};

export default function ApplicationForm({ companies, statuses, onSaved, onCompanyAdded }) {
  const [form, setForm] = useState(emptyForm);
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
      await createApplication({
        appliedCompanyId: Number(form.appliedCompanyId),
        endClientId: form.endClientId ? Number(form.endClientId) : null,
        position: form.position,
        jobUrl: form.jobUrl || null,
        salaryMin: form.salaryMin ? Number(form.salaryMin) : null,
        salaryMax: form.salaryMax ? Number(form.salaryMax) : null,
        statusId: Number(form.statusId),
        appliedDate: form.appliedDate || null,
        generalNotes: form.generalNotes || null,
      });
      setForm(emptyForm);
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
      <h2>Νέα αίτηση</h2>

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
        </div>

        <div className="row">
          <input name="position" placeholder="Θέση *" value={form.position} onChange={handleChange} required />
          <input name="jobUrl" placeholder="Link αγγελίας" value={form.jobUrl} onChange={handleChange} />
          <input name="appliedDate" type="date" value={form.appliedDate} onChange={handleChange} />
        </div>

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

        <button type="submit">Αποθήκευση</button>
        {error && <p className="error">{error}</p>}
      </form>
    </div>
  );
}