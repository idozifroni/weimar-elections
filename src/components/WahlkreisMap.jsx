import { useEffect, useRef, useState } from 'react'
import * as d3 from 'd3'
import wahlkreisResults from '../data/wahlkreis_results.json'
import boundaries from '../data/mossmaps_boundaries.json'
import { PARTY_COLORS } from '../utils/partyColors'

const ELECTION_KEY_MAP = {
  'September 1930': '1930',
  'July 1932':      '1932jul',
  'November 1932':  '1932nov',
  'March 1933':     '1933mar',
}

// Maps the numeric district Id in mossmaps_boundaries.json (1–35)
// to the string keys used in wahlkreis_results.json.
const ID_TO_DISTRICT = {
   1: 'ostpreussen',
   2: 'berlin',
   3: 'potsdami',
   4: 'potsdamii',
   5: 'frankfurto',
   6: 'pommern',
   7: 'breslau',
   8: 'liegnitz',
   9: 'oppeln',
  10: 'magdeburg',
  11: 'merseburg',
  12: 'thueringen',
  13: 'schleswig_holstein',
  14: 'weser_ems',
  15: 'ost_hannover',
  16: 'sued_hannover_braunschweig',
  17: 'westfalen_nord',
  18: 'westfalen_sued',
  19: 'hessennassau',
  20: 'koelnaachen',
  21: 'koblenztrier',
  22: 'duesost',
  23: 'dueswest',
  24: 'oberbayschwa',
  25: 'niedbayobpfal',
  26: 'franken',
  27: 'pfalz',
  28: 'dresdenbautzen',
  29: 'leipzig',
  30: 'chemnitzzwickau',
  31: 'wuerttemberg',
  32: 'baden',
  33: 'hessendarmstadt',
  34: 'hamburg',
  35: 'mecklenburg',
}

function canonicalParty(abbr) {
  if (!abbr) return 'Sonstige'
  const a = abbr.trim()
  if (a === 'NSDAP') return 'NSDAP'
  if (a === 'KPD') return 'KPD'
  if (a === 'SPD' || a === 'USPD') return 'SPD'
  if (a === 'DNVP') return 'DNVP'
  if (a === 'BVP') return 'BVP'
  if (a === 'Z') return 'Zentrum'
  if (a === 'DVP') return 'DVP'
  if (a.startsWith('DDP') || a.startsWith('DStP')) return 'DSP'
  if (a.startsWith('CSVD') || a.startsWith('DR') || a.startsWith('KVP')) return 'CSVD'
  if (a.startsWith('Bauern') || a.startsWith('DLV') || a.startsWith('SLV') || a === 'DBP') return 'Landvolk'
  if (a.startsWith('Mittelstand') || a.startsWith('WP') || a === 'WBWB') return 'WP'
  if (a.startsWith('DL') || a.startsWith('SAPD')) return 'SPD'
  return 'Sonstige'
}

function buildDistrictData(electionKey) {
  const map = {}
  for (const id of Object.keys(wahlkreisResults)) {
    const district = wahlkreisResults[id]
    const election = district.elections?.[electionKey]
    if (election?.parties?.length) {
      const leading = election.parties.reduce((a, b) => (b.votes > a.votes ? b : a))
      map[id] = {
        name: district.name,
        leading: { abbr: leading.abbr, pct: leading.pct, canonical: canonicalParty(leading.abbr) },
        parties: election.parties,
        totalVotes: election.total_valid_votes,
      }
    }
  }
  return map
}

