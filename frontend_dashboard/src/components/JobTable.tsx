import JobRow from "../JobRow";
import type { Job } from "../types/job";

type JobTableProps = {
  jobs: Job[];
  selectedJobIds: number[];
  onSelectAll: (selected: boolean) => void;
  onSelectJob: (jobId: number, selected: boolean) => void;
  onStatusChange: (jobId: number, status: string) => Promise<void>;
};

export default function JobTable({
  jobs,
  selectedJobIds,
  onSelectAll,
  onSelectJob,
  onStatusChange,
}: JobTableProps) {
  const allJobsSelected = jobs.length > 0 && jobs.every((job) => selectedJobIds.includes(job.id));

  return (
    <table className="jobs-table">
      <thead>
        <tr>
          <th>
            <input
              type="checkbox"
              checked={allJobsSelected}
              onChange={(event) => onSelectAll(event.target.checked)}
              aria-label="Select all visible jobs"
            />
          </th>
          <th>Job</th>
          <th>Current Status</th>
          <th>Created</th>
          <th>Updated</th>
          <th>Update Status</th>
        </tr>
      </thead>
      <tbody>
        {jobs.map((job) => (
          <JobRow
            key={job.id}
            job={job}
            isSelected={selectedJobIds.includes(job.id)}
            onSelect={onSelectJob}
            onStatusChange={onStatusChange}
          />
        ))}
      </tbody>
    </table>
  );
}
