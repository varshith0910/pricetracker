export default function StatusBadge({ currentPrice, targetPrice }) {
  const reached =
    currentPrice != null && targetPrice != null && Number(currentPrice) <= Number(targetPrice)

  if (reached) {
    return (
      <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 ring-1 ring-emerald-100">
        Target Reached
      </span>
    )
  }

  return (
    <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 ring-1 ring-indigo-100">
      Tracking
    </span>
  )
}
