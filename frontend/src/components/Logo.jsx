import { TrendingDown } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Logo({ to = '/', compact = false }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2 text-slate-900">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm">
        <TrendingDown className="h-5 w-5" aria-hidden="true" />
      </span>
      {!compact ? <span className="text-lg font-semibold tracking-tight">PriceTracker</span> : null}
    </Link>
  )
}
