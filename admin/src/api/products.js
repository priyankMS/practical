import client from './client.js'

export const listProducts = async ({ page, perPage, search, categories }, signal) => {
  const params = { page, per_page: perPage }
  if (search) params.search = search
  if (categories.length) params.categories = categories.join(',')

  const { data } = await client.get('/products', { params, signal })
  return data.data
}

export const getProduct = async (id) => {
  const { data } = await client.get(`/products/${id}`)
  return data.data
}

export const createProduct = async (payload) => {
  const { data } = await client.post('/products', payload)
  return data.data
}

export const updateProduct = async (id, payload) => {
  const { data } = await client.put(`/products/${id}`, payload)
  return data.data
}

export const deleteProduct = async (id) => {
  await client.delete(`/products/${id}`)
}
