import { useEffect, useState } from "react";
import { getSankey } from "./api";
import SankeyChart from "./SankeyChart";

export default function StatsPage() {
  const [sankey, setSankey] = useState(null);
  const [noReplyDays, setNoReplyDays] = useState(30);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getSankey(noReplyDays)
      .then((data) => {
        if (cancelled) return;
        setSankey(data);
        setError(null);
      })
      .catch((err) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [noReplyDays]);

  return (
    <div>
      <h1>Stats</h1>

      <div className="card">
        <div className="stats-header">
          <h2>Job applications flow</h2>
          <label className="no-reply-setting">
            Count as “No reply” after{" "}
            <input
              type="number"
              min={1}
              value={noReplyDays}
              onChange={(e) => setNoReplyDays(Math.max(1, Number(e.target.value) || 1))}
            />{" "}
            days without an answer
          </label>
        </div>

        {error && <p className="error">Something went wrong: {error}</p>}
        {loading && !sankey && <p>Loading...</p>}

        {sankey && sankey.links.length === 0 && (
          <p>No applications yet. Add some on the Applications page.</p>
        )}

        {sankey && sankey.links.length > 0 && (
          <>
            <SankeyChart sankey={sankey} />
            <p className="chart-note">
              {sankey.totalApplications} applications in total. Applications that are still
              in an interview stage end at that stage; “Pending” are recent applications
              that haven’t been answered yet.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
