import client from './client.js'

export const listCategories = async () => {
  const { data } = await client.get('/categories')
  return data.data
}
