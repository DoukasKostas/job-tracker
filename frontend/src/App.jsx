import { useEffect, useState } from "react";
import {
  getApplications,
  getCompanies,
  getStatuses,
  updateApplication,
  deleteApplication,
} from "./api";
import ApplicationForm from "./ApplicationForm";

function App() {
  const [applications, setApplications] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [statuses, setStatuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  async function loadAll() {
    try {
      const [apps, comps, stats] = await Promise.all([
        getApplications(),
        getCompanies(),
        getStatuses(),
      ]);
      setApplications(apps);
      setCompanies(comps);
      setStatuses(stats);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleStatusChange(app, newStatusId) {
    try {
      await updateApplication(app.id, {
        appliedCompanyId: app.appliedCompany.id,
        endClientId: app.endClient ? app.endClient.id : null,
        position: app.position,
        jobUrl: app.jobUrl,
        salaryMin: app.salaryMin,
        salaryMax: app.salaryMax,
        statusId: Number(newStatusId),
        appliedDate: app.appliedDate,
        generalNotes: app.generalNotes,
      });
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(app) {
    if (!window.confirm(`Διαγραφή της αίτησης "${app.position}";`)) return;
    try {
      await deleteApplication(app.id);
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <p>Φόρτωση...</p>;

  return (
    <div>
      <h1>Job Tracker</h1>
      {error && <p className="error">Κάτι πήγε στραβά: {error}</p>}

      <ApplicationForm
        companies={companies}
        statuses={statuses}
        onSaved={loadAll}
        onCompanyAdded={(c) => setCompanies([...companies, c])}
      />

      <table>
        <thead>
          <tr>
            <th>Εταιρεία</th>
            <th>Τελικός πελάτης</th>
            <th>Θέση</th>
            <th>Μισθός</th>
            <th>Status</th>
            <th>Ημερομηνία</th>
            <th>Link</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {applications.map((app) => (
            <tr key={app.id}>
              <td>{app.appliedCompany.name}</td>
              <td>{app.endClient ? app.endClient.name : "-"}</td>
              <td>{app.position}</td>
              <td>
                {app.salaryMin || app.salaryMax
                  ? `${app.salaryMin ?? "?"} - ${app.salaryMax ?? "?"}`
                  : "-"}
              </td>
              <td>
                <select
                  value={app.status.id}
                  onChange={(e) => handleStatusChange(app, e.target.value)}
                >
                  {statuses.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </td>
              <td>{app.appliedDate ?? "-"}</td>
              <td>
                {app.jobUrl ? (
                  <a href={app.jobUrl} target="_blank" rel="noreferrer">Άνοιγμα</a>
                ) : (
                  "-"
                )}
              </td>
              <td>
                <button onClick={() => handleDelete(app)}>Διαγραφή</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {applications.length === 0 && <p>Δεν υπάρχουν αιτήσεις ακόμα.</p>}
    </div>
  );
}

export default App;