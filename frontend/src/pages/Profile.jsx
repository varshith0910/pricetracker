import { Bell, LogOut, Mail } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AppShell from '../components/AppShell'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

const NOTIFICATIONS_KEY = 'pricetracker_email_notifications'

export default function Profile() {
  const { user, logout } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [notificationsEnabled, setNotificationsEnabled] = useState(true)
  const [loggingOut, setLoggingOut] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem(NOTIFICATIONS_KEY)
    if (stored != null) {
      setNotificationsEnabled(stored === 'true')
    }
  }, [])

  const toggleNotifications = () => {
    const next = !notificationsEnabled
    setNotificationsEnabled(next)
    localStorage.setItem(NOTIFICATIONS_KEY, String(next))
    showToast(next ? 'Email notifications enabled locally.' : 'Email notifications disabled locally.')
  }

  const handleLogout = async () => {
    setLoggingOut(true)
    try {
      await logout()
      showToast('Logged out successfully.')
      navigate('/login')
    } finally {
      setLoggingOut(false)
    }
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Profile</h1>
          <p className="mt-2 text-slate-600">Manage your account and notification preferences.</p>
        </div>

        <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            {user?.picture ? (
              <img src={user.picture} alt="" className="h-20 w-20 rounded-full object-cover ring-4 ring-indigo-50" />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-slate-100 text-xl font-semibold text-slate-500">
                ?
              </div>
            )}
            <div>
              <h2 className="text-xl font-semibold text-slate-900">{user?.name ?? 'User'}</h2>
              <p className="mt-1 inline-flex items-center gap-2 text-sm text-slate-600">
                <Mail className="h-4 w-4" />
                {user?.email}
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">Settings</h3>
          <div className="mt-4 flex items-center justify-between gap-4 rounded-xl border border-slate-100 px-4 py-4">
            <div>
              <p className="font-medium text-slate-900">Email notifications</p>
              <p className="text-sm text-slate-600">
                UI preference only. Backend alerts still use your account email when enabled server-side.
              </p>
            </div>
            <button
              type="button"
              onClick={toggleNotifications}
              className={`relative inline-flex h-7 w-12 items-center rounded-full transition ${
                notificationsEnabled ? 'bg-indigo-600' : 'bg-slate-300'
              }`}
              aria-pressed={notificationsEnabled}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white transition ${
                  notificationsEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
              <Bell className="sr-only" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="mt-5 inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            <LogOut className="h-4 w-4" />
            {loggingOut ? 'Logging out...' : 'Logout'}
          </button>
        </section>
      </div>
    </AppShell>
  )
}
