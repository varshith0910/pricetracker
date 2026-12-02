import { Bell, LineChart, Link as LinkIcon, Target } from 'lucide-react'
import { Link } from 'react-router-dom'
import Logo from '../components/Logo'
import { useAuth } from '../context/AuthContext'

const features = [
  {
    title: 'Track Product Prices',
    description: 'Add any supported product URL and monitor its price over time.',
    icon: LineChart,
  },
  {
    title: 'Set Target Price',
    description: 'Choose the price you want to pay and track progress toward it.',
    icon: Target,
  },
  {
    title: 'Automatic Price Checking',
    description: 'The backend checks prices on a schedule so you do not have to.',
    icon: LinkIcon,
  },
  {
    title: 'Email Price Drop Alerts',
    description: 'Get notified when a product reaches your target price.',
    icon: Bell,
  },
]

const steps = [
  'Add product URL',
  'Set your target price',
  'We monitor the price',
  'Get notified when it drops',
]

export default function Landing() {
  const { isAuthenticated, loginWithGoogle } = useAuth()

  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-slate-100">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Logo />
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-sm font-medium text-slate-600 hover:text-slate-900">
              Login
            </Link>
            <Link
              to={isAuthenticated ? '/dashboard' : '/login'}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
            >
              Start Tracking
            </Link>
          </div>
        </div>
      </header>

      <section className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8 lg:py-24">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">Smart price monitoring</p>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            Track Prices. Save Money.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-slate-600">
            Monitor your favorite products and get notified when their price drops.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to={isAuthenticated ? '/dashboard' : '/login'}
              className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-medium text-white shadow-sm hover:bg-indigo-500"
            >
              Start Tracking
            </Link>
            <button
              type="button"
              onClick={loginWithGoogle}
              className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Login with Google
            </button>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-100 bg-gradient-to-br from-indigo-50 via-white to-violet-50 p-6 shadow-lg">
          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Sample tracker</p>
                <p className="font-semibold text-slate-900">Wireless Headphones</p>
              </div>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                Target Reached
              </span>
            </div>
            <div className="mt-6 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Current</span>
                <span className="font-semibold text-slate-900">₹4,999</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Target</span>
                <span className="font-semibold text-slate-900">₹5,000</span>
              </div>
              <div className="h-28 rounded-xl bg-gradient-to-r from-indigo-100 via-indigo-50 to-violet-100">
                <svg viewBox="0 0 300 80" className="h-full w-full" aria-hidden="true">
                  <polyline
                    fill="none"
                    stroke="#4f46e5"
                    strokeWidth="4"
                    points="10,60 70,45 130,50 190,30 250,20 290,18"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-slate-50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-3xl font-bold text-slate-900">Everything you need to track smarter</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {features.map(({ title, description, icon: Icon }) => (
              <article key={title} className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-slate-900">{title}</h3>
                <p className="mt-2 text-sm text-slate-600">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-slate-900">How it works</h2>
          <ol className="mt-10 grid gap-4 sm:grid-cols-2">
            {steps.map((step, index) => (
              <li
                key={step}
                className="rounded-2xl border border-slate-100 bg-white px-5 py-4 text-left shadow-sm"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-sm font-semibold text-white">
                  {index + 1}
                </span>
                <p className="mt-3 font-medium text-slate-900">{step}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
          <Logo />
          <div className="flex flex-wrap items-center gap-5 text-sm text-slate-600">
            <span>About</span>
            <a href="https://github.com" className="hover:text-slate-900">
              GitHub
            </a>
            <span>Contact</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
