import { useCallback, useEffect, useState } from "react";
import {
  addStatusChange,
  deleteStatusChange,
  getStatusChanges,
  updateStatusChange,
} from "./api";

const today = () => new Date().toISOString().slice(0, 10);

// Editable timeline of an application's status changes.
// - change the date or the status of any entry
// - delete an entry
// - add a previous (or later) state with its own date
// `onChanged` is called after every change so the parent can refresh the
// application's current status (it always follows the latest entry).
export default function StatusHistory({ applicationId, statuses, refreshKey, onChanged }) {
  const [changes, setChanges] = useState(null);
  const [error, setError] = useState(null);
  const [newStatusId, setNewStatusId] = useState("");
  const [newDate, setNewDate] = useState(today());

  const load = useCallback(async () => {
    try {
      setChanges(await getStatusChanges(applicationId));
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  }, [applicationId]);

  useEffect(() => {
    load();
  }, [load, refreshKey]);

  async function run(action) {
    try {
      await action();
      await load();
      onChanged?.();
    } catch (err) {
      setError(err.message);
    }
  }

  const handleEdit = (change, patch) => {
    const next = {
      toStatusId: patch.toStatusId ?? change.toStatus.id,
      changedAt: patch.changedAt ?? change.changedAt,
    };
    if (!next.changedAt) return;
    if (next.toStatusId === change.toStatus.id && next.changedAt === change.changedAt) return;
    return run(() => updateStatusChange(change.id, next));
  };

  const handleDelete = (change) => {
    if (!window.confirm(`Delete the entry "${change.toStatus.name}" (${change.changedAt})?`)) return;
    return run(() => deleteStatusChange(change.id));
  };

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newStatusId || !newDate) return;
    return run(async () => {
      await addStatusChange(applicationId, {
        toStatusId: Number(newStatusId),
        changedAt: newDate,
      });
      setNewStatusId("");
    });
  };

  if (!changes) return error ? <p className="error">{error}</p> : <p>Loading history...</p>;

  return (
    <div>
      {error && <p className="error">{error}</p>}

      <ol className="timeline">
        {changes.map((c) => (
          // key includes the values so the uncontrolled inputs reset after a reload
          <li key={`${c.id}-${c.changedAt}-${c.toStatus.id}`}>
            <input
              type="date"
              defaultValue={c.changedAt}
              onBlur={(e) => handleEdit(c, { changedAt: e.target.value })}
            />
            <select
              defaultValue={c.toStatus.id}
              onChange={(e) => handleEdit(c, { toStatusId: Number(e.target.value) })}
            >
              {statuses.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
            <span className="muted">
              {c.fromStatus ? `from ${c.fromStatus.name}` : "first status"}
            </span>
            <button
              type="button"
              onClick={() => handleDelete(c)}
              disabled={changes.length <= 1}
              title={changes.length <= 1 ? "An application needs at least one entry" : "Delete entry"}
            >
              ✕
            </button>
          </li>
        ))}
      </ol>

      <form className="timeline add-state" onSubmit={handleAdd}>
        <strong>Add a state:</strong>
        <input type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} required />
        <select value={newStatusId} onChange={(e) => setNewStatusId(e.target.value)} required>
          <option value="">Status...</option>
          {statuses.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
        <button type="submit">Add</button>
      </form>
    </div>
  );
}
