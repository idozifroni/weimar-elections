import { useState } from 'react'
import { ELECTIONS } from './data/elections'
import SeatHemicycle from './components/SeatHemicycle'
import VoteBarChart from './components/VoteBarChart'
import PartyTable from './components/PartyTable'
import WahlkreisMap from './components/WahlkreisMap'
import WahlkreisTable from './components/WahlkreisTable'

export default function App() {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const electionData = ELECTIONS[selectedIndex]
  const { parties, total_seats, total_valid_votes, turnout_percent, date, label, notes, source, source_secondary } = electionData

  const formattedDate = new Date(date).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric'
  })

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white px-6 py-4">
        <h1 className="text-xl font-bold tracking-tight">Weimar Republic Elections</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Germany, 1919–1933 — A historical reference
        </p>
      </header>

      {/* Election tabs */}
      <nav className="bg-white border-b border-gray-200 px-6">
        <div className="max-w-5xl mx-auto flex gap-1">
          {ELECTIONS.map((e, i) => (
            <button
              key={e.date}
              onClick={() => setSelectedIndex(i)}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                i === selectedIndex
                  ? 'border-gray-900 text-gray-900'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {e.label}
            </button>
          ))}
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* Election title */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold">Reichstag Election — {label}</h2>
          <p className="text-gray-500 text-sm mt-1">{formattedDate}</p>
          <div className="flex gap-6 mt-3 text-sm text-gray-600">
            <span>Turnout: <strong>{turnout_percent}%</strong></span>
            <span>Valid votes: <strong>{total_valid_votes.toLocaleString()}</strong></span>
            <span>Total seats: <strong>{total_seats}</strong></span>
          </div>
        </div>

        {/* Data gap warning */}
        {notes && (
          <div className="mb-6 bg-amber-50 border border-amber-200 rounded px-4 py-3 text-sm text-amber-800">
            <strong>Data note:</strong> {notes}
          </div>
        )}

        {/* Hemicycle */}
        <section className="bg-white rounded-lg border border-gray-200 px-6 py-5 mb-6">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-500 mb-4">
            Seat Distribution — {total_seats} seats
          </h3>
          <SeatHemicycle parties={parties} totalSeats={total_seats} />
          <p className="text-xs text-gray-400 mt-2 text-center">
            Seats arranged left to right by political affiliation. Hover over dots to see party.
          </p>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Vote share bar chart */}
          <section className="bg-white rounded-lg border border-gray-200 px-6 py-5">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-500 mb-4">
              Vote Share
            </h3>
            <VoteBarChart parties={parties} />
          </section>

          {/* Results table */}
          <section className="bg-white rounded-lg border border-gray-200 px-6 py-5">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-500 mb-4">
              Results by Party
            </h3>
            <PartyTable parties={parties} prevParties={selectedIndex > 0 ? ELECTIONS[selectedIndex - 1].parties : null} />
          </section>
        </div>

        {/* District map */}
        <section className="bg-white rounded-lg border border-gray-200 px-6 py-5 mb-6">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-500 mb-4">
            Results by Electoral District (Wahlkreis)
          </h3>
          <WahlkreisMap electionLabel={label} />
        </section>

        {/* District results table */}
        <section className="bg-white rounded-lg border border-gray-200 px-6 py-5 mb-6">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-500 mb-3">
            Results by District — Sortable
          </h3>
          <WahlkreisTable electionLabel={label} />
        </section>

        {/* Source attribution */}
        <footer className="mt-8 text-xs text-gray-400 border-t border-gray-200 pt-4">
          {source_secondary && (
            <p>
              Data source:{' '}
              <a href={source_secondary} target="_blank" rel="noreferrer"
                className="underline hover:text-gray-600">Wikipedia</a>
              {source && (
                <>
                  {', '}
                  <a href={source} target="_blank" rel="noreferrer"
                    className="underline hover:text-gray-600">gonschior.de</a>
                </>
              )}
            </p>
          )}
        </footer>
      </main>
    </div>
  )
}
