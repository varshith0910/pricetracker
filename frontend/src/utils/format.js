export function formatCurrency(value) {
  if (value == null || Number.isNaN(Number(value))) {
    return '—'
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(value))
}

export function formatRelativeTime(isoDate) {
  if (!isoDate) return 'Not checked yet'
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return 'Unknown'

  const diffMs = Date.now() - date.getTime()
  const minutes = Math.round(diffMs / 60000)
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? '' : 's'} ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`
  const days = Math.round(hours / 24)
  return `${days} day${days === 1 ? '' : 's'} ago`
}

export function getStoreName(url) {
  try {
    const hostname = new URL(url).hostname.replace(/^www\./, '')
    if (hostname.includes('amazon')) return 'Amazon'
    return hostname
  } catch {
    return 'Unknown store'
  }
}

export function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

export function parseApiError(error) {
  const detail = error?.response?.data?.detail
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg).join(', ')
  }
  if (error?.message === 'Network Error') {
    return 'Network error. Make sure the backend is running.'
  }
  return 'Something went wrong. Please try again.'
}

export function isValidHttpUrl(value) {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

export function isSupportedStoreUrl(value) {
  if (!isValidHttpUrl(value)) return false
  try {
    const hostname = new URL(value).hostname.toLowerCase()
    return hostname.includes('amazon')
  } catch {
    return false
  }
}
