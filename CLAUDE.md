# Weimar Elections Tool

## Project Overview
An interactive, web-based historical election visualization tool covering elections in Germany during the Weimar Republic (1919–1933). The tool serves as a scholarly reference and is intended for eventual public hosting online.

## Scope
The project has three layers, to be built in this order:

1. **All-Germany Reichstag elections** — results visualized by Wahlkreis (electoral district), covering all Reichstag elections of the Weimar period.
2. **Berlin in Reichstag elections** — a focused view of Berlin's Reichstag voting results at the most granular spatial level the data allow.
3. **Berlin municipal elections (Stadtverordnetenwahlen)** — results of elections for Berlin's city council, again at the most granular spatial level available.

## Tech Stack
- **Framework:** React (with Vite as the build tool)
- **Styling:** Tailwind CSS
- **Maps:** Leaflet or D3.js for geographic visualizations
- **Charts:** Recharts or D3.js for seat allocations and bar/trend charts
- **Data format:** JSON files stored in the project (no backend/database)
- **Hosting (eventual):** Static deployment (GitHub Pages, Netlify, or similar)

## Interface Requirements
- **Language:** English throughout the interface.
- **Tabs or navigation:** Users switch between election dates. Each tab shows results for one election.
- **Color-coded party visualization:** Use the traditional/historical colors associated with each Weimar-era party (SPD = red, DNVP = blue, Zentrum = black, NSDAP = brown, KPD = red with distinct differentiation from SPD, DDP/DVP = yellow/gold, etc.). Document color choices and sources in a reference file.
- **Seat allocation graphic:** A parliament-style hemicycle or similar visual showing seat distribution.
- **Map visualization:** Choropleth or similar map showing leading party or vote share by district, at the most granular level the data support.
- **Trend indicators:** For each party, show the delta (change) in seats and vote percentage compared to the previous election. Use arrows or +/- notation.
- **Visual style:** Clean, minimal, data-forward. Think New York Times election graphics — restrained color palette, clear typography, generous whitespace. The data should be the focus, not decoration.

## Data
- **Sources:** Wikipedia and https://www.gonschior.de/ are the primary data sources. Other reputable scholarly or archival sources may be used if needed, but must be flagged to me for approval.
- **Format:** All election data should be stored as structured JSON files in a `/data` directory, organized by election type and date.
- **Source attribution:** Every data file must include a `source` field citing where the data came from (URL or publication).
- **No fabrication:** If data for a specific district, election, or party are missing or ambiguous, DO NOT fill in gaps with estimates or assumptions. Instead, flag the gap to me and wait for my instructions. Mark any incomplete data clearly in the visualization (e.g., "data unavailable" or a neutral/gray color).

## Historical Rigor Standards
This is an academic project and must meet scholarly standards:
- Do not invent, estimate, or round election data.
- Do not merge, rename, or simplify party names without my explicit approval. Weimar-era party coalitions, splinters, and name changes are historically significant.
- If a Wahlkreis boundary changed between elections, document this rather than silently adjusting.
- When in doubt about any historical detail, ask me before proceeding.

## About Me (the developer/user)
- I am a history graduate student, not a programmer. I have no coding experience.
- **Explain every step** of what you're doing and why, in plain language.
- Give me simple, clear directions when I need to do something (install a package, run a command, etc.).
- Do not assume I know coding terminology — if you must use a technical term, briefly define it.
- Ask me for clarification whenever you're unsure about scope, historical details, or design choices.

## Writing Style (for any text in the tool)
- Direct, evidence-first, short sentences.
- No German terms unless they are widely recognized by educated, well-informed English-speaking readers who are not subject experts. Exceptions: proper nouns like party names (SPD, NSDAP), established terms like Reichstag, Wahlkreis, and Weimar Republic.
- When German terms are used, provide an English translation or explanation on first use.

## Project Structure (suggested)
```
weimar-elections/
├── CLAUDE.md
├── package.json
├── public/
├── src/
│   ├── components/       # Reusable UI pieces (maps, charts, tabs)
│   ├── data/             # Election data JSON files
│   ├── pages/            # Main views (Germany, Berlin Reichstag, Berlin Municipal)
│   ├── styles/           # Any custom styles
│   └── utils/            # Helper functions (color mappings, delta calculations)
├── docs/
│   ├── party-colors.md   # Reference for party color choices with sources
│   ├── data-sources.md   # Master list of all data sources used
│   └── boundary-notes.md # Notes on Wahlkreis boundary changes
└── README.md
```

## Workflow Preferences
- Build incrementally: get one election working end-to-end before expanding.
- Show me what you've built at each milestone so I can review.
- Commit frequently with clear, descriptive messages.
- If something breaks, explain what went wrong in plain language before fixing it.
