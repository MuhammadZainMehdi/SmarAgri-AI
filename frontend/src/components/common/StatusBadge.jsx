const VARIANT_CLASSES = {
  neutral: 'bg-slate-100 text-slate-700 ring-slate-200/80',
  amber: 'bg-amber-50 text-amber-800 ring-amber-200/80',
  forest: 'bg-forest-100 text-forest-800 ring-forest-200',
  emerald: 'bg-emerald-50 text-emerald-800 ring-emerald-200/80',
}

export default function StatusBadge({ label, variant = 'neutral' }) {
  const classes = VARIANT_CLASSES[variant] || VARIANT_CLASSES.neutral

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${classes}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
      {label}
    </span>
  )
}
