import React from 'react'
import { useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import Sidebar from '../Sidebar/Sidebar'
import TopNav from '../TopNav/TopNav'
import { useUIStore } from '../../../store/uiStore'
import './AppShell.css'

const AppShell = ({ children }) => {
  const { sidebarOpen } = useUIStore()
  const location = useLocation()

  return (
    <div className="app-shell">
      <Sidebar />
      <div className={`app-main ${sidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
        <TopNav />
        <main className="app-content">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              style={{ height: '100%' }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}

export default AppShell