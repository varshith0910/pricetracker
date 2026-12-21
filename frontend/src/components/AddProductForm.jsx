import { Link2, Search } from 'lucide-react'
import TargetPriceInput from './TargetPriceInput'

export default function AddProductForm({
  step,
  url,
  onUrlChange,
  targetPrice,
  onTargetPriceChange,
  preview,
  urlError,
  targetError,
  generalError,
  loading,
  onCheckProduct,
  onStartTracking,
  onCancelPreview,
}) {
  return (
    <div className="space-y-6">
      {step === 'url' ? (
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <label htmlFor="product-url" className="block text-sm font-medium text-slate-700">
            Product URL
          </label>
          <div className="relative mt-2">
            <Link2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="product-url"
              type="url"
              value={url}
              onChange={(event) => onUrlChange(event.target.value)}
              placeholder="Amazon.in product URL or https://amzn.in/d/..."
              className="block w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm shadow-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>
          <p className="mt-2 text-xs text-slate-500">Amazon.in product links and amzn.in short links are supported.</p>
          {urlError ? <p className="mt-2 text-sm text-red-600">{urlError}</p> : null}
          {generalError ? <p className="mt-2 text-sm text-red-600">{generalError}</p> : null}
          <button
            type="button"
            onClick={onCheckProduct}
            disabled={loading}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-60"
          >
            <Search className="h-4 w-4" />
            {loading ? 'Fetching product information...' : 'Check Product'}
          </button>
        </div>
      ) : null}

      {step === 'preview' && preview ? (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-5 sm:flex-row">
              <div className="h-40 w-full overflow-hidden rounded-xl bg-slate-100 sm:w-40">
                {preview.image_url ? (
                  <img src={preview.image_url} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-slate-400">No image</div>
                )}
              </div>
              <div>
                <p className="text-sm font-medium text-indigo-600">Product found</p>
                <h3 className="mt-1 text-xl font-semibold text-slate-900">{preview.title}</h3>
                <p className="mt-3 text-2xl font-semibold text-slate-900">
                  Current price: {preview.current_price != null ? `₹${Number(preview.current_price).toLocaleString('en-IN')}` : 'Unavailable'}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <TargetPriceInput
              value={targetPrice}
              onChange={onTargetPriceChange}
              disabled={loading}
              error={targetError}
            />
            {generalError ? <p className="mt-3 text-sm text-red-600">{generalError}</p> : null}
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onStartTracking}
                disabled={loading}
                className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-60"
              >
                {loading ? 'Saving...' : 'Start Tracking'}
              </button>
              <button
                type="button"
                onClick={onCancelPreview}
                disabled={loading}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
