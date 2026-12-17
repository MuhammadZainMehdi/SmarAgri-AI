import StatusBadge from './StatusBadge'

export default function PlaceholderCard({
  title,
  description,
  icon: Icon,
  statusLabel = 'Awaiting Backend Integration',
  statusVariant = 'amber',
  details = [],
  footer,
}) {
  return (
    <section className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
      <div>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            {Icon && (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest-50 text-forest-800 ring-1 ring-forest-200/70">
                <Icon className="h-5 w-5" />
              </div>
            )}
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                {title}
              </h2>
            </div>
          </div>
          <StatusBadge label={statusLabel} variant={statusVariant} />
        </div>

        {description && (
          <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>
        )}

        {details.length > 0 && (
          <dl className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-sm">
            {details.map((item) => (
              <div
                key={item.label}
                className="flex flex-wrap items-baseline justify-between gap-2"
              >
                <dt className="font-medium text-slate-500">{item.label}</dt>
                <dd className="text-right font-mono text-xs text-slate-800">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      {footer && (
        <div className="mt-5 border-t border-slate-100 pt-4">{footer}</div>
      )}
    </section>
  )
}
