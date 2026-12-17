export default function EmptyState({ icon: Icon, title, description }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-6 py-10 text-center">
      {Icon && (
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-slate-400 shadow-2xs ring-1 ring-slate-200/80">
          <Icon className="h-5 w-5" />
        </div>
      )}
      <p className="mt-3 text-sm font-semibold text-slate-800">{title}</p>
      {description && (
        <p className="mt-1 max-w-sm text-xs leading-5 text-slate-500">
          {description}
        </p>
      )}
    </div>
  )
}
