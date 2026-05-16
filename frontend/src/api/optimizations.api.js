import apiClient from './client'

export const optimizationsAPI = {
  // Create new optimization
  create: async (optimizationData) => {
    const response = await apiClient.post('/optimizations', optimizationData)
    return response.data
  },

  // List user's optimizations
  list: async (page = 1, perPage = 10, search = '') => {
    const response = await apiClient.get('/optimizations', {
      params: { page, per_page: perPage, search }
    })
    return response.data
  },

  // Get single optimization
  get: async (optimizationId) => {
    const response = await apiClient.get(`/optimizations/${optimizationId}`)
    return response.data
  },

  // Get optimization status (for polling)
  getStatus: async (optimizationId) => {
    const response = await apiClient.get(`/optimizations/${optimizationId}/status`)
    return response.data
  },

  // Get ATS score details
  getATSScore: async (optimizationId) => {
    const response = await apiClient.get(`/optimizations/${optimizationId}/ats-score`)
    return response.data
  },

  // Delete optimization
  delete: async (optimizationId) => {
    const response = await apiClient.delete(`/optimizations/${optimizationId}`)
    return response.data
  },
}