import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import Modal from './Modal.jsx'
import CategorySelect from './CategorySelect.jsx'
import { createProduct, getProduct, updateProduct } from '../api/products.js'
import { getErrorList, getErrorMessage } from '../utils/errors.js'
import { LIMITS, validateField, validateProduct } from '../utils/validators.js'

const initialValues = { name: '', description: '', quantity: '', categories: [] }

export default function ProductFormModal({ productId, categories, categoriesLoading, onClose, onSaved }) {
  const isEdit = Boolean(productId)

  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [serverErrors, setServerErrors] = useState([])
  const [productLoading, setProductLoading] = useState(isEdit)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!isEdit) return undefined

    let active = true
    getProduct(productId)
      .then((product) => {
        if (!active) return
        setValues({
          name: product.name,
          description: product.description,
          quantity: String(product.quantity),
          categories: product.categories.map((category) => category.id),
        })
        setProductLoading(false)
      })
      .catch((error) => {
        if (!active) return
        toast.error(getErrorMessage(error))
        onClose()
      })
    return () => {
      active = false
    }
  }, [productId, isEdit, onClose])

  const setField = (field, value) => {
    const next = { ...values, [field]: value }
    setValues(next)
    if (errors[field]) setErrors((current) => ({ ...current, [field]: validateField(field, next) }))
  }

  const checkField = (field) => setErrors((current) => ({ ...current, [field]: validateField(field, values) }))

  const onSubmit = async (event) => {
    event.preventDefault()
    setServerErrors([])

    const found = validateProduct(values)
    setErrors(found)
    if (Object.keys(found).length) return

    const payload = {
      name: values.name.trim(),
      description: values.description.trim(),
      quantity: Number(values.quantity),
      categories: values.categories,
    }

    setSubmitting(true)
    try {
      if (isEdit) {
        await updateProduct(productId, payload)
      } else {
        await createProduct(payload)
      }
      onSaved(isEdit)
    } catch (error) {
      if (error.response?.status === 409) {
        setErrors((current) => ({ ...current, name: getErrorMessage(error) }))
      } else if (error.response?.status === 422) {
        setServerErrors(getErrorList(error))
      } else {
        toast.error(getErrorMessage(error))
      }
      setSubmitting(false)
    }
  }

  return (
    <Modal title={isEdit ? 'Edit Product' : 'Add Product'} onClose={onClose} closable={!submitting}>
      {productLoading ? (
        <p className="modal-loading">Loading…</p>
      ) : (
        <form className="form" onSubmit={onSubmit} noValidate>
          {serverErrors.length > 0 && (
            <div className="alert" role="alert">
              <ul>
                {serverErrors.map((message) => (
                  <li key={message}>{message}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="field">
            <label htmlFor="name">Name</label>
            <input
              id="name"
              type="text"
              value={values.name}
              maxLength={LIMITS.nameMax}
              className={errors.name ? 'invalid' : ''}
              onChange={(event) => setField('name', event.target.value)}
              onBlur={() => checkField('name')}
              autoFocus
            />
            {errors.name && <span className="error">{errors.name}</span>}
          </div>

          <div className="field">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              rows={4}
              value={values.description}
              maxLength={LIMITS.descriptionMax}
              className={errors.description ? 'invalid' : ''}
              onChange={(event) => setField('description', event.target.value)}
              onBlur={() => checkField('description')}
            />
            {errors.description && <span className="error">{errors.description}</span>}
          </div>

          <div className="field">
            <label htmlFor="quantity">Quantity</label>
            <input
              id="quantity"
              type="number"
              min="0"
              step="1"
              inputMode="numeric"
              value={values.quantity}
              className={errors.quantity ? 'invalid' : ''}
              onChange={(event) => setField('quantity', event.target.value)}
              onBlur={() => checkField('quantity')}
            />
            {errors.quantity && <span className="error">{errors.quantity}</span>}
          </div>

          <div className="field">
            <label htmlFor="categories">Categories</label>
            <CategorySelect
              id="categories"
              categories={categories}
              value={values.categories}
              isLoading={categoriesLoading}
              invalid={Boolean(errors.categories)}
              placeholder="Select categories"
              onChange={(ids) => setField('categories', ids)}
              onBlur={() => checkField('categories')}
            />
            {errors.categories && <span className="error">{errors.categories}</span>}
          </div>

          <div className="form-actions">
            <button type="button" className="btn" onClick={onClose} disabled={submitting}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving…' : isEdit ? 'Update Product' : 'Add Product'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  )
}
