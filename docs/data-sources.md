# Data Sources

This file tracks every source used in the project. Every data file must have a corresponding entry here.

## Reichstag Elections — All-Germany

### September 1930 Election (`src/data/reichstag_1930.json`)

| Data | Source | URL | Status |
|------|--------|-----|--------|
| National results (votes, %, seats) for 8 major parties | Wikipedia | https://en.wikipedia.org/wiki/1930_German_federal_election | ✅ Confirmed |
| Minor party results (72 seats combined) | Wikipedia | https://en.wikipedia.org/wiki/1930_German_federal_election | ⚠ Pending breakdown |
| District-level (Wahlkreis) results | gonschior.de | https://www.gonschior.de/weimar/Deutschland/index.html | 🔲 Not yet collected |

## Pending / To Do

- [ ] Verify minor party seat breakdown for 1930 (WP, CSVD, Landvolk, others)
- [ ] Collect Wahlkreis-level results for 1930 from gonschior.de
- [ ] Add all other Reichstag elections (1919, 1920, 1924 May, 1924 Dec, 1928, 1932 Jul, 1932 Nov, 1933 Mar)
- [ ] Berlin Reichstag district-level data
- [ ] Berlin municipal election data

## Map Boundary Data

### Wahlkreis Geographic Boundaries (`src/data/mossmaps_boundaries.json`)

| Data | Source | URL | Status |
|------|--------|-----|--------|
| Geographic polygon boundaries for all 35 Weimar Wahlkreise | mossmaps/weimar_elections (GitHub, commissioned by the German Historical Institute) | https://github.com/mossmaps/weimar_elections | ✅ In use |

**Notes on this source:**
- Original filename: `Weimar Election Data.geojson`
- Contains MultiPolygon features for all 35 districts with real WGS84 geographic coordinates
- Also includes election percentage data for elections 1920–1933 (not currently used — our own `wahlkreis_results.json` is used for results data instead)
- Coordinate reference system: CRS84 (= WGS84, longitude/latitude)
- This source requires approval per project policy (it is not Wikipedia or gonschior.de). **Flagged for owner review.**

## Notes on Sources

- **Wikipedia** is used for national-level totals and is cross-referenced against other sources where possible.
- **gonschior.de** (Eckhard Gonschior) is the primary source for Wahlkreis-level data. It is a well-regarded reference in German electoral history.
- Any new sources beyond Wikipedia and gonschior.de must be approved by the project owner before use.
