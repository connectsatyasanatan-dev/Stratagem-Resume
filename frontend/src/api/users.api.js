import apiClient from './client'

export const usersAPI = {
  /** Get current user profile */
  getMe: async () => {
    const response = await apiClient.get('/users/me')
    return response.data
  },

  /** Get aggregated stats for the dashboard (total opts, avg score, best score) */
  getStats: async () => {
    const response = await apiClient.get('/users/me/stats')
    return response.data
  },

  /** Update profile (name, email) */
  update: async (data) => {
    const response = await apiClient.put('/users/me', data)
    return response.data
  },

  /** Change password */
  changePassword: async (data) => {
    const response = await apiClient.post('/users/change-password', data)
    return response.data
  },

  /** Soft-delete account */
  deleteAccount: async () => {
    const response = await apiClient.delete('/users/me')
    return response.data
  },
}
