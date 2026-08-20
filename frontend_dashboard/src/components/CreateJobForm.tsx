import { useState, type FormEvent } from "react";
import type { Job } from "../types/job";
import { STATUS_OPTIONS } from "../types/job";

type CreateJobFormProps = {
  jobs: Job[];
  onJobCreated: (job: Job) => void;
};

export default function CreateJobForm({ jobs, onJobCreated }: CreateJobFormProps) {
  const [name, setName] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = name.trim();

    if (!trimmedName) {
      setError("A job name is required.");
      return;
    }

    if (jobs.some((job) => job.name.trim().toLowerCase() === trimmedName.toLowerCase())) {
      setError("A job with this name already exists.");
      return;
    }

    setError("");
    const response = await fetch("/api/jobs/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: trimmedName,
        ...(status ? { status_type: status } : {}),
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      setError(errorData?.name?.[0] ?? "Failed to create job.");
      return;
    }

    const createdJob = await response.json() as Job;
    onJobCreated(createdJob);
    setName("");
    setStatus("");
  };

  return (
    <details style={{ textAlign: "left" }}>
      <summary>Create a New Job</summary>
      <form onSubmit={handleSubmit}>
        <label htmlFor="new-job-name">Job Name</label>
        <input
          id="new-job-name"
          type="text"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setError("");
          }}
          aria-describedby="new-job-name-error"
        />

        <label htmlFor="new-job-status">Initial Status</label>
        <select
          id="new-job-status"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
        >
          <option value="">Select a status (optional)</option>
          {STATUS_OPTIONS.map((statusOption) => (
            <option key={statusOption} value={statusOption}>
              {statusOption}
            </option>
          ))}
        </select>

        <button type="submit">Create Job</button>
        {error && (
          <span id="new-job-name-error" className="create-job-error" role="alert">
            {error}
          </span>
        )}
      </form>
    </details>
  );
}
