import { BellRing, Package, Plus, TrendingDown } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import AppShell from '../components/AppShell'
import ConfirmDialog from '../components/ConfirmDialog'
import EmptyState from '../components/EmptyState'
import LoadingSpinner from '../components/LoadingSpinner'
import ProductCard from '../components/ProductCard'
import ProductTable from '../components/ProductTable'
import StatsCard from '../components/StatsCard'
import { useToast } from '../context/ToastContext'
import { deleteProduct, enrichWithLastChecked, listProducts } from '../services/products'
import { getGreeting, parseApiError } from '../utils/format'

function DashboardSkeleton() {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-28 animate-pulse rounded-2xl bg-slate-200/70" />
        ))}
      </div>
      <div className="h-40 animate-pulse rounded-2xl bg-slate-200/70" />
      <div className="h-56 animate-pulse rounded-2xl bg-slate-200/70" />
    </div>
  )
}

export default function Dashboard() {
  const { showToast } = useToast()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [pendingDelete, setPendingDelete] = useState(null)
  const [deletingId, setDeletingId] = useState(null)

  const loadProducts = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await listProducts()
      const enriched = await enrichWithLastChecked(data)
      setProducts(enriched)
    } catch (err) {
      setError(parseApiError(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadProducts()
  }, [loadProducts])

  const stats = useMemo(() => {
    const tracked = products.length
    const alertsSent = products.filter((product) => product.alert_sent).length
    const priceDrops = products.filter(
      (product) =>
        product.current_price != null &&
        product.target_price != null &&
        Number(product.current_price) <= Number(product.target_price),
    ).length

    return {
      tracked,
      priceDrops,
      alertsSent,
      active: tracked,
    }
  }, [products])

  const confirmDelete = async () => {
    if (!pendingDelete) return
    setDeletingId(pendingDelete.id)
    try {
      await deleteProduct(pendingDelete.id)
      setProducts((current) => current.filter((item) => item.id !== pendingDelete.id))
      showToast('Product tracking removed.')
      setPendingDelete(null)
    } catch (err) {
      showToast(parseApiError(err), 'error')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <AppShell>
      <div className="space-y-8">
        <section>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">{getGreeting()}!</h1>
          <p className="mt-2 text-slate-600">Track your products and never miss a price drop.</p>
        </section>

        {loading ? <DashboardSkeleton /> : null}

        {!loading && error ? (
          <div className="rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
        ) : null}

        {!loading && !error ? (
          <>
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatsCard label="Products Tracked" value={stats.tracked} icon={Package} accent="indigo" />
              <StatsCard label="Price Drops" value={stats.priceDrops} icon={TrendingDown} accent="emerald" />
              <StatsCard label="Alerts Sent" value={stats.alertsSent} icon={BellRing} accent="violet" />
              <StatsCard label="Active Trackers" value={stats.active} icon={Package} accent="sky" />
            </section>

            <section className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">Your tracked products</h2>
                <p className="text-sm text-slate-600">Monitor current prices and target goals in one place.</p>
              </div>
              <Link
                to="/products/add"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-medium text-white shadow-sm hover:bg-indigo-500"
              >
                <Plus className="h-4 w-4" />
                Add Product
              </Link>
            </section>

            {products.length === 0 ? (
              <EmptyState
                title="No products tracked yet."
                description="Add your first product to start monitoring prices."
              />
            ) : (
              <>
                <ProductTable products={products} onDelete={setPendingDelete} deletingId={deletingId} />
                <div className="space-y-4 xl:hidden">
                  {products.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onDelete={setPendingDelete}
                      deleting={deletingId === product.id}
                    />
                  ))}
                </div>
              </>
            )}
          </>
        ) : null}
      </div>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete tracked product?"
        description="This will stop tracking the product for your account. You can add it again later."
        confirmLabel="Delete"
        loading={Boolean(deletingId)}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </AppShell>
  )
}
