const getPages = (page, total) => {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1)

  const visible = [...new Set([1, total, page - 1, page, page + 1])]
    .filter((number) => number >= 1 && number <= total)
    .sort((a, b) => a - b)

  return visible.reduce((items, number, index) => {
    if (index > 0 && number - visible[index - 1] > 1) items.push(`gap-${number}`)
    items.push(number)
    return items
  }, [])
}

export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null

  return (
    <nav className="pagination" aria-label="Pagination">
      <button type="button" disabled={page === 1} onClick={() => onChange(page - 1)}>Prev</button>
      {getPages(page, totalPages).map((item) =>
        typeof item === 'number' ? (
          <button
            key={item}
            type="button"
            className={item === page ? 'active' : ''}
            aria-current={item === page ? 'page' : undefined}
            onClick={() => onChange(item)}
          >
            {item}
          </button>
        ) : (
          <span key={item} className="ellipsis">…</span>
        ),
      )}
      <button type="button" disabled={page === totalPages} onClick={() => onChange(page + 1)}>Next</button>
    </nav>
  )
}
