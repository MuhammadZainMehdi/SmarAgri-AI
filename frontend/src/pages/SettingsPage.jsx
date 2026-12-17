import { Globe, Server, SlidersHorizontal } from 'lucide-react'
import StatusBadge from '../components/common/StatusBadge'
import { useAppContext } from '../hooks/useAppContext'

export default function SettingsPage() {
  const { apiBaseUrl } = useAppContext()

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-50 text-forest-800 ring-1 ring-forest-200/70">
            <SlidersHorizontal className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Workspace Settings
            </h2>
            <p className="text-xs text-slate-500">
              UI-only configuration preview. Persistence will be added later.
            </p>
          </div>
        </div>
        <StatusBadge label="UI Preview Only" variant="forest" />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2.5">
            <Globe className="h-4 w-4 text-forest-700" />
            <h3 className="text-sm font-semibold text-slate-900">
              Interface Language
            </h3>
          </div>
          <p className="mt-2 text-xs leading-5 text-slate-500">
            Select your preferred interface and advisory language once backend
            preferences are enabled.
          </p>

          <div className="mt-4">
            <label
              htmlFor="settings-language"
              className="block text-xs font-medium text-slate-600"
            >
              Default Language
            </label>
            <select
              id="settings-language"
              defaultValue="en"
              disabled
              className="mt-1.5 w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500"
            >
              <option value="en">English (Default)</option>
              <option value="ur">Urdu (اردو)</option>
            </select>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2.5">
            <Server className="h-4 w-4 text-forest-700" />
            <h3 className="text-sm font-semibold text-slate-900">
              Backend Connection
            </h3>
          </div>
          <p className="mt-2 text-xs leading-5 text-slate-500">
            Configured via the <code className="font-mono">VITE_API_BASE_URL</code>{' '}
            environment variable in <code className="font-mono">frontend/.env</code>.
          </p>

          <div className="mt-4">
            <label
              htmlFor="settings-api-url"
              className="block text-xs font-medium text-slate-600"
            >
              Configured API Base URL
            </label>
            <input
              id="settings-api-url"
              type="text"
              readOnly
              value={apiBaseUrl}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-700"
            />
          </div>
        </section>
      </div>
    </div>
  )
}
