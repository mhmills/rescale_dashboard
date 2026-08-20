type PaginationControlsProps = {
  page: number;
  pageSize: number;
  totalJobs: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
};

export default function PaginationControls({
  page,
  pageSize,
  totalJobs,
  onPageChange,
  onPageSizeChange,
}: PaginationControlsProps) {
  const pageCount = Math.max(1, Math.ceil(totalJobs / pageSize));

  return (
    <div className="pagination-controls">
      <label htmlFor="page-size">Jobs per page</label>
      <select
        id="page-size"
        value={pageSize}
        onChange={(event) => onPageSizeChange(Number(event.target.value))}
      >
        <option value={50}>50</option>
        <option value={100}>100</option>
        <option value={250}>250</option>
      </select>
      <span>
        Page {page} of {pageCount} ({totalJobs} jobs)
      </span>
      <button type="button" disabled={page === 1} onClick={() => onPageChange(page - 1)}>
        Previous
      </button>
      <button type="button" disabled={page >= pageCount} onClick={() => onPageChange(page + 1)}>
        Next
      </button>
    </div>
  );
}
