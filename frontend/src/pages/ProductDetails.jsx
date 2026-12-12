import { ArrowLeft, RefreshCw } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import AppShell from '../components/AppShell'
import ConfirmDialog from '../components/ConfirmDialog'
import LoadingSpinner from '../components/LoadingSpinner'
import PriceChart from '../components/PriceChart'
import StatusBadge from '../components/StatusBadge'
import TargetPriceInput from '../components/TargetPriceInput'
import { useToast } from '../context/ToastContext'
import {
  checkProductNow,
  deleteProduct,
  getPriceHistory,
  getProduct,
  updateTargetPrice,
} from '../services/products'
import { formatCurrency, formatRelativeTime, getStoreName, parseApiError } from '../utils/format'

export default function ProductDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [product, setProduct] = useState(null)
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [checking, setChecking] = useState(false)
  const [targetModalOpen, setTargetModalOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [targetPrice, setTargetPrice] = useState('')
  const [targetError, setTargetError] = useState('')
  const [savingTarget, setSavingTarget] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const loadProduct = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [productData, historyData] = await Promise.all([
        getProduct(id),
        getPriceHistory(id),
      ])
      setProduct({
        ...productData,
        last_checked: historyData[historyData.length - 1]?.checked_at ?? productData.last_checked,
      })
      setHistory(historyData)
      setTargetPrice(String(productData.target_price ?? ''))
    } catch (err) {
      setError(parseApiError(err))
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    loadProduct()
  }, [loadProduct])

  const savings = useMemo(() => {
    if (product?.current_price == null || product?.target_price == null) return null
    return Math.max(Number(product.current_price) - Number(product.target_price), 0)
  }, [product])

  const handleCheckNow = async () => {
    setChecking(true)
    try {
      await checkProductNow(id)
      await loadProduct()
      showToast('Price check completed.')
    } catch (err) {
      showToast(parseApiError(err), 'error')
    } finally {
      setChecking(false)
    }
  }

  const handleSaveTarget = async () => {
    const parsed = Number(targetPrice)
    if (!parsed || parsed <= 0) {
      setTargetError('Enter a valid target price.')
      return
    }
    setSavingTarget(true)
    setTargetError('')
    try {
      await updateTargetPrice(id, parsed)
      await loadProduct()
      setTargetModalOpen(false)
      showToast('Target price updated.')
    } catch (err) {
      setTargetError(parseApiError(err))
    } finally {
      setSavingTarget(false)
    }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await deleteProduct(id)
      showToast('Product tracking removed.')
      navigate('/dashboard')
    } catch (err) {
      showToast(parseApiError(err), 'error')
    } finally {
      setDeleting(false)
      setDeleteOpen(false)
    }
  }

  if (loading) {
    return (
      <AppShell>
        <LoadingSpinner label="Loading product details..." className="py-20" />
      </AppShell>
    )
  }

  if (error || !product) {
    return (
      <AppShell>
        <div className="rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error || 'Product not found.'}
        </div>
        <Link to="/dashboard" className="mt-4 inline-flex text-sm font-medium text-indigo-600">
          Back to dashboard
        </Link>
      </AppShell>
    )
  }

  return (
    <AppShell>
      <div className="space-y-8">
        <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900">
          <ArrowLeft className="h-4 w-4" />
          Back to dashboard
        </Link>

        <section className="grid gap-6 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm lg:grid-cols-[220px_1fr]">
          <div className="overflow-hidden rounded-xl bg-slate-100">
            {product.image_url ? (
              <img src={product.image_url} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-52 items-center justify-center text-sm text-slate-400">No image</div>
            )}
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">{getStoreName(product.url)}</p>
            <h1 className="mt-1 text-3xl font-bold text-slate-900">{product.title}</h1>
            <div className="mt-4">
              <StatusBadge currentPrice={product.current_price} targetPrice={product.target_price} />
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs uppercase tracking-wide text-slate-500">Current Price</p>
                <p className="mt-2 text-2xl font-semibold text-slate-900">{formatCurrency(product.current_price)}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs uppercase tracking-wide text-slate-500">Target Price</p>
                <p className="mt-2 text-2xl font-semibold text-slate-900">{formatCurrency(product.target_price)}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs uppercase tracking-wide text-slate-500">Potential Savings</p>
                <p className="mt-2 text-2xl font-semibold text-emerald-600">
                  {savings != null && savings > 0 ? formatCurrency(savings) : '—'}
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">Price History</h2>
              <p className="text-sm text-slate-600">Track how the product price changes over time.</p>
            </div>
            <button
              type="button"
              onClick={handleCheckNow}
              disabled={checking}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${checking ? 'animate-spin' : ''}`} />
              {checking ? 'Checking...' : 'Check now'}
            </button>
          </div>
          <div className="mt-6">
            <PriceChart history={history} />
          </div>
          <dl className="mt-6 grid gap-4 sm:grid-cols-3">
            <div>
              <dt className="text-xs text-slate-500">Last checked</dt>
              <dd className="mt-1 font-medium text-slate-800">{formatRelativeTime(product.last_checked)}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Number of price checks</dt>
              <dd className="mt-1 font-medium text-slate-800">{history.length}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Alert status</dt>
              <dd className="mt-1 font-medium text-slate-800">
                {product.alert_sent ? 'Alert sent' : 'Waiting for target price'}
              </dd>
            </div>
          </dl>
        </section>

        <section className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setTargetModalOpen(true)}
            className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-500"
          >
            Change Target Price
          </button>
          <button
            type="button"
            onClick={() => setDeleteOpen(true)}
            className="rounded-xl border border-red-100 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50"
          >
            Stop Tracking
          </button>
          <button
            type="button"
            onClick={() => setDeleteOpen(true)}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Delete Product
          </button>
        </section>
      </div>

      {targetModalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-slate-900">Change target price</h3>
            <div className="mt-4">
              <TargetPriceInput
                value={targetPrice}
                onChange={setTargetPrice}
                disabled={savingTarget}
                error={targetError}
              />
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setTargetModalOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveTarget}
                disabled={savingTarget}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
              >
                {savingTarget ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={deleteOpen}
        title="Stop tracking this product?"
        description="This removes the product from your dashboard and stops price alerts for your account."
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteOpen(false)}
      />
    </AppShell>
  )
}
