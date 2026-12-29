export const LIMITS = { nameMax: 50, descriptionMax: 1000, quantityMax: 2147483647 }

const validators = {
  name: ({ name }) => {
    const value = name.trim()
    if (!value) return 'Name is required'
    if (value.length > LIMITS.nameMax) return `Name must not exceed ${LIMITS.nameMax} characters`
    return ''
  },
  description: ({ description }) => {
    const value = description.trim()
    if (!value) return 'Description is required'
    if (value.length > LIMITS.descriptionMax) return `Description must not exceed ${LIMITS.descriptionMax} characters`
    return ''
  },
  quantity: ({ quantity }) => {
    const value = String(quantity).trim()
    if (!value) return 'Quantity is required'
    if (!/^\d+$/.test(value) || Number(value) > LIMITS.quantityMax) return 'Quantity must be a whole number of 0 or more'
    return ''
  },
  categories: ({ categories }) => (categories.length ? '' : 'Select at least one category'),
}

export const validateField = (field, values) => validators[field](values)

export const validateProduct = (values) =>
  Object.keys(validators).reduce((errors, field) => {
    const message = validateField(field, values)
    return message ? { ...errors, [field]: message } : errors
  }, {})
