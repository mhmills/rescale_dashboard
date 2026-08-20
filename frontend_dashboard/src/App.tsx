import './App.css'
import { useEffect, useState } from "react";
import CreateJobForm from "./components/CreateJobForm";
import JobTable from "./components/JobTable";
import JobToolbar from "./components/JobToolbar";
import PaginationControls from "./components/PaginationControls";
import {
  STATUS_OPTIONS,
  type Job,
  type JobsResponse,
  type SortOption,
} from "./types/job";

/**
 * Function component for the main application, which displays a list of jobs with filtering, sorting, deletion, and
 * pagination controls.
 * @returns A JSX element representing the main application.
 */
function App() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [totalJobs, setTotalJobs] = useState(0);
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([...STATUS_OPTIONS]);
  const [sortOption, setSortOption] = useState<SortOption>("created-desc");
  const [selectedJobIds, setSelectedJobIds] = useState<number[]>([]);
  const [action, setAction] = useState("");

  useEffect(() => {
    const ordering = {
      "name-asc": "name",
      "name-desc": "-name",
      "created-desc": "-created_at",
      "created-asc": "created_at",
      "updated-desc": "-updated_at",
      "updated-asc": "updated_at",
    }[sortOption];
    const query = new URLSearchParams({
      page: String(page),
      page_size: String(pageSize),
      ordering,
    });
    if (selectedStatuses.length > 0 && selectedStatuses.length < STATUS_OPTIONS.length) {
      query.set("status", selectedStatuses.join(","));
    }

    fetch(`/api/jobs/?${query.toString()}`)
      .then((response) => response.json())
      .then((data: JobsResponse) => {
        setJobs(data.results);
        setTotalJobs(data.count);
        setSelectedJobIds([]);
      })
      .catch((error) => console.error("Failed to load jobs:", error));
  }, [page, pageSize, selectedStatuses, sortOption]);

  const handleJobCreated = (job: Job) => {
    setTotalJobs((current) => current + 1);
    setPage(1);
    setJobs((current) => [job, ...current]);
  };

  const toggleAllJobs = (selected: boolean) => {
    setSelectedJobIds(selected ? jobs.map((job) => job.id) : []);
  };

  const toggleJob = (jobId: number, selected: boolean) => {
    setSelectedJobIds((current) =>
      selected
        ? [...new Set([...current, jobId])]
        : current.filter((id) => id !== jobId),
    );
  };

  const handleDelete = async (jobId: number) => {
    const response = await fetch(`/api/jobs/${jobId}/`, {
      method: "DELETE",
    });
    if (!response.ok) throw new Error("Failed to delete job");

    setJobs((current) => current.filter((job) => job.id !== jobId));
    setSelectedJobIds((current) => current.filter((id) => id !== jobId));
    setTotalJobs((current) => Math.max(0, current - 1));
  };

  const handleSubmitAction = async () => {
    if (action !== "delete" || selectedJobIds.length === 0) return;
    await Promise.all(selectedJobIds.map((jobId) => handleDelete(jobId)));
    setSelectedJobIds([]);
    setAction("");
  };

  const handleStatusChange = async (jobId: number, status: string) => {
    const response = await fetch(`/api/jobs/${jobId}/`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status_type: status }),
    });
    if (!response.ok) throw new Error("Failed to update status");

    const updatedJob = await response.json() as Job;
    setJobs((current) => current.map((job) =>
      job.id === jobId
        ? { ...job, latest_status: updatedJob.latest_status ?? status, updated_at: updatedJob.updated_at }
        : job,
    ));
  };

  return (
    <div>
      <title>RescaleJobsDashboard</title>
      <h2>Jobs List</h2>
      <CreateJobForm jobs={jobs} onJobCreated={handleJobCreated} />
      <JobToolbar
        selectedStatuses={selectedStatuses}
        onStatusChange={(statuses) => {
          setSelectedStatuses(statuses);
          setPage(1);
        }}
        sortOption={sortOption}
        onSortChange={(sort) => {
          setSortOption(sort);
          setPage(1);
        }}
        action={action}
        onActionChange={setAction}
        onSubmitAction={handleSubmitAction}
        hasSelectedJobs={selectedJobIds.length > 0}
      />
      <JobTable
        jobs={jobs}
        selectedJobIds={selectedJobIds}
        onSelectAll={toggleAllJobs}
        onSelectJob={toggleJob}
        onStatusChange={handleStatusChange}
      />
      <PaginationControls
        page={page}
        pageSize={pageSize}
        totalJobs={totalJobs}
        onPageChange={setPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setPage(1);
        }}
      />
    </div>
  );
}

export default App;
