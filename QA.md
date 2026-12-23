# Verification report

## Canonical artifact

- Source: `/opt/data/apps/ewaste/` (new directory; no existing directory overwritten).
- Static artifact: `/opt/data/apps/ewaste/dist/`.
- Catalog: 4 entries (3 owner-supplied external projects including 1 MCP API; 1 working built-in demo).
- Build: 16 allowlisted static files, including `.nojekyll`.
- `npm test`: **10 passed, 0 failed**; uses Node built-in test runner, no dependencies.
- `npm run build`: passed.
- `node --check` on UI, build, preview server and demo JS: passed.
- Tests were exercised from a removed/rebuilt `dist/` directory, not only a pre-existing build.

## Real browser QA

Browser Use tooling reached the local HTTP preview at `http://127.0.0.1:4175/ewaste/`.

- Final rebuilt gallery displayed `4 of 4 projects`, correct external/API/demo labels, zero broken cover images.
- Desktop 1440×1100: three columns, no horizontal overflow. Screenshot visually inspected.
- Mobile 390×844 with touch emulation: one column, no horizontal overflow. Screenshot visually inspected. Filters are intentionally expanded and can take most of the first mobile viewport.
- Search `mcp`: 1 result; unknown query: 0 results and empty state; clear restored full collection.
- Type filter API: source-first link targets `https://github.com/hwainoree/self-evolve-mcp`; details explicitly warn endpoint is not a browser app.
- Detail opened as a native modal with close button focused; Shift+Tab wrapped to last link; Tab wrapped back to close button.
- Escape closed the dialog; focus restored to `Details for Pomodoro` after the close event.
- Unknown model, cost, original prompt and promptflow displayed `Not recorded`.
- Demo loaded through relative `/ewaste/apps/color-playground/`, back link resolved to `/ewaste/`.
- Demo input RGB 255/117/73 updated output and swatch to `#ff7549`; reset returned `#d5ed57`.
- Clipboard permission was unavailable in the QA browser; the implemented select-and-copy fallback was visibly confirmed. Successful clipboard write remains unverified.
- Native local HTTP tests: gallery, catalog and demo returned 200; repository-file route returned 404.

## Design audit

Explore composition, editorial bold/italic headline, purposeful searchable grid, original reusable salvage/electronics artwork. No gradients, glass UI, decorative stats, icon-topped feature tiles or generic centered marketing layout. Arial is a deliberate dependency-free body choice paired with Georgia and Courier accents. Familiar developer-gallery chips/card patterns remain; no compositional repair was needed after desktop/mobile screenshot review.

## Limits / parent handoff

- GitHub repository already exists: `https://github.com/hwainoree/ewaste`.
- No push, GitHub repository mutation, Pages enablement or public deployment was performed. No Kubernetes files/commands/resources.
- Parent handles GitHub publication, Pages activation, public URL QA and Obsidian documentation.
- Workflow has been written and its build/test commands exercised locally, not executed by GitHub Actions yet.
- External projects are owner-supplied references; their live web/protocol health was not tested.
- Full recorded promptflow search/schema is tested with explicit test fixtures; no promptflow is fabricated for seed entries.
- Gallery links start empty and are configurable; no other galleries were invented or remotely fetched.
- Browser console/network error event capture was not comprehensive. Functional render checks and broken-image checks passed.
- Temporary preview processes were stopped after QA; run `npm run serve` to preview again.
