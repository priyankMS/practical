import axios from 'axios'

const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5050/api/admin',
  timeout: 15000,
})

export default client
