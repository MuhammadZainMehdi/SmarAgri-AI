import { NavLink } from 'react-router-dom'
import {
  Droplets,
  LayoutDashboard,
  Leaf,
  MessageSquareText,
  Settings,
  Sprout,
  X,
} from 'lucide-react'
import { useAppContext } from '../../hooks/useAppContext'

const PRIMARY_NAV_ITEMS = [
  {
    to: '/',
    label: 'Dashboard',
    icon: LayoutDashboard,
    end: true,
  },
  {
    to: '/assistant',
    label: 'Agricultural Assistant',
    icon: MessageSquareText,
  },
  {
    to: '/disease-detection',
    label: 'Crop Disease Detection',
    icon: Leaf,
  },
  {
    to: '/irrigation',
    label: 'Smart Irrigation',
    icon: Droplets,
  },
]

export default function Sidebar() {
  const { sidebarOpen, closeSidebar } = useAppContext()

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150 ${
      isActive
        ? 'bg-forest-800 text-white shadow-xs'
        : 'text-slate-600 hover:bg-forest-50 hover:text-forest-900'
    }`

  return (
    <>
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-xs lg:hidden"
          onClick={closeSidebar}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-68 shrink-0 flex-col border-r border-slate-200/90 bg-white transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200/80 px-5">
          <NavLink
            to="/"
            onClick={closeSidebar}
            className="flex items-center gap-3"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-800 text-white shadow-xs">
              <Sprout className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold tracking-tight text-slate-900">
                SmartAgri AI
              </p>
              <p className="text-[11px] font-medium text-forest-700">
                Precision Farming Suite
              </p>
            </div>
          </NavLink>

          <button
            type="button"
            onClick={closeSidebar}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700 lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-1 flex-col justify-between overflow-y-auto p-4">
          <div>
            <p className="px-3.5 pb-2 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
              Workspace
            </p>
            <nav className="space-y-1" aria-label="Primary navigation">
              {PRIMARY_NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={closeSidebar}
                  className={navLinkClass}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>

            <div className="mt-6 border-t border-slate-100 pt-5">
              <p className="px-3.5 pb-2 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                System
              </p>
              <NavLink
                to="/settings"
                onClick={closeSidebar}
                className={navLinkClass}
              >
                <Settings className="h-4 w-4 shrink-0" />
                <span>Settings</span>
              </NavLink>
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-forest-200/80 bg-forest-50/90 p-4">
            <p className="text-xs font-semibold text-forest-900">
              Bilingual &amp; Field-Ready
            </p>
            <p className="mt-1 text-xs leading-5 text-forest-700">
              Unified workspace for Urdu/English advisory, leaf disease scans,
              and irrigation control.
            </p>
          </div>
        </div>
      </aside>
    </>
  )
}
