import { Eye } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatCurrency, formatRelativeTime, getStoreName } from '../utils/format'
import StatusBadge from './StatusBadge'

export default function ProductTable({ products, onDelete, deletingId }) {
  return (
    <div className="hidden overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm xl:block">
      <table className="w-full table-fixed divide-y divide-slate-100">
        <thead className="bg-slate-50">
          <tr>
            <th scope="col" className="w-[29%] px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Product</th>
            <th scope="col" className="w-[11%] px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Store</th>
            <th scope="col" className="w-[9%] px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Current</th>
            <th scope="col" className="w-[9%] px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Target</th>
            <th scope="col" className="w-[10%] px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Status</th>
            <th scope="col" className="w-[14%] px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Last checked</th>
            <th scope="col" className="w-[18%] px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {products.map((product) => (
            <tr key={product.id} className="hover:bg-slate-50/80">
              <td className="px-4 py-4">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                    {product.image_url ? (
                      <img src={product.image_url} alt="" className="h-full w-full object-cover" />
                    ) : null}
                  </div>
                  <div className="min-w-0">
                    <p className="overflow-hidden text-ellipsis whitespace-nowrap font-medium text-slate-900" title={product.title}>{product.title}</p>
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
                <div className="flex flex-wrap gap-2">
                  <Link
                    to={`/products/${product.id}`}
                    aria-label={`View information for ${product.title}`}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-indigo-50 px-3 py-1.5 text-sm font-medium text-indigo-700 hover:bg-indigo-100"
                  >
                    <Eye className="h-4 w-4" />
                    View Product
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
