import {
  ArrowUpRight,
  BookOpen,
  Clock,
  Droplets,
  Leaf,
  MessageSquareText,
  Settings,
  Sprout,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import EmptyState from '../components/common/EmptyState'
import ModuleCard from '../components/common/ModuleCard'
import { useAppContext } from '../hooks/useAppContext'

const AI_MODULES = [
  {
    title: 'Agricultural Assistant',
    subtitle: 'Bilingual RAG Advisory',
    description:
      'Ask agricultural questions and get clear farming guidance in both Urdu and English, grounded in curated agronomic references.',
    highlights: [
      'Ask agricultural questions anytime',
      'Farming guidance in Urdu and English',
    ],
    to: '/assistant',
    ctaLabel: 'Open Assistant',
    icon: MessageSquareText,
    badgeText: 'Urdu & English',
  },
  {
    title: 'Crop Disease Detection',
    subtitle: 'Computer Vision',
    description:
      'Upload leaf images to identify potential crop diseases quickly and inspect class-level confidence across supported crops.',
    highlights: [
      'Upload crop leaf images',
      'Identify potential crop diseases',
    ],
    to: '/disease-detection',
    ctaLabel: 'Scan Crop Image',
    icon: Leaf,
    badgeText: 'Tomato · Maize · Potato',
  },
  {
    title: 'Smart Irrigation',
    subtitle: 'Sensor & ML Automation',
    description:
      'Monitor soil moisture and environmental conditions from field sensors and view machine learning irrigation predictions.',
    highlights: [
      'Monitor soil and environmental conditions',
      'View irrigation predictions',
    ],
    to: '/irrigation',
    ctaLabel: 'View Irrigation',
    icon: Droplets,
    badgeText: 'Sensor Telemetry',
  },
]

const QUICK_ACCESS_LINKS = [
  {
    label: 'Ask Agricultural Assistant',
    hint: 'Urdu & English Q&A',
    to: '/assistant',
    icon: MessageSquareText,
  },
  {
    label: 'Analyze Crop Leaf',
    hint: 'Upload photo for scan',
    to: '/disease-detection',
    icon: Leaf,
  },
  {
    label: 'Check Irrigation Status',
    hint: 'Soil & watering check',
    to: '/irrigation',
    icon: Droplets,
  },
  {
    label: 'Workspace Settings',
    hint: 'Preferences & display',
    to: '/settings',
    icon: Settings,
  },
]

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Bilingual Guidance',
    detail:
      'Query fertilizer, soil, and crop production practices in Urdu or English.',
  },
  {
    step: '02',
    title: 'Early Visual Diagnosis',
    detail:
      'Screen leaf photos for common crop diseases before symptoms spread.',
  },
  {
    step: '03',
    title: 'Data-Driven Watering',
    detail:
      'Pair live temperature, humidity, light, and soil readings with ML watering advice.',
  },
]

export default function DashboardPage() {
  const { recentActivity } = useAppContext()

  return (
    <div className="space-y-8">
      {/* Welcome Hero Section */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-forest-900 via-forest-800 to-forest-700 p-6 text-white shadow-sm sm:p-8">
        <div
          className="pointer-events-none absolute -top-16 -right-16 h-56 w-56 rounded-full bg-white/5 blur-2xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-20 right-16 h-48 w-48 rounded-full bg-forest-500/20 blur-2xl"
          aria-hidden="true"
        />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-forest-100 ring-1 ring-white/15">
              <Sprout className="h-3.5 w-3.5" />
              <span>Integrated Agricultural AI Platform</span>
            </div>

            <h2 className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Smarter decisions for healthier crops and efficient irrigation
            </h2>

            <p className="mt-3 text-sm leading-6 text-forest-100 sm:text-base">
              SmartAgri AI brings together bilingual farming advice, visual crop
              disease screening, and sensor-driven irrigation guidance in one
              easy-to-use workspace for farmers and agronomists.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 lg:shrink-0">
            <Link
              to="/assistant"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-forest-900 shadow-xs transition-colors hover:bg-forest-50"
            >
              <MessageSquareText className="h-4 w-4" />
              <span>Ask Assistant</span>
            </Link>
            <Link
              to="/disease-detection"
              className="inline-flex items-center gap-2 rounded-xl bg-white/12 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/25 transition-colors hover:bg-white/20"
            >
              <Leaf className="h-4 w-4" />
              <span>Scan Crop</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Core AI Module Cards */}
      <section aria-labelledby="modules-heading">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2
              id="modules-heading"
              className="text-base font-semibold tracking-tight text-slate-900 sm:text-lg"
            >
              AI Modules
            </h2>
            <p className="text-sm text-slate-500">
              Select a module below to open its dedicated workspace.
            </p>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {AI_MODULES.map((module) => (
            <ModuleCard key={module.to} {...module} />
          ))}
        </div>
      </section>

      {/* Secondary Overview & Activity Sections */}
      <section className="grid gap-6 lg:grid-cols-12">
        {/* Recent Activity */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs lg:col-span-7">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Recent Activity
              </h2>
              <p className="text-xs text-slate-500">
                Latest questions, crop scans, and irrigation checks from this
                session
              </p>
            </div>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
              {recentActivity.length === 0
                ? 'No records'
                : `${recentActivity.length} recorded`}
            </span>
          </div>

          {recentActivity.length === 0 ? (
            <EmptyState
              icon={Clock}
              title="No recent activity yet"
              description="Your assistant conversations, leaf disease analyses, and irrigation prediction events will appear here as you use the modules."
            />
          ) : (
            <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200/80 bg-slate-50/40">
              {recentActivity.map((item) => (
                <li
                  key={item.id}
                  className="flex items-start justify-between gap-3 px-4 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-slate-800">{item.module}</p>
                    <p className="mt-0.5 truncate text-xs text-slate-600">
                      {item.summary}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] text-slate-400">
                    {item.timestamp}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Quick Access & Platform Overview */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
            <h2 className="text-base font-semibold text-slate-900">
              Quick Access
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Jump directly to any module or workspace tool
            </p>

            <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
              {QUICK_ACCESS_LINKS.map(({ label, hint, to, icon: Icon }) => (
                <Link
                  key={to}
                  to={to}
                  className="group flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5 transition-all duration-150 hover:border-forest-200 hover:bg-forest-50/70"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-forest-800 ring-1 ring-slate-200/80 transition-colors group-hover:bg-forest-800 group-hover:text-white group-hover:ring-forest-800">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-800 group-hover:text-forest-900">
                        {label}
                      </p>
                      <p className="text-[11px] text-slate-500">{hint}</p>
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-slate-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-forest-700" />
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-forest-50 text-forest-800 ring-1 ring-forest-200/70">
                <BookOpen className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Platform Overview
                </h2>
                <p className="text-xs text-slate-500">
                  How SmartAgri AI supports daily farm decisions
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              {WORKFLOW_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="flex gap-3 rounded-xl bg-slate-50/80 p-3"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-forest-100 font-mono text-[11px] font-bold text-forest-800">
                    {item.step}
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-slate-800">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-xs leading-5 text-slate-600">
                      {item.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
