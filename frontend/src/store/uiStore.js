import { create } from 'zustand'

export const useUIStore = create((set, get) => ({
  // State
  sidebarOpen: true,
  toasts: [],
  modals: {},
  theme: 'light',

  // Actions
  toggleSidebar: () => {
    set((state) => ({ sidebarOpen: !state.sidebarOpen }))
  },

  setSidebarOpen: (open) => {
    set({ sidebarOpen: open })
  },

  addToast: (toast) => {
    const id = Date.now().toString()
    const newToast = {
      id,
      type: 'info',
      duration: 5000,
      ...toast,
    }
    
    set((state) => ({
      toasts: [...state.toasts, newToast]
    }))

    // Auto remove toast
    if (newToast.duration > 0) {
      setTimeout(() => {
        get().removeToast(id)
      }, newToast.duration)
    }

    return id
  },

  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter(toast => toast.id !== id)
    }))
  },

  clearToasts: () => {
    set({ toasts: [] })
  },

  openModal: (modalId, props = {}) => {
    set((state) => ({
      modals: {
        ...state.modals,
        [modalId]: { isOpen: true, props }
      }
    }))
  },

  closeModal: (modalId) => {
    set((state) => ({
      modals: {
        ...state.modals,
        [modalId]: { isOpen: false, props: {} }
      }
    }))
  },

  setTheme: (theme) => {
    set({ theme })
    document.documentElement.setAttribute('data-theme', theme)
  },

  // Toast helpers
  showSuccess: (message, options = {}) => {
    return get().addToast({
      type: 'success',
      message,
      ...options
    })
  },

  showError: (message, options = {}) => {
    return get().addToast({
      type: 'error',
      message,
      duration: 7000,
      ...options
    })
  },

  showWarning: (message, options = {}) => {
    return get().addToast({
      type: 'warning',
      message,
      ...options
    })
  },

  showInfo: (message, options = {}) => {
    return get().addToast({
      type: 'info',
      message,
      ...options
    })
  },
}))