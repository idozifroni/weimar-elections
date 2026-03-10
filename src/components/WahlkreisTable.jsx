import { useState, useMemo } from 'react'
import wahlkreisResults from '../data/wahlkreis_results.json'
import { PARTY_COLORS } from '../utils/partyColors'

const ELECTION_KEY_MAP = {
  'September 1930': '1930',
  'July 1932':      '1932jul',
  'November 1932':  '1932nov',
  'March 1933':     '1933mar',
}

// Party columns shown in the table, left to right.
// Each key matches a canonical party key from canonicalParty() and PARTY_COLORS.
const PARTY_COLS = [
  { key: 'NSDAP',   label: 'NSDAP',    fullName: 'Nazi Party (NSDAP)' },
  { key: 'SPD',     label: 'SPD',      fullName: 'Social Democrats — incl. USPD splinter' },
  { key: 'KPD',     label: 'KPD',      fullName: 'Communist Party (KPD)' },
  { key: 'DNVP',    label: 'DNVP',     fullName: 'German National People\'s Party (DNVP)' },
  { key: 'Zentrum', label: 'Z',        fullName: 'Centre Party (Zentrum)' },
  { key: 'BVP',     label: 'BVP',      fullName: 'Bavarian People\'s Party (BVP)' },
  { key: 'DVP',     label: 'DVP',      fullName: 'German People\'s Party (DVP)' },
  { key: 'DSP',     label: 'DDP/DStP', fullName: 'German Democratic / State Party' },
]

// Same canonicalization as WahlkreisMap.jsx — consolidates historical abbreviation variants.
function canonicalParty(abbr) {
  if (!abbr) return 'Sonstige'
  const a = abbr.trim()
  if (a === 'NSDAP') return 'NSDAP'
  if (a === 'KPD') return 'KPD'
  if (a === 'SPD' || a === 'USPD' || a === 'DL' || a === 'SAPD') return 'SPD'
  if (a === 'DNVP') return 'DNVP'
  if (a === 'BVP') return 'BVP'
  if (a === 'Z') return 'Zentrum'
  if (a === 'DVP') return 'DVP'
  if (a.startsWith('DDP') || a.startsWith('DStP')) return 'DSP'
  if (a.startsWith('CSVD') || a.startsWith('DR') || a.startsWith('KVP')) return 'CSVD'
  if (a.startsWith('Bauern') || a.startsWith('DLV') || a.startsWith('SLV') || a === 'DBP') return 'Landvolk'
  if (a.startsWith('Mittelstand') || a.startsWith('WP') || a === 'WBWB') return 'WP'
  return 'Sonstige'
}

// Small sort-direction arrow shown in column headers
function SortIcon({ active, dir }) {
  if (!active) return <span className="ml-0.5 text-gray-300">↕</span>
  return <span className="ml-0.5">{dir === 'desc' ? '↓' : '↑'}</span>
}

