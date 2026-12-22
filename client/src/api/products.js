/**
 * API Helper — Products, Categories, Designs & Admin
 */

import axios from 'axios'

const API_BASE =
  import.meta.env.VITE_API_URL !== undefined && import.meta.env.VITE_API_URL !== ''
    ? import.meta.env.VITE_API_URL
    : import.meta.env.PROD
    ? ''
    : 'http://localhost:5000'

const api = axios.create({
  baseURL: `${API_BASE}/api`,
  timeout: 15000,
})

// Otomatis kirim Bearer token untuk endpoint admin
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('admin_token')
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message)
    return Promise.reject(error)
  }
)

const authHeader = (token) => (token ? { Authorization: `Bearer ${token}` } : {})

// ── Products ─────────────────────────────────────────────────────────────────
export const getProducts = (params = {}) => api.get('/products', { params })
export const getProductById = (id) => api.get(`/products/${id}`)
export const createProduct = (data, token) =>
  api.post('/products', data, { headers: authHeader(token) })
export const updateProduct = (id, data, token) =>
  api.put(`/products/${id}`, data, { headers: authHeader(token) })
export const deleteProduct = (id, token) =>
  api.delete(`/products/${id}`, { headers: authHeader(token) })

// ── Categories ───────────────────────────────────────────────────────────────
export const getCategories = (params = {}) => api.get('/categories', { params })
export const getCategoryBySlug = (slug) => api.get(`/categories/${slug}`)
export const createCategory = (data, token) =>
  api.post('/categories', data, { headers: authHeader(token) })
export const updateCategory = (id, data, token) =>
  api.put(`/categories/${id}`, data, { headers: authHeader(token) })
export const deleteCategory = (id, token) =>
  api.delete(`/categories/${id}`, { headers: authHeader(token) })

// ── Designs (Katalog Design per Kategori) ───────────────────────────────────
export const getDesigns = (params = {}) => api.get('/designs', { params })
export const createDesign = (data, token) =>
  api.post('/designs', data, { headers: authHeader(token) })
export const updateDesign = (id, data, token) =>
  api.put(`/designs/${id}`, data, { headers: authHeader(token) })
export const deleteDesign = (id, token) =>
  api.delete(`/designs/${id}`, { headers: authHeader(token) })

// ── Upload ───────────────────────────────────────────────────────────────────
export const uploadImage = (file, token) => {
  const formData = new FormData()
  formData.append('file', file)
  return api.post('/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
      ...authHeader(token),
    },
  })
}

// ── Auth Admin ───────────────────────────────────────────────────────────────
export const loginAdmin = (credentials) => api.post('/auth/login', credentials)
export const verifyAdminToken = (token) =>
  api.get('/auth/verify', { headers: authHeader(token) })

export default api
