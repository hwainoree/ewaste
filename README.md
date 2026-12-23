# eWaste

An original, dependency-free salvage-yard gallery for vibe-coded apps. Warm ivory, near-black, lime and orange; original SVG artwork, responsive cards and an accessible metadata inspector.

Public repository: https://github.com/hwainoree/ewaste
Intended GitHub Pages URL: https://hwainoree.github.io/ewaste/ (publication is a separate step).

## Run / verify

Node 22 or newer. No install required and no runtime dependencies.

```sh
npm test
npm run build
npm run serve
# Open http://127.0.0.1:4173/ewaste/
```

`serve` serves the built `dist/` directory; rebuild after editing. Serve over HTTP, not `file://`, because the catalog is loaded with same-origin fetch.

## What is here

- Three owner-supplied projects: Pomodoro, Limmatplatz Fondue Fight, Self Evolve MCP.
- One actual bundled app: `apps/color-playground/` (clearly labeled built-in demo).
- Full-text search across title, description, repository, tags, model, cost, original prompt and every promptflow step. Filters combine with AND; search words must all match. Sort by curated order or name.
- Native modal detail dialog with Escape, focus trapping, focus restoration and full untruncated promptflow.
- The MCP item is an API, not a web app: the primary action opens its source, and detail explains client requirements.
- No telemetry, remote fonts, CDNs, build dependencies or arbitrary remote JSON fetching.

The supplied project endpoints/repositories are catalog references, not proof of runtime health. Covers are original artwork, **not screenshots**. Costs, generation models and promptflows were not supplied and show **Not recorded**. Categories and tags are editorial browse labels, not measured properties. A zero recorded cost must be explicitly entered; absent cost does not mean free.

## Add an app

Edit `projects.json`. Required project fields are `id` (unique lowercase hyphenated slug), `title`, `description`, `type` (`bundled`, `external`, `api`), and `url`.

```json
{
  "id": "your-app",
  "title": "Your App",
  "description": "What it actually does.",
  "type": "bundled",
  "url": "apps/your-app/",
  "category": "Tools",
  "tags": ["small", "useful"],
  "cover": "assets/covers/your-app.svg",
  "repository": "https://github.com/you/your-app",
  "model": null,
  "cost": null,
  "prompt": null,
  "promptflow": [],
  "provenance": "Where the app and metadata came from."
}
```

For a bundled app add `apps/your-app/index.html` and its static assets. Use relative links; `../../` returns to the gallery. External/API entries need an absolute `https://` URL. Credentials, `javascript:`, `data:`, protocol-relative, root-relative and traversal paths are rejected. Bundled URLs may also target `apps/your-app/page.html`.

### Optional metadata

- `category`, `tags`, `model`, `prompt`, `provenance`: strings (tags is an array); omit unavailable optional values or use null where supported.
- `cost`: `{ "amount": 1.23, "currency": "USD" }`, non-negative finite amount, three uppercase currency letters. Record the actual build cost and describe scope in provenance; do not invent estimates. `0` is a recorded zero, not a default.
- `promptflow`: ordered `{ "label": "Iteration 1", "text": "Exact full prompt text" }` records. Full content appears in details and is searchable. Don't include credentials or private data. Do not reconstruct missing prompts.
- `cover`: optional local `assets/covers/<slug>.svg`; no remote artwork needed. Follow existing covers for a reusable 600×360 canvas, circuit traces and a single abstract device. Covers should not pretend to be screenshots.
- `repository`: optional HTTPS source URL.

`assets/catalog.js` is the executable schema validator. `npm test` validates the actual catalog, URLs and bundled assets. A bad catalog fails both the build and the runtime with a visible error. Unknown properties are ignored for forward-compatible editorial metadata.

## Fork / link your eWaste

Fork this repository, replace the projects and enable **Settings → Pages → Source: GitHub Actions**. Keep the root directory as the gallery and the workflow intact. Repository-name subpaths work without configuration because URLs are relative.

Add other galleries to the top-level `galleries` array:

```json
{
  "name": "A real gallery name",
  "url": "https://someone.github.io/their-gallery/",
  "description": "Optional short description"
}
```

Only add galleries you know exist. The seed list is empty on purpose. This is an explicit curated link list, not federation: no remote catalogs are fetched, no arbitrary URLs are used as JSON sources, and no backlinks are claimed automatically. To request a link, open an issue or pull request in the receiving gallery with your gallery URL and name. A browser-readable guide lives in `docs/contributing.html`.

## GitHub Pages deployment

`.github/workflows/pages.yml` runs `npm test`, builds the static artifact, then uploads **only `dist/`** and deploys with the official Pages actions. No Kubernetes, container, backend or server deployment is involved. Enable Pages with GitHub Actions; the parent publication workflow is responsible for pushing and checking the public URL.

The build copies only `index.html`, `projects.json`, `.nojekyll`, original static assets, bundled apps and the browser guide. It excludes source tests, scripts, package files, git/workflow files, node_modules and dotfiles. Symlinks are rejected. Bundled asset extensions are allowlisted: HTML, CSS, JS, SVG, PNG, JPG/JPEG, WEBP, GIF, ICO and WOFF/WOFF2. Extra JSON/data assets are **not** copied automatically: deliberately extend the build and its security tests if needed. Never place secrets, generated credentials, private prompts or third-party tokens anywhere in publishable folders. Static JS is public, and an allowlist is not a content-level secret scanner.

## Structure

```
index.html             gallery surface
projects.json          editable projects + explicit gallery links
assets/                UI, pure catalog helpers, original covers
apps/color-playground/ working bundled demo
docs/contributing.html browser contribution guide
scripts/               allowlist build + local preview server
tests/                 Node built-in tests
.github/workflows/     GitHub Pages workflow
```

## License

MIT. See `LICENSE`. License applies to this gallery and its built-in demo; linked external projects retain their own licenses.
