# Calendar Studio

A complete offline, single-file editor for physical annual photo calendars. Open `index.html` directly in a current desktop browser (`file://` works); no server, CDN, installation, internet connection or account is required. Only `index.html` is needed at runtime.

## Use

- Set a year (1900–2100), title, A4/A3 paper, portrait/landscape layout, colour theme and locally available typeface.
- Choose any of the 12 months using the dropdown, arrows or thumbnail strip. Upload one local JPEG/PNG/WebP photograph per month; adjust horizontal/vertical position and zoom. Changing year reuses the 12 photographs.
- Write multiline notes directly in every valid day cell. Notes belong to their full date and survive switching months or years. Blank cells cannot be edited. Weekends have a subtle background; Sunday numbers are red.
- Add appointments with a day’s `+` or **Manage appointments**. Edit by clicking an appointment. Birthdays can repeat annually; February 29 repeats only in leap years, never on February 28. Annual events do not occur before their original date.
- Use **Export project / Back up project** for a portable JSON containing all settings, 12 photos, notes and appointments. Import validates the whole file before offering replacement; back up the current project in that confirmation dialog.
- On narrow screens, **Calendar settings** opens a native modal sheet. Dialogs support native keyboard focus management and Escape, with focus returned to their trigger or the month control.

## Print / PDF

**Print / Save PDF** opens a settings dialog. Choose the whole year (12 pages) or current month (one page), then **Open print / Save as PDF**. This uses the browser’s real `window.print()` dialog — it is not a direct PDF download.

In browser print settings:

1. Destination: **Save as PDF**, or your physical printer.
2. Match the selected A4/A3 size and portrait/landscape orientation.
3. Scale: **100%**. Honour the document’s/default 8 mm margins.
4. Enable **Background graphics**, disable **Headers and footers**.
5. Review all pages before saving/printing.

The app writes an exact millimetre `@page` size dynamically, uses 8 mm margins plus a 1 mm vertical safety gutter, and breaks after each month except the last. Portrait puts the photograph above the calendar; landscape places it beside the calendar. A fixed six-week grid maintains consistent physical pages. Long notes and crowded appointments are clipped within their cell rather than generating overflow pages. Different print engines or user overrides can change pagination; the final browser print preview is authoritative. Mobile browser PDF controls vary by platform.

## Storage and safety

Metadata, settings, notes and appointments autosave to localStorage after a short debounce. Photos/crops are stored separately in IndexedDB, not localStorage. A visible save indicator reports pending, saved or failed storage. If a quota/privacy/storage error occurs, the app keeps current work in memory, warns explicitly and requests a project export before closing. Pending changes trigger the browser’s standard unload warning where supported. Browser storage is not a backup: private mode, moving the HTML file, clearing browsing data or changing browsers can lose access to saved projects.

Uploads are limited to 20 MB and 80 megapixels; decoded photographs are resized to a maximum 2,800 px long edge and stored as JPEG at 90% quality. Uploaded original files are not modified, but the project contains the resized JPEG, not original full-resolution source. Project imports are capped at 80 MB; individual encoded photos at 8 MB; notes at 2,000 characters; appointments at 5,000 and their titles at 500 characters. Imports require schema version 1, known settings, valid exact dates, unique appointment IDs, sensible crop bounds and raster base64 photo URLs. Unknown fields are discarded. User-provided content is rendered using `textContent`, textarea `value` and DOM creation, never interpolated into `innerHTML`. No user content runs as code.

## Appointment JSON and ICS

Appointments-only JSON has this format (also produced by its export button):

```json
{"version":1,"kind":"calendar-appointments","appointments":[{"id":"birthday-1","date":"2024-02-29","title":"Birthday","annual":true,"birthday":true}]}
```

Appointment/ICS imports merge and skip exact duplicates (date, title, annual and birthday flags). IDs are made unique when needed. They do not replace notes, photos or settings.

ICS export produces standard `VCALENDAR`/`VEVENT` records with all-day `DTSTART;VALUE=DATE:YYYYMMDD`, exclusive next-day `DTEND`, UID/DTSTAMP, escaped text and UTF-8-aware line folding. Annual events use `RRULE:FREQ=YEARLY`. The birthday flag is carried in an optional `X-CALENDAR-STUDIO-BIRTHDAY` property.

ICS import unfolds continuation lines, handles escaped commas/semicolons/backslashes/newlines, accepts bare `DTSTART:YYYYMMDD` and `VALUE=DATE`, and supports basic yearly recurrence (`FREQ=YEARLY`, optionally `INTERVAL=1`). Timed UTC events are mapped to the browser’s **local calendar date** and their time is discarded. Floating or TZID-labelled timed events retain the source calendar date; TZID conversion is not performed. Warnings explicitly explain this conversion. Unsupported RRULEs become single appointments with a warning; recurrence exceptions, multi-day spans, detailed time-zone definitions, attendees, invitations and live sync are not preserved. Invalid dates/times or missing titles are skipped with warnings. Review warnings before confirming.

## Holiday integration

The five multiselect groups are Jewish, Christian, SG (St. Gallen), ZH (Zürich) and TG (Thurgau). Verified offline calculation is integrated. Jewish dates use the diaspora convention, include festival spans and begin at the preceding sunset. Christian dates are Western religious observances, not public holidays. Canton-wide public holidays follow official current rules; local/employer closures and historical law changes are excluded. Zürich excludes 2 January; Thurgau includes it. Details and sources: `HOLIDAY-SOURCES.md`.

Integrated rules are checked against the independently tested helper for every year 1900–2100 and all five groups. No runtime network dependency.

## Verification

Run the zero-dependency Node suite:

```sh
cd /opt/data/apps/print-calendar
npm test
```

Tests extract `<script id="calendar-core">` into a Node VM and exercise every supported month from 1900–2100, leap dates/century rules, weekday alignment, exact notes, annual appointment boundaries, schema/crop/photo validation, ICS escape/folding/date/recurrence round trips, impossible timed-date rejection and all four millimetre print formats. Static checks parse every script and prohibit runtime remote dependencies and unsafe HTML injection.

Real browser checks were performed on `file://` at desktop and touch-enabled mobile sizes: local photo upload, crop persistence, multiline literal-markup notes, appointment create/edit/delete, annual leap behaviour, project file import with confirmation, real Blob JSON export content, localStorage/IndexedDB reload, responsive sheet open/close, 12 print DOM pages and landscape millimetre CSS. Desktop/mobile screenshots were inspected. Parent verified integrated holidays, mobile tap-to-edit and real browser-generated PDFs: each of A4/A3 portrait/landscape has exactly 12 nonblank pages with correct physical dimensions. Portrait and landscape page images were inspected; a landscape footer overlap was corrected and rechecked. Long cell notes may still clip as documented.

Files: `index.html` (runtime), `package.json`, `tests/core.test.cjs`, `tests/boundaries.test.cjs`, and this README. No third-party runtime or test dependencies.
