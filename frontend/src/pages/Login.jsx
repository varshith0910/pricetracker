import { ShieldCheck } from 'lucide-react'
import { Navigate, useLocation } from 'react-router-dom'
import Logo from '../components/Logo'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { isAuthenticated, loading, loginWithGoogle } = useAuth()
  const location = useLocation()
  const redirectTo = location.state?.from ?? '/dashboard'

  if (!loading && isAuthenticated) {
    return <Navigate to={redirectTo} replace />
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-3xl border border-slate-100 bg-white p-8 shadow-lg">
        <div className="flex justify-center">
          <Logo />
        </div>
        <h1 className="mt-6 text-center text-2xl font-semibold text-slate-900">Welcome to PriceTracker</h1>
        <p className="mt-2 text-center text-sm text-slate-600">
          Sign in to track products, set target prices, and receive alerts.
        </p>

        <button
          type="button"
          onClick={loginWithGoogle}
          className="mt-8 flex w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-800 shadow-sm transition hover:bg-slate-50"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-sm font-bold text-indigo-600">
            G
          </span>
          Continue with Google
        </button>

        <p className="mt-5 flex items-start gap-2 text-xs text-slate-500">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
          Sign in securely using your Google account.
        </p>
      </div>
    </div>
  )
}
