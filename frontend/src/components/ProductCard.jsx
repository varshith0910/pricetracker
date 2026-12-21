import { ExternalLink, Eye, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatCurrency, formatRelativeTime, getStoreName } from '../utils/format'
import StatusBadge from './StatusBadge'

export default function ProductCard({ product, onDelete, deleting = false }) {
  const difference =
    product.current_price != null && product.target_price != null
      ? Number(product.current_price) - Number(product.target_price)
      : null

  return (
    <article className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="h-28 w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:h-32 sm:w-32">
          {product.image_url ? (
            <img src={product.image_url} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-slate-400">No image</div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                {getStoreName(product.url)}
              </p>
              <h3 className="mt-1 text-lg font-semibold text-slate-900">{product.title}</h3>
            </div>
            <StatusBadge currentPrice={product.current_price} targetPrice={product.target_price} />
          </div>

          <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="text-xs text-slate-500">Current Price</dt>
              <dd className="mt-1 font-semibold text-slate-900">{formatCurrency(product.current_price)}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Target Price</dt>
              <dd className="mt-1 font-semibold text-slate-900">{formatCurrency(product.target_price)}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Difference</dt>
              <dd className="mt-1 font-semibold text-slate-900">
                {difference == null ? '—' : formatCurrency(difference)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Last checked</dt>
              <dd className="mt-1 font-medium text-slate-700">{formatRelativeTime(product.last_checked)}</dd>
            </div>
          </dl>

          <div className="mt-5 flex flex-wrap gap-2">
            <Link
              to={`/products/${product.id}`}
              aria-label={`View information for ${product.title}`}
              className="inline-flex items-center rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
            >
              <Eye className="mr-2 h-4 w-4" />
              View Product Information
            </Link>
            <a
              href={product.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <ExternalLink className="h-4 w-4" />
              Open URL
            </a>
            <button
              type="button"
              onClick={() => onDelete(product)}
              disabled={deleting}
              className="inline-flex items-center gap-2 rounded-xl border border-red-100 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-60"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}
