import { useEffect, useRef, useState } from "react";
import { SORT_OPTIONS, STATUS_OPTIONS, type SortOption } from "../types/job";

type JobToolbarProps = {
  selectedStatuses: string[];
  onStatusChange: (statuses: string[]) => void;
  sortOption: SortOption;
  onSortChange: (sortOption: SortOption) => void;
  action: string;
  onActionChange: (action: string) => void;
  onSubmitAction: () => void;
  hasSelectedJobs: boolean;
};

export default function JobToolbar({
  selectedStatuses,
  onStatusChange,
  sortOption,
  onSortChange,
  action,
  onActionChange,
  onSubmitAction,
  hasSelectedJobs,
}: JobToolbarProps) {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [isActionOpen, setIsActionOpen] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);
  const sortRef = useRef<HTMLDivElement>(null);
  const actionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;
      if (!filterRef.current?.contains(target)) setIsFilterOpen(false);
      if (!sortRef.current?.contains(target)) setIsSortOpen(false);
      if (!actionRef.current?.contains(target)) setIsActionOpen(false);
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const toggleStatus = (status: string) => {
    onStatusChange(
      selectedStatuses.includes(status)
        ? selectedStatuses.filter((item) => item !== status)
        : [...selectedStatuses, status],
    );
  };

  const allStatusesSelected = selectedStatuses.length === STATUS_OPTIONS.length;

  return (
    <div className="jobs-toolbar">
      <div ref={filterRef} className="menu-container">
        <button type="button" aria-expanded={isFilterOpen} onClick={() => setIsFilterOpen((open) => !open)}>
          Job Status Filter ▼
        </button>
        {isFilterOpen && (
          <div className="status-filter-menu">
            <label className="menu-option">
              <input
                type="checkbox"
                checked={allStatusesSelected}
                onChange={() => onStatusChange([...STATUS_OPTIONS])}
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
        )}
      </div>

      <div ref={sortRef} className="menu-container">
        <button type="button" aria-expanded={isSortOpen} onClick={() => setIsSortOpen((open) => !open)}>
          Sort Jobs ▼
        </button>
        {isSortOpen && (
          <div className="menu-popover">
            {SORT_OPTIONS.map((option) => (
              <label key={option.value} className="menu-option">
                <input
                  type="radio"
                  name="job-sort"
                  checked={sortOption === option.value}
                  onChange={() => {
                    onSortChange(option.value);
                    setIsSortOpen(false);
                  }}
                />
                {option.label}
              </label>
            ))}
          </div>
        )}
      </div>

      <div ref={actionRef} className="table-actions">
        <div className="menu-container">
          <button type="button" aria-expanded={isActionOpen} onClick={() => setIsActionOpen((open) => !open)}>
            Actions ▼
          </button>
          {isActionOpen && (
            <div className="menu-popover">
              <label className="menu-option">
                <input
                  type="radio"
                  name="job-action"
                  checked={action === "delete"}
                  onChange={() => {
                    onActionChange("delete");
                    setIsActionOpen(false);
                  }}
                />
                Delete
              </label>
            </div>
          )}
        </div>
        <button type="button" onClick={onSubmitAction} disabled={!action || !hasSelectedJobs}>
          Submit
        </button>
      </div>
    </div>
  );
}
