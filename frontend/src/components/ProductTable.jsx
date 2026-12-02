import { Link } from 'react-router-dom'
import { formatCurrency, formatRelativeTime, getStoreName } from '../utils/format'
import StatusBadge from './StatusBadge'

export default function ProductTable({ products, onDelete, deletingId }) {
  return (
    <div className="hidden overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm xl:block">
      <table className="min-w-full divide-y divide-slate-100">
        <thead className="bg-slate-50">
          <tr>
            {['Product', 'Store', 'Current', 'Target', 'Status', 'Last checked', 'Actions'].map((heading) => (
              <th
                key={heading}
                scope="col"
                className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500"
              >
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {products.map((product) => (
            <tr key={product.id} className="hover:bg-slate-50/80">
              <td className="px-4 py-4">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 overflow-hidden rounded-lg bg-slate-100">
                    {product.image_url ? (
                      <img src={product.image_url} alt="" className="h-full w-full object-cover" />
                    ) : null}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-medium text-slate-900">{product.title}</p>
                  </div>
                </div>
              </td>
              <td className="px-4 py-4 text-sm text-slate-600">{getStoreName(product.url)}</td>
              <td className="px-4 py-4 text-sm font-medium text-slate-900">
                {formatCurrency(product.current_price)}
              </td>
              <td className="px-4 py-4 text-sm font-medium text-slate-900">
                {formatCurrency(product.target_price)}
              </td>
              <td className="px-4 py-4">
                <StatusBadge currentPrice={product.current_price} targetPrice={product.target_price} />
              </td>
              <td className="px-4 py-4 text-sm text-slate-600">{formatRelativeTime(product.last_checked)}</td>
              <td className="px-4 py-4">
                <div className="flex gap-2">
                  <Link
                    to={`/products/${product.id}`}
                    className="rounded-lg bg-indigo-50 px-3 py-1.5 text-sm font-medium text-indigo-700 hover:bg-indigo-100"
                  >
                    View
                  </Link>
                  <button
                    type="button"
                    onClick={() => onDelete(product)}
                    disabled={deletingId === product.id}
                    className="rounded-lg px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-60"
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
