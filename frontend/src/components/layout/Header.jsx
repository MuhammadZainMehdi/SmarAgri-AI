import { Menu, RefreshCw, User } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { useAppContext } from '../../hooks/useAppContext'
import StatusBadge from '../common/StatusBadge'

const ROUTE_META = {
  '/': {
    title: 'Dashboard',
    welcome:
      'Welcome back — manage your crops, soil, and AI tools in one place.',
  },
  '/assistant': {
    title: 'Agricultural Assistant',
    welcome: 'Ask farming questions and receive guidance in Urdu and English.',
  },
  '/disease-detection': {
    title: 'Crop Disease Detection',
    welcome: 'Inspect leaf images to detect potential crop diseases early.',
  },
  '/irrigation': {
    title: 'Smart Irrigation',
    welcome: 'Monitor environmental sensors and review watering predictions.',
  },
  '/settings': {
    title: 'Settings',
    welcome: 'Manage display preferences and view workspace configuration.',
  },
}

export default function Header() {
  const { pathname } = useLocation()
  const {
    backendConnected,
    backendChecking,
    checkBackendHealth,
    toggleSidebar,
  } = useAppContext()

  const meta = ROUTE_META[pathname] || ROUTE_META['/']

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={toggleSidebar}
          className="rounded-xl p-2 text-slate-600 transition-colors hover:bg-forest-50 hover:text-forest-900 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <h1 className="truncate text-base font-semibold tracking-tight text-slate-900 sm:text-lg">
            {meta.title}
          </h1>
          <p className="hidden truncate text-xs text-slate-500 sm:block">
            {meta.welcome}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={checkBackendHealth}
          title="Check backend status"
          className="hidden items-center gap-1.5 rounded-full transition-opacity hover:opacity-85 sm:inline-flex"
        >
          <StatusBadge
            label={
              backendChecking
                ? 'Checking API...'
                : backendConnected
                  ? 'API Connected'
                  : 'API Offline'
            }
            variant={
              backendChecking
                ? 'neutral'
                : backendConnected
                  ? 'forest'
                  : 'amber'
            }
          />
          <RefreshCw
            className={`h-3.5 w-3.5 text-slate-400 ${backendChecking ? 'animate-spin' : ''}`}
          />
        </button>

        <div
          className="flex items-center gap-2.5 rounded-full border border-slate-200/90 bg-slate-50/80 py-1 pr-3 pl-1.5"
          title="Farmer profile placeholder"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-forest-800 text-white">
            <User className="h-4 w-4" />
          </div>
          <div className="hidden text-left sm:block">
            <p className="text-xs font-semibold leading-none text-slate-800">
              Farmer Workspace
            </p>
            <p className="mt-0.5 text-[11px] leading-none text-slate-500">
              Active Session
            </p>
          </div>
        </div>
      </div>
    </header>
  )
}
