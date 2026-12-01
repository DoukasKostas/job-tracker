import { Fragment, useEffect, useState } from "react";
import {
  getApplications,
  getCompanies,
  getStatuses,
  updateApplication,
  deleteApplication,
} from "./api";
import ApplicationForm from "./ApplicationForm";
import StatusHistory from "./StatusHistory";
import { SOURCES } from "./sources";

function ApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [statuses, setStatuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openHistoryId, setOpenHistoryId] = useState(null);
  const [editingApp, setEditingApp] = useState(null);
  const [historyVersion, setHistoryVersion] = useState(0);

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

  // Re-sends the whole application with one field changed (PUT replaces the record).
  async function saveChange(app, changes) {
    try {
      await updateApplication(app.id, {
        appliedCompanyId: app.appliedCompany.id,
        endClientId: app.endClient ? app.endClient.id : null,
        position: app.position,
        jobUrl: app.jobUrl,
        salaryMin: app.salaryMin,
        salaryMax: app.salaryMax,
        statusId: app.status.id,
        appliedDate: app.appliedDate,
        generalNotes: app.generalNotes,
        source: app.source,
        ...changes,
      });
      setHistoryVersion((v) => v + 1); // refresh any open history timeline
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  const handleStatusChange = (app, newStatusId) =>
    saveChange(app, { statusId: Number(newStatusId) });

  const handleSourceChange = (app, newSource) =>
    saveChange(app, { source: newSource || null });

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
        key={editingApp ? `edit-${editingApp.id}` : "new"}
        editing={editingApp}
        onCancel={() => setEditingApp(null)}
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
            <th>Source</th>
            <th>Status</th>
            <th>Ημερομηνία</th>
            <th>Link</th>
            <th></th>
            <th></th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {applications.map((app) => (
            <Fragment key={app.id}>
            <tr>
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
                  value={app.source ?? ""}
                  onChange={(e) => handleSourceChange(app, e.target.value)}
                >
                  <option value="">-</option>
                  {SOURCES.map((s) => (
                    <option key={s.value} value={s.value}>{s.label}</option>
                  ))}
                </select>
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
                <button
                  onClick={() => {
                    setEditingApp(app);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                >
                  Edit
                </button>
              </td>
              <td>
                <button
                  onClick={() =>
                    setOpenHistoryId(openHistoryId === app.id ? null : app.id)
                  }
                >
                  History
                </button>
              </td>
              <td>
                <button onClick={() => handleDelete(app)}>Διαγραφή</button>
              </td>
            </tr>
            {openHistoryId === app.id && (
              <tr className="history-row">
                <td colSpan={11}>
                  <StatusHistory
                    applicationId={app.id}
                    statuses={statuses}
                    refreshKey={historyVersion}
                    onChanged={loadAll}
                  />
                </td>
              </tr>
            )}
            </Fragment>
          ))}
        </tbody>
      </table>
      {applications.length === 0 && <p>Δεν υπάρχουν αιτήσεις ακόμα.</p>}
    </div>
  );
}

export default ApplicationsPage;