import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

type Job = {
  id: number;
  name: string;
  created_at: string;
  updated_at: string;
  latest_status?: string | null;
};

type JobRowProps = {
  job: Job;
  isSelected: boolean;
  onSelect: (jobId: number, selected: boolean) => void;
  onStatusChange: (jobId: number, status: string) => Promise<void>;
};

function formatTimestamp(timestamp: string) {
  return new Date(timestamp).toLocaleString();
}

/**
 * Function component for rendering a single row in the job table, including the job's name, current status, creation
 * and update timestamps, and controls for selecting the job and updating its status.
 * @param param0 - The props for the JobRow component, including the job data, selection state, and event handlers for
 * selection and status change.
 * @returns A JSX element representing a single row in the job table.
 */
export default function JobRow({
  job,
  isSelected,
  onSelect,
  onStatusChange,
}: JobRowProps) {
  const [selectedStatus, setSelectedStatus] = useState(
    job.latest_status ?? "PENDING",
  );

  useEffect(() => {
    setSelectedStatus(job.latest_status ?? "PENDING");
  }, [job.latest_status]);

  return (
    <tr>
      <td>
        <input
          type="checkbox"
          checked={isSelected}
          onChange={(event) => onSelect(job.id, event.target.checked)}
          aria-label={`Select ${job.name}`}
        />
      </td>
      <td>
        <Link to={`/jobs/${job.id}`}>{job.name}</Link>
      </td>

      <td>{job.latest_status ?? "No status yet"}</td>

      <td>{formatTimestamp(job.created_at)}</td>

      <td>{formatTimestamp(job.updated_at)}</td>

      <td>
        <select
          value={selectedStatus}
          onChange={(event) => setSelectedStatus(event.target.value)}
        >
          <option value="PENDING">PENDING</option>
          <option value="RUNNING">RUNNING</option>
          <option value="COMPLETED">COMPLETED</option>
          <option value="FAILED">FAILED</option>
        </select>

        <button
          type="button"
          onClick={() => onStatusChange(job.id, selectedStatus)}
        >
          Save
        </button>
      </td>

    </tr>
  );
}