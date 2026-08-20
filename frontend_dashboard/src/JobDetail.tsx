import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";

type JobDetail = {
  id: number;
  name: string;
  created_at: string;
  latest_status?: string | null;
  statuses: Array<{
    id: number;
    status_type: string;
    timestamp: string;
  }>;
};

/**
 * A function component that displays the details of a specific job, including its name, creation time, latest status,
 * and a list of its status history.
 * @returns A JSX element representing the job detail page.
 */
export default function JobDetailPage() {
  const { jobId } = useParams();
  const [job, setJob] = useState<JobDetail | null>(null);

  useEffect(() => {
    fetch(`/api/jobs/${jobId}/`)
      .then((res) => res.json())
      .then((data) => setJob(data));
  }, [jobId]);

  if (!job) return <div>Loading...</div>;

  return (
    <div>
      <h2>{job.name}</h2>
      <p>Created: {job.created_at}</p>
      <p>Latest status: {job.latest_status ?? "No status yet"}</p>

      <h3>Status history</h3>
      <ul>
        {job.statuses.map((entry) => (
          <li key={entry.id}>
            {entry.status_type} — {entry.timestamp}
          </li>
        ))}
      </ul>
    </div>
  );
}