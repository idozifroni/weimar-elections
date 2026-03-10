# Map Visualization Plan

## Research Summary

### Data source (confirmed)
wahlen-in-deutschland.de has per-Wahlkreis election results for all 35 districts
across all 4 elections (1930, Jul 1932, Nov 1932, Mar 1933).
Each district page includes: absolute votes, vote %, and seats per party.
URL pattern: https://www.wahlen-in-deutschland.de/wrtw[slug].htm

All 35 slugs confirmed:
wrtwostpreussen, wrtwberlin, wrtwpotsdamii, wrtwpotsdami, wrtwfrankfurto,
wrtwpommern, wrtwbreslau, wrtwliegnitz, wrtwoppeln, wrtwmagdeburg,
wrtwmerseburg, wrtwthueringen, wrtwschlehol, wrtwweserems, wrtwosthannover,
wrtwsuebra, wrtwwestfalnord, wrtwwestfalsued, wrtwhessennassau,
wrtwkoelnaachen, wrtwkoblenztrier, wrtwduesost, wrtwdueswest,
wrtwoberbayschwa, wrtwniedbayobpfal, wrtwfranken, wrtwpfalz,
wrtwdresdenbautzen, wrtwleipzig, wrtwchemnitzzwickau, wrtwwuerttemberg,
wrtwbaden, wrtwhessendarmstadt, wrtwhamburg, wrtwmecklenburg

### Boundary GeoJSON (the hard part)
No ready-made GeoJSON exists for the 35 Weimar Wahlkreise anywhere on the open web.
Findings:
- O'Loughlin (Univ. Colorado) has ~1000 Kreise as ArcView shapefiles — needs GIS tools to dissolve into 35 Wahlkreise
- Wikimedia Commons has SVG maps showing the 35 districts — blocked from direct fetch
- No GitHub repo has a pre-built GeoJSON for these boundaries
- ICPSR Study 42 has tabular data only, no geometry

## Proposed Approach

### Phase 1: Data collection (I do this now)
Fetch all 35 district pages × 4 elections from wahlen-in-deutschland.de.
Output: src/data/wahlkreis_results.json — a single JSON file keyed by election slug,
then by district ID, containing parties with votes/pct/seats.

### Phase 2: Boundary GeoJSON (two options)

**Option A — Simplified hand-encoded polygons (fast, approximate)**
I encode the 35 Wahlkreis boundaries as approximate GeoJSON polygons
based on well-documented historical geography. These will be topologically
correct (right adjacencies, correct relative positions/sizes) but not
survey-accurate. Labeled clearly in the UI as "simplified boundaries".
Advantage: works immediately, no tools needed.
Disadvantage: boundaries are approximate.

**Option B — Academic shapefile conversion (accurate, requires tools)**
1. Download zip from ibs.colorado.edu/johno/maps/weimar.html (~1000 Kreise shapefile)
2. Run a Python script (GeoPandas) to dissolve Kreise into the 35 Wahlkreise
   using the Wahlkreis ID field present in the ICPSR 42 data
3. Export as GeoJSON → use directly with Leaflet/D3
Advantage: historically accurate boundaries.
Disadvantage: requires Python + GeoPandas installed on the user's machine.

### Phase 3: Map component
- D3-based SVG choropleth (works with GeoJSON from either option above)
- Default view: each Wahlkreis colored by dominant party (using PARTY_COLORS)
- Hover: tooltip with full party breakdown (votes, %, seats) for that district
- Updates when election tab changes
- Placed in App.jsx in a full-width section below the hemicycle

## Recommendation
Start with Option A (simplified polygons) to get a working, interactive map now.
Upgrade to Option B boundaries later once GIS pipeline is set up.
The map component code is identical for both — only the GeoJSON file changes.
