import { useState } from 'react'
import { PARTY_COLORS, PARTY_NAMES } from '../utils/partyColors'

/**
 * SeatHemicycle — parliament-style semicircle seat diagram.
 *
 * Algorithm (matches Wikipedia's parliament chart):
 * - The arc from left (π radians) to right (0 radians) is divided into
 *   contiguous angular wedges, one per party, proportional to seat count.
 * - Each seat dot is placed along a row arc and colored by whichever
 *   party's angular wedge its angle falls in.
 * - This gives the clean left-to-right block effect seen on Wikipedia.
 */

const WIDTH = 400
const HEIGHT = 230
const CX = WIDTH / 2
const CY = 195
const DOT_R = 3
const R_INNER = 100
const ROW_GAP = 10
const NUM_ROWS = 9

export default function SeatHemicycle({ parties, totalSeats }) {
  const [tooltip, setTooltip] = useState(null)

  // 1. Sort parties left to right by political position
  const sorted = [...parties].sort((a, b) => a.political_position - b.political_position)

  // 2. Calculate seats per row, proportional to arc length.
  const radii = Array.from({ length: NUM_ROWS }, (_, i) => R_INNER + i * ROW_GAP)
  const arcLengths = radii.map(r => Math.PI * r)
  const totalArc = arcLengths.reduce((a, b) => a + b, 0)
  const seatsPerRow = arcLengths.map(arc => Math.round((arc / totalArc) * totalSeats))
  const drift = seatsPerRow.reduce((a, b) => a + b, 0) - totalSeats
  seatsPerRow[NUM_ROWS - 1] -= drift

  // 3. Generate all seat positions, storing each dot's column fraction
  //    (its left-to-right position within its row, 0 = left, 1 = right) and row index.
  const allPositions = []
  for (let row = 0; row < NUM_ROWS; row++) {
    const r = radii[row]
    const n = seatsPerRow[row]
    for (let i = 0; i < n; i++) {
      const colFrac = i / (n - 1)
      const theta = Math.PI * (1 - colFrac)
      allPositions.push({
        x: CX + r * Math.cos(theta),
        y: CY - r * Math.sin(theta),
        colFrac,
        row,
      })
    }
  }

  // Sort by discretised column slot (rounds colFrac to the nearest seat on a
  // 0-to-totalSeats scale), then by row within the same slot.
  // This groups all rows at the same angular position together, so a small
  // party's few dots land in consecutive rows at the same angle — visually
  // adjacent — without disturbing the even row edges.
  allPositions.sort((a, b) => {
    const slotA = Math.round(a.colFrac * (totalSeats - 1))
    const slotB = Math.round(b.colFrac * (totalSeats - 1))
    if (slotA !== slotB) return slotA - slotB
    return a.row - b.row
  })

  // 4. Assign parties to consecutive positions in left-to-right political order.
  const dots = []
  let posIdx = 0
  for (const party of sorted) {
    for (let s = 0; s < party.seats; s++) {
      if (posIdx < allPositions.length) {
        const { x, y } = allPositions[posIdx++]
        dots.push({ x, y, party })
      }
    }
  }

  function handleMouseEnter(e, party) {
    const rect = e.currentTarget.closest('svg').getBoundingClientRect()
    setTooltip({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      party,
    })
  }

  function handleMouseLeave() {
    setTooltip(null)
  }

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="w-full max-w-2xl mx-auto"
        aria-label="Parliament seat diagram"
      >
        {dots.map((dot, i) => (
          <circle
            key={i}
            cx={dot.x}
            cy={dot.y}
            r={DOT_R}
            fill={PARTY_COLORS[dot.party.id] || PARTY_COLORS.Sonstige}
            opacity={0.92}
            className="cursor-pointer"
            onMouseEnter={e => handleMouseEnter(e, dot.party)}
            onMouseLeave={handleMouseLeave}
          />
        ))}

        <text
          x={CX}
          y={CY - 10}
          textAnchor="middle"
          fontSize="13"
          fill="#9CA3AF"
          fontFamily="sans-serif"
        >
          {totalSeats} seats
        </text>
      </svg>

      {/* Hover tooltip */}
      {tooltip && (
        <div
          className="absolute pointer-events-none z-10 bg-white border border-gray-200 rounded shadow-md px-3 py-2 text-sm"
          style={{
            left: tooltip.x + 12,
            top: tooltip.y - 10,
          }}
        >
          <div className="flex items-center gap-2 font-semibold">
            <span
              className="inline-block w-3 h-3 rounded-sm flex-shrink-0"
              style={{ backgroundColor: PARTY_COLORS[tooltip.party.id] || PARTY_COLORS.Sonstige }}
            />
            {tooltip.party.abbreviation}
          </div>
          <div className="text-gray-500 text-xs mt-0.5">{tooltip.party.name}</div>
          <div className="mt-1">{tooltip.party.vote_percent}% of votes</div>
          <div className="text-gray-500">{tooltip.party.seats} seats</div>
        </div>
      )}
    </div>
  )
}
