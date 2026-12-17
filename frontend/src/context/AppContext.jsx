import { useCallback, useEffect, useState } from 'react'
import { API_BASE_URL, healthService } from '../services/api'
import { AppContext } from './context'

export function AppProvider({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [backendConnected, setBackendConnected] = useState(false)
  const [backendChecking, setBackendChecking] = useState(true)
  const [backendHealth, setBackendHealth] = useState(null)
  const [recentActivity, setRecentActivity] = useState([])

  const checkBackendHealth = useCallback(async () => {
    setBackendChecking(true)
    try {
      const response = await healthService.checkHealth()
      setBackendHealth(response.data)
      setBackendConnected(response.data?.status === 'ok')
    } catch {
      setBackendHealth(null)
      setBackendConnected(false)
    } finally {
      setBackendChecking(false)
    }
  }, [])

  useEffect(() => {
    let active = true

    healthService
      .checkHealth()
      .then((response) => {
        if (!active) return
        setBackendHealth(response.data)
        setBackendConnected(response.data?.status === 'ok')
      })
      .catch(() => {
        if (!active) return
        setBackendHealth(null)
        setBackendConnected(false)
      })
      .finally(() => {
        if (active) setBackendChecking(false)
      })

    return () => {
      active = false
    }
  }, [])

  const addActivity = useCallback((entry) => {
    setRecentActivity((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
        ...entry,
      },
      ...prev.slice(0, 7),
    ])
  }, [])

  const value = {
    apiBaseUrl: API_BASE_URL,
    backendConnected,
    backendChecking,
    backendHealth,
    checkBackendHealth,
    recentActivity,
    addActivity,
    sidebarOpen,
    openSidebar: () => setSidebarOpen(true),
    closeSidebar: () => setSidebarOpen(false),
    toggleSidebar: () => setSidebarOpen((prev) => !prev),
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
