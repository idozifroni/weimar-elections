import { PARTY_COLORS } from '../utils/partyColors'

function Delta({ value, decimals = 1 }) {
  if (value === null || value === undefined) return null
  if (value === 0) return <span className="text-xs ml-1 text-gray-400">±0</span>
  const sign = value > 0 ? '+' : ''
  const text = `${sign}${value.toFixed(decimals)}`
  const color = value > 0 ? 'text-green-600' : 'text-red-600'
  return <span className={`text-xs ml-1 ${color}`}>{text}</span>
}

export default function PartyTable({ parties, prevParties }) {
  const sorted = [...parties].sort((a, b) => b.seats - a.seats)

  const prevById = prevParties
    ? Object.fromEntries(prevParties.map(p => [p.id, p]))
    : null

  return (
    <table className="w-full text-sm text-left border-collapse">
      <thead>
        <tr className="border-b border-gray-200 text-gray-500 text-xs uppercase tracking-wide">
          <th className="py-2 pr-4">Party</th>
          <th className="py-2 pr-4 text-right">Votes</th>
          <th className="py-2 pr-4 text-right">%</th>
          <th className="py-2 text-right">Seats</th>
        </tr>
      </thead>
      <tbody>
        {sorted.map(party => {
          const prev = prevById?.[party.id]
          const deltaPct   = prev != null ? +(party.vote_percent - prev.vote_percent).toFixed(2) : null
          const deltaSeats = prev != null ? party.seats - prev.seats : null

          return (
            <tr key={party.id} className="border-b border-gray-100 hover:bg-gray-50">
              <td className="py-2 pr-4">
                <div className="flex items-center gap-2">
                  <span
                    className="inline-block w-3 h-3 rounded-sm flex-shrink-0"
                    style={{ backgroundColor: PARTY_COLORS[party.id] || PARTY_COLORS.Sonstige }}
                  />
                  <span className="font-medium">{party.abbreviation}</span>
                  {party.data_status === 'pending' && (
                    <span className="text-amber-600 text-xs" title={party.notes}>⚠</span>
                  )}
                </div>
                <div className="text-gray-400 text-xs pl-5">{party.name}</div>
              </td>
              <td className="py-2 pr-4 text-right text-gray-600">
                {party.votes.toLocaleString()}
              </td>
              <td className="py-2 pr-4 text-right font-medium">
                {party.vote_percent}%
                <Delta value={deltaPct} decimals={1} />
              </td>
              <td className="py-2 text-right font-bold">
                {party.seats}
                <Delta value={deltaSeats} decimals={0} />
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
