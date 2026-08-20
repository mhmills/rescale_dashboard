export type Job = {
  id: number;
  name: string;
  created_at: string;
  updated_at: string;
  latest_status?: string | null;
};

export type JobsResponse = {
  count: number;
  next: string | null;
  previous: string | null;
  results: Job[];
};

export const STATUS_OPTIONS = [
  "PENDING",
  "RUNNING",
  "COMPLETED",
  "FAILED",
] as const;

export const SORT_OPTIONS = [
  { value: "name-asc", label: "Job Name (A-Z)" },
  { value: "name-desc", label: "Job Name (Z-A)" },
  { value: "created-desc", label: "Creation Time (newest to oldest) - Default" },
  { value: "created-asc", label: "Creation Time (oldest to newest)" },
  { value: "updated-desc", label: "Updated Time (newest to oldest)" },
  { value: "updated-asc", label: "Updated Time (oldest to newest)" },
] as const;

export type SortOption = typeof SORT_OPTIONS[number]["value"];
