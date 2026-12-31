import axios from 'axios'

const api = axios.create({ baseURL: '' })

export const uploadChart = (formData) =>
  api.post('/analysis/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

export const getAnalysis = (id) => api.get(`/analysis/${id}`)

export const updateOutcome = (id, outcome, was_correct, notes = '') =>
  api.patch(`/analysis/${id}/outcome`, null, {
    params: { outcome, was_correct, notes },
  })

export const getHistory = (skip = 0, limit = 50) =>
  api.get('/trades/history', { params: { skip, limit } })

export const getStats = () => api.get('/trades/stats')

export const getProfile = () => api.get('/profile/')

export const updateProfile = (data) => api.patch('/profile/', data)