export default function WahlkreisTable({ electionLabel }) {
  // Default: sort alphabetically by district name
  const [sort, setSort] = useState({ col: 'name', dir: 'asc' })

  const electionKey = ELECTION_KEY_MAP[electionLabel] || '1930'

  // Build one row per Wahlkreis, aggregating vote % by canonical party
  const rows = useMemo(() => {
    return Object.entries(wahlkreisResults)
      .map(([id, district]) => {
        const election = district.elections?.[electionKey]
        if (!election) return null

        const pcts = {}
        for (const p of election.parties || []) {
          const canon = canonicalParty(p.abbr)
          pcts[canon] = (pcts[canon] || 0) + (p.pct || 0)
        }

        return {
          id,
          name: district.name,
          pcts,
          totalVotes: election.total_valid_votes,
        }
      })
      .filter(Boolean)
  }, [electionKey])

  const sorted = useMemo(() => {
    return [...rows].sort((a, b) => {
      if (sort.col === 'name') {
        const cmp = a.name.localeCompare(b.name)
        return sort.dir === 'asc' ? cmp : -cmp
      }
      const va = sort.col === 'votes'
        ? (a.totalVotes || 0)
        : (a.pcts[sort.col] || 0)
      const vb = sort.col === 'votes'
        ? (b.totalVotes || 0)
        : (b.pcts[sort.col] || 0)
      return sort.dir === 'asc' ? va - vb : vb - va
    })
  }, [rows, sort])

  const handleSort = (col) => {
    setSort(prev => {
      if (prev.col === col) {
        // Toggle direction
        return { col, dir: prev.dir === 'desc' ? 'asc' : 'desc' }
      }
      // First click on a party column: sort descending (highest first).
      // First click on name column: sort ascending (A–Z).
      return { col, dir: col === 'name' ? 'asc' : 'desc' }
    })
  }

  return (
    <div>
      <p className="text-xs text-gray-400 mb-2">
        Click any column header to sort. Leading party per district shown in color.
        Values are % of valid votes cast in that district.
      </p>
      <div className="overflow-x-auto rounded border border-gray-200">
        <table className="w-full text-xs border-collapse min-w-max">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              {/* District name — sticky so it doesn't scroll away */}
              <th
                onClick={() => handleSort('name')}
                className="text-left py-2.5 px-3 font-semibold text-gray-600 cursor-pointer hover:bg-gray-100 sticky left-0 bg-gray-50 z-10 whitespace-nowrap select-none"
              >
                District <SortIcon active={sort.col === 'name'} dir={sort.dir} />
              </th>

              {PARTY_COLS.map(col => {
                const isActive = sort.col === col.key
                const color = PARTY_COLORS[col.key] || '#374151'
                return (
                  <th
                    key={col.key}
                    title={col.fullName}
                    onClick={() => handleSort(col.key)}
                    className="text-right py-2.5 px-2 font-semibold cursor-pointer hover:bg-gray-100 whitespace-nowrap select-none"
                    style={{
                      color,
                      borderBottom: isActive ? `2px solid ${color}` : undefined,
                    }}
                  >
                    {col.label} <SortIcon active={isActive} dir={sort.dir} />
                  </th>
                )
              })}

              <th
                onClick={() => handleSort('votes')}
                className="text-right py-2.5 px-3 font-semibold text-gray-500 cursor-pointer hover:bg-gray-100 whitespace-nowrap select-none"
                style={{ borderBottom: sort.col === 'votes' ? '2px solid #6B7280' : undefined }}
              >
                Valid votes <SortIcon active={sort.col === 'votes'} dir={sort.dir} />
              </th>
            </tr>
          </thead>

          <tbody>
            {sorted.map((row, i) => {
              // The highest % among the columns we display
              const maxPct = Math.max(0, ...PARTY_COLS.map(c => row.pcts[c.key] || 0))
              const rowBg = i % 2 === 0 ? 'white' : '#F9FAFB'

              return (
                <tr
                  key={row.id}
                  style={{ backgroundColor: rowBg }}
                  className="hover:bg-blue-50 transition-colors"
                >
                  {/* District name — sticky */}
                  <td
                    className="py-1.5 px-3 font-medium text-gray-700 sticky left-0 z-10 whitespace-nowrap"
                    style={{ backgroundColor: rowBg }}
                  >
                    {row.name}
                  </td>

                  {PARTY_COLS.map(col => {
                    const pct = row.pcts[col.key] || 0
                    const isLeading = pct > 0 && pct === maxPct
                    const isSortCol = sort.col === col.key

                    return (
                      <td
                        key={col.key}
                        className="py-1.5 px-2 text-right tabular-nums"
                        style={{
                          color: isLeading
                            ? (PARTY_COLORS[col.key] || '#374151')
                            : isSortCol
                              ? '#374151'
                              : '#6B7280',
                          fontWeight: isLeading ? 700 : isSortCol ? 500 : 400,
                          backgroundColor: isSortCol && !isLeading
                            ? 'rgba(0,0,0,0.02)'
                            : undefined,
                        }}
                      >
                        {pct > 0 ? `${pct.toFixed(1)}%` : '—'}
                      </td>
                    )
                  })}

                  <td className="py-1.5 px-3 text-right text-gray-400 tabular-nums whitespace-nowrap">
                    {row.totalVotes ? row.totalVotes.toLocaleString() : '—'}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
