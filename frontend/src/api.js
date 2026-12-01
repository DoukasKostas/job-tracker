const BASE_URL = "http://localhost:8080/api";

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    throw new Error(`Σφάλμα ${res.status} από τον server`);
  }
  return res.status === 204 ? null : res.json();
}

export const getApplications = () => request("/applications");
export const getCompanies = () => request("/companies");
export const getStatuses = () => request("/statuses");

export const createCompany = (name) =>
  request("/companies", { method: "POST", body: JSON.stringify({ name }) });

export const createApplication = (data) =>
  request("/applications", { method: "POST", body: JSON.stringify(data) });

export const updateApplication = (id, data) =>
  request(`/applications/${id}`, { method: "PUT", body: JSON.stringify(data) });

export const deleteApplication = (id) =>
  request(`/applications/${id}`, { method: "DELETE" });

export const getStatusChanges = (applicationId) =>
  request(`/applications/${applicationId}/status-changes`);

export const addStatusChange = (applicationId, data) =>
  request(`/applications/${applicationId}/status-changes`, {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateStatusChange = (id, data) =>
  request(`/status-changes/${id}`, { method: "PUT", body: JSON.stringify(data) });

export const deleteStatusChange = (id) =>
  request(`/status-changes/${id}`, { method: "DELETE" });
export const getSankey = (noReplyDays = 30) =>
  request(`/stats/sankey?noReplyDays=${noReplyDays}`);
