import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/authStore'
import ToastContainer from './components/ui/Toast/Toast'

// Layout components
import AppShell from './components/layout/AppShell/AppShell'
import AuthLayout from './components/layout/AuthLayout/AuthLayout'

// Pages
import Landing from './pages/Landing/Landing'
import Login from './pages/Auth/Login/Login'
import Register from './pages/Auth/Register/Register'
import Dashboard from './pages/Dashboard/Dashboard'
import BaseResume from './pages/BaseResume/BaseResume'
import Optimize from './pages/Optimize/Optimize'
import History from './pages/History/History'
import Settings from './pages/Settings/Settings'

// Protected Route component
function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuthStore()
  return isAuthenticated ? children : <Navigate to="/login" replace />
}

// Public Route component (redirect to dashboard if authenticated)
function PublicRoute({ children }) {
  const { isAuthenticated } = useAuthStore()
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : children
}

function App() {
  return (
    <Router>
      <ToastContainer />
      <Routes>
        {/* Public routes */}
        <Route path="/" element={
          <PublicRoute>
            <Landing />
          </PublicRoute>
        } />
        
        <Route path="/login" element={
          <PublicRoute>
            <AuthLayout>
              <Login />
            </AuthLayout>
          </PublicRoute>
        } />
        
        <Route path="/register" element={
          <PublicRoute>
            <AuthLayout>
              <Register />
            </AuthLayout>
          </PublicRoute>
        } />

        {/* Protected routes */}
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <AppShell>
              <Dashboard />
            </AppShell>
          </ProtectedRoute>
        } />
        
        <Route path="/resume" element={
          <ProtectedRoute>
            <AppShell>
              <BaseResume />
            </AppShell>
          </ProtectedRoute>
        } />
        
        <Route path="/optimize" element={
          <ProtectedRoute>
            <AppShell>
              <Optimize />
            </AppShell>
          </ProtectedRoute>
        } />
        
        <Route path="/history" element={
          <ProtectedRoute>
            <AppShell>
              <History />
            </AppShell>
          </ProtectedRoute>
        } />
        
        <Route path="/settings" element={
          <ProtectedRoute>
            <AppShell>
              <Settings />
            </AppShell>
          </ProtectedRoute>
        } />

        {/* Catch all - redirect to dashboard if authenticated, otherwise landing */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  )
}

export default App