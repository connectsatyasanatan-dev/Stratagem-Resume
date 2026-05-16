import React, { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import Sidebar from '../Sidebar/Sidebar'
import TopNav from '../TopNav/TopNav'
import { useUIStore } from '../../../store/uiStore'
import './AppShell.css'

/* Page transition variants — premium feel */
const pageVariants = {
  initial: {
    opacity: 0,
    y: 12,
    scale: 0.994,
    filter: 'blur(3px)',
  },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: 'blur(0px)',
    transition: {
      duration: 0.38,
      ease: [0.22, 1, 0.36, 1],
    },
  },
  exit: {
    opacity: 0,
    y: -8,
    scale: 0.997,
    filter: 'blur(2px)',
    transition: {
      duration: 0.22,
      ease: [0.4, 0, 1, 1],
    },
  },
}

const AppShell = ({ children }) => {
  const { sidebarOpen, toggleSidebar } = useUIStore()
  const location = useLocation()

  /* Keyboard shortcut: Ctrl+B / Cmd+B to toggle sidebar */
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'b') {
        e.preventDefault()
        toggleSidebar()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [toggleSidebar])

  return (
    <div className="app-shell">
      <Sidebar />
      <div className={`app-main ${sidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
        <TopNav />
        <main className="app-content" id="main-content" role="main">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={location.pathname}
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              style={{ height: '100%', willChange: 'transform, opacity' }}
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