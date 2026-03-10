import {
  BarChart, Bar, XAxis, YAxis, Tooltip, Cell, ResponsiveContainer
} from 'recharts'
import { PARTY_COLORS } from '../utils/partyColors'

function CustomTooltip({ active, payload }) {
  if (active && payload && payload.length) {
    const d = payload[0].payload
    return (
      <div className="bg-white border border-gray-200 rounded px-3 py-2 text-sm shadow">
        <p className="font-semibold">{d.name}</p>
        <p>{d.vote_percent}% of votes</p>
        <p>{d.seats} seats</p>
        {d.data_status === 'pending' && (
          <p className="text-amber-600 text-xs mt-1">⚠ Seat breakdown pending verification</p>
        )}
      </div>
    )
  }
  return null
}

export default function VoteBarChart({ parties }) {
  // Sort by vote share descending for the chart
  const data = [...parties]
    .sort((a, b) => b.vote_percent - a.vote_percent)
    .map(p => ({
      ...p,
      label: p.abbreviation,
    }))

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
        <XAxis
          dataKey="label"
          tick={{ fontSize: 12, fill: '#374151' }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tickFormatter={v => `${v}%`}
          tick={{ fontSize: 11, fill: '#6B7280' }}
          axisLine={false}
          tickLine={false}
          width={40}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f3f4f6' }} />
        <Bar dataKey="vote_percent" radius={[3, 3, 0, 0]}>
          {data.map(entry => (
            <Cell
              key={entry.id}
              fill={PARTY_COLORS[entry.id] || PARTY_COLORS.Sonstige}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
