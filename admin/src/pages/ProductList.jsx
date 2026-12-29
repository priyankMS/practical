import { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import axios from 'axios'
import CategorySelect from '../components/CategorySelect.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import Pagination from '../components/Pagination.jsx'
import ProductFormModal from '../components/ProductFormModal.jsx'
import useDebounce from '../hooks/useDebounce.js'
import { deleteProduct, listProducts } from '../api/products.js'
import { listCategories } from '../api/categories.js'
import { getErrorMessage } from '../utils/errors.js'
import { formatDateTime } from '../utils/format.js'

const PER_PAGE = 10

export default function ProductList() {
  const [products, setProducts] = useState([])
  const [meta, setMeta] = useState({ page: 1, total: 0, total_pages: 0 })
  const [categories, setCategories] = useState([])
  const [categoriesLoading, setCategoriesLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selectedCategories, setSelectedCategories] = useState([])
  const [page, setPage] = useState(1)
  const [reloadKey, setReloadKey] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formState, setFormState] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const debouncedSearch = useDebounce(search.trim())

  useEffect(() => {
    let active = true
    listCategories()
      .then((data) => active && setCategories(data))
      .catch((err) => active && toast.error(getErrorMessage(err)))
      .finally(() => active && setCategoriesLoading(false))
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError('')

    listProducts({ page, perPage: PER_PAGE, search: debouncedSearch, categories: selectedCategories }, controller.signal)
      .then((data) => {
        if (data.data.length === 0 && page > 1 && data.meta.total_pages > 0) {
          setPage(data.meta.total_pages)
          return
        }
        setProducts(data.data)
        setMeta(data.meta)
        setLoading(false)
      })
      .catch((err) => {
        if (axios.isCancel(err)) return
        setError(getErrorMessage(err))
        setLoading(false)
      })

    return () => controller.abort()
  }, [page, debouncedSearch, selectedCategories, reloadKey])

  const onSearchChange = (value) => {
    setSearch(value)
    setPage(1)
  }

  const onCategoriesChange = (ids) => {
    setSelectedCategories(ids)
    setPage(1)
  }

  const reload = useCallback(() => setReloadKey((key) => key + 1), [])

  const closeForm = useCallback(() => setFormState(null), [])

  const onSaved = (wasEdit) => {
    setFormState(null)
    toast.success(wasEdit ? 'Product updated' : 'Product created')
    if (!wasEdit) setPage(1)
    reload()
  }

  const confirmDelete = async () => {
    setDeleting(true)
    try {
      await deleteProduct(deleteTarget.id)
      toast.success('Product deleted')
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setDeleting(false)
      setDeleteTarget(null)
      reload()
    }
  }

  const hasFilters = Boolean(debouncedSearch) || selectedCategories.length > 0

  return (
    <section>
      <header className="page-header">
        <h1>Products</h1>
        <button type="button" className="btn btn-primary" onClick={() => setFormState({ productId: null })}>Add Product</button>
      </header>

      <div className="card">
        <div className="filters">
          <input
            type="search"
            className="search"
            placeholder="Search by name"
            aria-label="Search by name"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
          />
          <div className="filter-categories">
            <CategorySelect
              id="filter-categories"
              categories={categories}
              value={selectedCategories}
              isLoading={categoriesLoading}
              placeholder="Filter by categories"
              onChange={onCategoriesChange}
            />
          </div>
        </div>

        {error && (
          <div className="alert" role="alert">
            {error}
            <button type="button" className="link" onClick={reload}>Retry</button>
          </div>
        )}

        <div className={`table-wrap${loading ? ' loading' : ''}`}>
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Categories</th>
                <th>Added On</th>
                <th className="actions">Action</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td className="name">{product.name}</td>
                  <td>
                    <div className="tags">
                      {product.categories.map((category) => (
                        <span key={category.id} className="tag">{category.name}</span>
                      ))}
                    </div>
                  </td>
                  <td className="date">{formatDateTime(product.created_at)}</td>
                  <td className="actions">
                    <div className="row-actions">
                      <button type="button" className="btn btn-small" onClick={() => setFormState({ productId: product.id })}>Edit</button>
                      <button type="button" className="btn btn-danger btn-small" onClick={() => setDeleteTarget(product)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && !error && products.length === 0 && (
                <tr>
                  <td colSpan={4} className="empty">
                    {hasFilters ? 'No products match your filters.' : 'No products yet.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="table-footer">
          <span className="total">{meta.total} {meta.total === 1 ? 'product' : 'products'}</span>
          <Pagination page={page} totalPages={meta.total_pages} onChange={setPage} />
        </div>
      </div>

      {formState && (
        <ProductFormModal
          productId={formState.productId}
          categories={categories}
          categoriesLoading={categoriesLoading}
          onClose={closeForm}
          onSaved={onSaved}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Delete product"
          message={`Are you sure you want to delete "${deleteTarget.name}"? This cannot be undone.`}
          confirmLabel="Delete"
          busy={deleting}
          onConfirm={confirmDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </section>
  )
}
