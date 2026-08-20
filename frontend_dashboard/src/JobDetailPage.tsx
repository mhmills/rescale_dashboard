import { useParams } from "react-router-dom";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { STATUS_OPTIONS } from "./types/job";
import "./JobDetailPage.css";

type JobStatusEntry = {
  id: number;
  status_type: string;
  timestamp: string;
};

type JobDetail = {
  id: number;
  name: string;
  created_at: string;
  updated_at: string;
  latest_status?: string | null;
  statuses: JobStatusEntry[];
};

type HistorySort = "newest" | "oldest";

function formatTimestamp(timestamp: string) {
  return new Date(timestamp).toLocaleString();
}

/**
 * Function component for displaying the details of a specific job, including its status history and the ability to
 * update its status.
 * @returns A JSX element representing the job detail page.
 */
export default function JobDetailPage() {
  const { jobId } = useParams();
  const [job, setJob] = useState<JobDetail | null>(null);
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([...STATUS_OPTIONS]);
  const [historySort, setHistorySort] = useState<HistorySort>("newest");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [updateError, setUpdateError] = useState("");
  const historyFilterRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    fetch(`/api/jobs/${jobId}/`)
      .then((res) => res.json())
      .then((data: JobDetail) => setJob(data))
      .catch((error) => setUpdateError(error.message));
  }, [jobId]);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      const filter = historyFilterRef.current;
      if (filter?.open && !filter.contains(event.target as Node)) {
        filter.removeAttribute("open");
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const handleStatusUpdate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!job || !selectedStatus) {
      setUpdateError("Select a status before submitting.");
      return;
    }

    const response = await fetch(`/api/jobs/${job.id}/`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status_type: selectedStatus }),
    });

    if (!response.ok) {
      setUpdateError("Failed to update status.");
      return;
    }

    const updatedJob = await response.json() as JobDetail;
    setJob(updatedJob);
    setSelectedStatus("");
    setUpdateError("");
  };

  if (!job) return <div>Loading...</div>;

  const filteredStatuses = job.statuses
    .filter((entry) => selectedStatuses.includes(entry.status_type))
    .sort((left, right) => {
      const difference = Date.parse(right.timestamp) - Date.parse(left.timestamp);
      return historySort === "newest" ? difference : -difference;
    });

  const toggleStatus = (status: string) => {
    setSelectedStatuses((current) =>
      current.includes(status)
        ? current.filter((item) => item !== status)
        : [...current, status],
    );
  };

  return (
    <div>
      <title>{job.name}</title>
      <h2>{job.name}</h2>

      <table className="job-summary-table">
        <tbody>
          <tr>
            <th>Created</th>
            <td>{formatTimestamp(job.created_at)}</td>
          </tr>
          <tr>
            <th>Last Updated</th>
            <td>{formatTimestamp(job.updated_at)}</td>
          </tr>
          <tr>
            <th>Current Status</th>
            <td>{job.latest_status ?? "No status yet"}</td>
          </tr>
        </tbody>
      </table>

      <details className="status-update-section">
        <summary>Update Status</summary>
        <form onSubmit={handleStatusUpdate}>
          <label htmlFor="job-status-update">New Status</label>
          <select
            id="job-status-update"
            value={selectedStatus}
            onChange={(event) => {
              setSelectedStatus(event.target.value);
              setUpdateError("");
            }}
          >
            <option value="">Select a status</option>
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
          <button type="submit">Update Status</button>
          {updateError && <span className="status-update-error" role="alert">{updateError}</span>}
        </form>
      </details>

      <div className="history-toolbar">
        <h3>Status History</h3>
        <label htmlFor="history-sort">Sort by timestamp</label>
        <select
          id="history-sort"
          value={historySort}
          onChange={(event) => setHistorySort(event.target.value as HistorySort)}
        >
          <option value="newest">Newest to oldest</option>
          <option value="oldest">Oldest to newest</option>
        </select>

        <details ref={historyFilterRef} className="history-filter">
          <summary>Filter Status</summary>
          <div className="status-filter-menu">
            <label className="menu-option">
              <input
                type="checkbox"
                checked={selectedStatuses.length === STATUS_OPTIONS.length}
                onChange={() => setSelectedStatuses([...STATUS_OPTIONS])}
              />
              Select All
            </label>
            <hr />
            {STATUS_OPTIONS.map((status) => (
              <label key={status} className="menu-option">
                <input
                  type="checkbox"
                  checked={selectedStatuses.includes(status)}
                  onChange={() => toggleStatus(status)}
                />
                {status}
              </label>
            ))}
          </div>
        </details>
      </div>

      <table className="status-history-table">
        <thead>
          <tr>
            <th>Status</th>
            <th>Updated</th>
          </tr>
        </thead>
        <tbody>
          {filteredStatuses.map((entry) => (
            <tr key={entry.id}>
              <td>{entry.status_type}</td>
              <td>{formatTimestamp(entry.timestamp)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
