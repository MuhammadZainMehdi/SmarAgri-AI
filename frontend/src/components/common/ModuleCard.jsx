import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function ModuleCard({
  title,
  subtitle,
  description,
  highlights = [],
  to,
  ctaLabel,
  icon: Icon,
  badgeText,
}) {
  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-forest-200 hover:shadow-md">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-forest-50 text-forest-800 ring-1 ring-forest-200/70 transition-colors duration-200 group-hover:bg-forest-800 group-hover:text-white">
            {Icon && <Icon className="h-6 w-6" />}
          </div>

          {badgeText && (
            <span className="rounded-full bg-forest-50 px-2.5 py-1 text-[11px] font-medium text-forest-700 ring-1 ring-forest-200/70">
              {badgeText}
            </span>
          )}
        </div>

        <div className="mt-5">
          {subtitle && (
            <p className="text-xs font-medium tracking-wide text-forest-600 uppercase">
              {subtitle}
            </p>
          )}
          <h3 className="mt-1 text-lg font-semibold tracking-tight text-slate-900">
            {title}
          </h3>
          <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
        </div>

        {highlights.length > 0 && (
          <ul className="mt-4 space-y-2 border-t border-slate-100 pt-4">
            {highlights.map((item) => (
              <li
                key={item}
                className="flex items-center gap-2 text-xs font-medium text-slate-600"
              >
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-forest-500" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-6 pt-2">
        <Link
          to={to}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-forest-800 px-4 py-2.5 text-sm font-medium text-white transition-colors duration-200 hover:bg-forest-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest-700"
        >
          <span>{ctaLabel}</span>
          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
        </Link>
      </div>
    </article>
  )
}
