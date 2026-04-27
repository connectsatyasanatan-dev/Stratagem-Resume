import { create } from 'zustand'

export const useResumeStore = create((set, get) => ({
  // State
  currentResume: null,
  resumes: [],
  isLoading: false,
  error: null,

  // Actions
  setCurrentResume: (resume) => {
    set({ currentResume: resume })
  },

  setResumes: (resumes) => {
    set({ resumes })
  },

  addResume: (resume) => {
    set((state) => ({
      resumes: [resume, ...state.resumes]
    }))
  },

  updateResume: (resumeId, updates) => {
    set((state) => ({
      resumes: state.resumes.map(resume => 
        resume.id === resumeId ? { ...resume, ...updates } : resume
      ),
      currentResume: state.currentResume?.id === resumeId 
        ? { ...state.currentResume, ...updates }
        : state.currentResume
    }))
  },

  removeResume: (resumeId) => {
    set((state) => ({
      resumes: state.resumes.filter(resume => resume.id !== resumeId),
      currentResume: state.currentResume?.id === resumeId ? null : state.currentResume
    }))
  },

  setLoading: (isLoading) => {
    set({ isLoading })
  },

  setError: (error) => {
    set({ error })
  },

  clearError: () => {
    set({ error: null })
  },

  // Getters
  getResumeById: (id) => {
    return get().resumes.find(resume => resume.id === id)
  },
}))