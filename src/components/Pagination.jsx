export default function Pagination({ totalItems, itemsPerPage = 20, currentPage, onPageChange }) {
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const maxVisiblePages = 6;

  if (totalPages <= 1) return null;

  let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
  let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
  if (endPage - startPage + 1 < maxVisiblePages) {
    startPage = Math.max(1, endPage - maxVisiblePages + 1);
  }

  const pages = [];
  for (let i = startPage; i <= endPage; i++) {
    pages.push(i);
  }

  const handleSelect = (page, e) => {
    e.preventDefault();
    if (page < 1 || page > totalPages || page === currentPage) return;
    onPageChange(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div id="pagination" className="pagination">
      <a
        href="#"
        className={`prev-button ${currentPage <= 1 ? 'disabled' : ''}`}
        onClick={(e) => handleSelect(currentPage - 1, e)}
      >
        Prev
      </a>
      {pages.map((page) => (
        <a
          key={page}
          href="#"
          className={`page-number ${page === currentPage ? 'active' : ''}`}
          onClick={(e) => handleSelect(page, e)}
        >
          {page}
        </a>
      ))}
      <a
        href="#"
        className={`next-button ${currentPage >= totalPages ? 'disabled' : ''}`}
        onClick={(e) => handleSelect(currentPage + 1, e)}
      >
        Next
      </a>
    </div>
  );
}
