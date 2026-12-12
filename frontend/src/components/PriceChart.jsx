import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatCurrency } from '../utils/format'

function formatChartDate(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })
}

export default function PriceChart({ history }) {
  if (!history?.length) {
    return (
      <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 text-sm text-slate-500">
        No price history yet.
      </div>
    )
  }

  const data = history.map((point) => ({
    ...point,
    label: formatChartDate(point.checked_at),
  }))

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="label" tick={{ fill: '#64748b', fontSize: 12 }} />
          <YAxis
            tick={{ fill: '#64748b', fontSize: 12 }}
            tickFormatter={(value) => `₹${Math.round(value / 1000)}k`}
          />
          <Tooltip
            formatter={(value) => [formatCurrency(value), 'Price']}
            labelFormatter={(label) => `Date: ${label}`}
            contentStyle={{
              borderRadius: '12px',
              borderColor: '#e2e8f0',
              boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.08)',
            }}
          />
          <Line
            type="monotone"
            dataKey="price"
            stroke="#4f46e5"
            strokeWidth={3}
            dot={{ r: 4, fill: '#4f46e5' }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