export default function WahlkreisMap({ electionLabel }) {
  const svgRef = useRef(null)
  const containerRef = useRef(null)
  const [tooltip, setTooltip] = useState(null)

  const electionKey = ELECTION_KEY_MAP[electionLabel] || '1930'
  const districtData = buildDistrictData(electionKey)

  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return

    const containerW = containerRef.current.clientWidth || 800

    // ── Separate East Prussia from main Germany ───────────────────────────
    // East Prussia was physically separated from the rest of Germany by
    // the Polish Corridor and is shown as a proportionally-scaled inset.
    const mainFeatures = boundaries.features.filter(f => f.properties.Id !== 1)
    const epFeature    = boundaries.features.find(f  => f.properties.Id === 1)
    const mainGeoJSON  = { type: 'FeatureCollection', features: mainFeatures }

    // ── PASS 1: measure EP/Germany size ratio at arbitrary scale ──────────
    // Fit both to a large square to get their pixel extents, then compute
    // the ratio. The ratio is independent of scale.
    const tempProj = d3.geoMercator().fitSize([2000, 2000], mainGeoJSON)
    const tempPath = d3.geoPath().projection(tempProj)

    const [[mx0, my0], [mx1, my1]] = tempPath.bounds(mainGeoJSON)
    const [[ex0, ey0], [ex1, ey1]] = tempPath.bounds(epFeature)

    const mainPxW  = mx1 - mx0          // Germany's natural pixel width at this scale
    const mainPxH  = my1 - my0          // Germany's natural pixel height
    const epPxW    = ex1 - ex0          // East Prussia pixel width (same scale)
    const epPxH    = ey1 - ey0          // East Prussia pixel height (same scale)
    const epFracW  = epPxW / mainPxW    // EP width as fraction of Germany width  ≈ 0.32
    const epFracH  = epPxH / mainPxH    // EP height as fraction of Germany height ≈ 0.47

    // ── PASS 2: final layout ──────────────────────────────────────────────
    // Allocate: [main Germany] + [gap] + [EP inset] = containerW
    // EP inset width = mainMapW * epFracW + 2*pad
    const GAP     = 14
    const EP_PAD  = 6
    const EP_LABEL_H = 16

    // Solve for mainMapW: mainMapW + GAP + (mainMapW * epFracW + 2*EP_PAD) = containerW
    const mainMapW = Math.floor((containerW - GAP - 2 * EP_PAD) / (1 + epFracW))

    // Germany's natural Mercator aspect ratio (width:height) from pass 1
    const mainAspect = mainPxW / mainPxH
    const mainMapH   = Math.round(mainMapW / mainAspect)

    // East Prussia inset dimensions (same scale as main map)
    const epMapW = Math.round(mainMapW * epFracW)
    const epMapH = Math.round(mainMapH * epFracH)

    // Position inset: top-right, above the Baltic coast area
    const insetX = mainMapW + GAP
    const insetY = 8
    const insetW = epMapW + 2 * EP_PAD
    const insetH = epMapH + 2 * EP_PAD + EP_LABEL_H

    const svgW = containerW
    const svgH = Math.max(mainMapH, insetY + insetH) + 30

    // ── Main Germany projection ───────────────────────────────────────────
    // fitExtent packs Germany exactly into [mainMapW × mainMapH].
    const projection = d3.geoMercator()
      .fitExtent([[0, 0], [mainMapW, mainMapH]], mainGeoJSON)
    const pathGen = d3.geoPath().projection(projection)

    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()
    svg.attr('viewBox', `0 0 ${svgW} ${svgH}`)

    // ── Draw main Germany ─────────────────────────────────────────────────
    mainFeatures.forEach(feature => {
      const districtId = ID_TO_DISTRICT[feature.properties.Id]
      const dd   = districtData[districtId]
      const fill = dd?.leading
        ? (PARTY_COLORS[dd.leading.canonical] || PARTY_COLORS.Sonstige)
        : '#D1D5DB'

      svg.append('path')
        .datum(feature)
        .attr('d', pathGen)
        .attr('fill', fill)
        .attr('fill-opacity', 0.82)
        .attr('stroke', '#fff')
        .attr('stroke-width', 0.7)
        .attr('cursor', 'pointer')
        .on('mousemove', (event) => {
          const [mx, my] = d3.pointer(event, containerRef.current)
          setTooltip({ x: mx, y: my, id: districtId, data: dd })
        })
        .on('mouseleave', () => setTooltip(null))
    })

    // ── East Prussia inset at the same geographic scale ───────────────────
    // We use the SAME projection scale as the main Germany map; only the
    // translate is adjusted to center East Prussia inside the inset box.
    //
    // Step: find where EP would appear with the main projection (probably
    // far off to the right), then shift the translate so it lands in the inset.
    const [[epMainX0, epMainY0], [epMainX1, epMainY1]] = pathGen.bounds(epFeature)
    const epMainCX = (epMainX0 + epMainX1) / 2
    const epMainCY = (epMainY0 + epMainY1) / 2

    const insetCX = insetX + EP_PAD + epMapW / 2
    const insetCY = insetY + EP_PAD + epMapH / 2

    const [mainTx, mainTy] = projection.translate()
    const epProjection = d3.geoMercator()
      .scale(projection.scale())
      .translate([
        mainTx + (insetCX - epMainCX),
        mainTy + (insetCY - epMainCY),
      ])
    const epPathGen = d3.geoPath().projection(epProjection)

    const epData  = districtData['ostpreussen']
    const epColor = epData?.leading
      ? (PARTY_COLORS[epData.leading.canonical] || PARTY_COLORS.Sonstige)
      : '#D1D5DB'

    // Inset border box
    svg.append('rect')
      .attr('x', insetX).attr('y', insetY)
      .attr('width', insetW).attr('height', insetH)
      .attr('rx', 3)
      .attr('fill', '#F9FAFB').attr('stroke', '#D1D5DB').attr('stroke-width', 1)

    svg.append('path')
      .datum(epFeature)
      .attr('d', epPathGen)
      .attr('fill', epColor)
      .attr('fill-opacity', 0.82)
      .attr('stroke', '#fff')
      .attr('stroke-width', 0.7)
      .attr('cursor', 'pointer')
      .on('mousemove', (event) => {
        const [mx, my] = d3.pointer(event, containerRef.current)
        setTooltip({ x: mx, y: my, id: 'ostpreussen', data: epData })
      })
      .on('mouseleave', () => setTooltip(null))

    svg.append('text')
      .attr('x', insetX + insetW / 2)
      .attr('y', insetY + insetH - 3)
      .attr('text-anchor', 'middle')
      .attr('font-size', 9)
      .attr('fill', '#6B7280')
      .text('East Prussia (isolated)')

  }, [electionLabel])

  return (
    <div ref={containerRef} className="relative w-full select-none">
      <svg ref={svgRef} className="w-full" style={{ display: 'block' }} />

      {/* Tooltip */}
      {tooltip?.data && (
        <div
          className="absolute z-10 bg-white border border-gray-200 rounded shadow-lg text-xs p-3 pointer-events-none"
          style={{
            left: Math.min(tooltip.x + 12, (containerRef.current?.clientWidth || 700) - 220),
            top: Math.max(tooltip.y - 10, 0),
            maxWidth: 210,
          }}
        >
          <div className="font-semibold text-gray-800 mb-1">{tooltip.data.name}</div>
          {tooltip.data.leading && (
            <div className="mb-2 flex items-center gap-1.5">
              <span
                className="inline-block w-2.5 h-2.5 rounded-sm flex-shrink-0"
                style={{ backgroundColor: PARTY_COLORS[tooltip.data.leading.canonical] || PARTY_COLORS.Sonstige }}
              />
              <span className="font-medium">{tooltip.data.leading.abbr}</span>
              <span className="text-gray-500">leading — {tooltip.data.leading.pct}%</span>
            </div>
          )}
          <div className="border-t border-gray-100 pt-1.5 space-y-0.5">
            {tooltip.data.parties
              .slice().sort((a, b) => b.votes - a.votes).slice(0, 6)
              .map(p => (
                <div key={p.abbr} className="flex justify-between gap-2">
                  <span className="text-gray-600 truncate">{p.abbr}</span>
                  <span className="text-gray-800 font-medium flex-shrink-0">{p.pct}%</span>
                </div>
              ))}
          </div>
          {tooltip.data.totalVotes && (
            <div className="mt-1.5 text-gray-400 border-t border-gray-100 pt-1">
              {tooltip.data.totalVotes.toLocaleString()} valid votes
            </div>
          )}
        </div>
      )}

      {/* Legend */}
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-600">
        {[
          ['NSDAP',   'Nazi Party (NSDAP)'],
          ['SPD',     'Social Democrats (SPD)'],
          ['KPD',     'Communists (KPD)'],
          ['DNVP',    'Nationalists (DNVP)'],
          ['Zentrum', 'Centre Party (Z)'],
          ['BVP',     'Bavarian People\'s Party (BVP)'],
        ].map(([key, label]) => (
          <div key={key} className="flex items-center gap-1">
            <span className="inline-block w-3 h-3 rounded-sm" style={{ backgroundColor: PARTY_COLORS[key], opacity: 0.82 }} />
            <span>{label}</span>
          </div>
        ))}
        <div className="flex items-center gap-1">
          <span className="inline-block w-3 h-3 rounded-sm bg-gray-300" />
          <span>Other / no data</span>
        </div>
      </div>
      <p className="text-xs text-gray-400 mt-1.5">
        Colored by leading party. District boundaries from German Historical Institute data. Hover for full results.
      </p>
    </div>
  )
}
