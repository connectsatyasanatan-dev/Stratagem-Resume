import apiClient from './client'

export const resumesAPI = {
  // List user's resumes
  list: async (page = 1, perPage = 10) => {
    const response = await apiClient.get('/resumes', {
      params: { page, per_page: perPage }
    })
    return response.data
  },

  // Get single resume
  get: async (resumeId) => {
    const response = await apiClient.get(`/resumes/${resumeId}`)
    return response.data
  },

  // Create new resume
  create: async (resumeData) => {
    const response = await apiClient.post('/resumes', resumeData)
    return response.data
  },

  // Update resume
  update: async (resumeId, resumeData) => {
    const response = await apiClient.put(`/resumes/${resumeId}`, resumeData)
    return response.data
  },

  // Partial update resume
  patch: async (resumeId, updates) => {
    const response = await apiClient.patch(`/resumes/${resumeId}`, updates)
    return response.data
  },

  // Delete resume
  delete: async (resumeId) => {
    const response = await apiClient.delete(`/resumes/${resumeId}`)
    return response.data
  },

  // Upload and parse resume file
  upload: async (file) => {
    const formData = new FormData()
    formData.append('file', file)
    
    const response = await apiClient.post('/resumes/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data
  },
}