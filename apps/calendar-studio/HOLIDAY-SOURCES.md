# Calendar holiday helper: rules, verification and integration

## Integration

`holidays.js` is a standalone, dependency-free JavaScript helper: no npm packages, runtime network, secrets or deployment. Load as a normal script to expose `globalThis.CalendarHolidays`, or use CommonJS:

```js
const H = require('./holidays.js');
H.easter(2026);                         // '2026-04-05'
H.getHolidays(2026, 'Zurich');           // sorted array of holiday-day records
H.getHolidays(2027, 'Jewish');
H.getSelectionInfo('Jewish').note;       // display this in print legend
H.supportsHebrewCalendar();             // false => disable Jewish selection with explanation
H.selections;                          // Jewish, Christian, StGallen, Zurich, Thurgau
```

Supported input: integer Gregorian years **1900–2100 inclusive**; exact selection identifiers above. Invalid years/selections throw `RangeError`. The helper does not coerce strings. Every returned record has `date` (`YYYY-MM-DD`), `id`, `label`, `selection`, `scope`, and `publicHoliday`. Dates are sorted; each festival day has its own record. Output arrays/records are fresh, so callers may annotate them. Aggregate selections by date while retaining all labels, rather than overwriting collisions.

**Important interpretation:** `publicHoliday: false` means this is a religious-observance selection, **not a statement that no jurisdiction recognizes this date**. Canton selections contain only canton-wide public holidays/rest days under the sourced current rules. Ordinary Sundays are not separately enumerated, including Easter Sunday and Pentecost Sunday; the statutes also protect Sundays.[2][3]

The numerical year range is a calculation range, **not a historical-law guarantee**. Swiss rules are projected unchanged onto the chosen year; historical legal changes and future amendments are not modeled. The TG law cited is effective 1 January 2026; the SG consolidated law is effective 22 January 2008.[2][3]

## Swiss canton-wide rules

Official Zürich guidance explicitly lists nine statutory, Sunday-equivalent holidays and separately identifies Berchtoldstag among local/non-statutory holidays requiring an agreement for paid time off.[1] Thus **do not put 2 January in Zurich's canton-wide selection**; this corrects the tentative requested ZH list.[1]

Thurgau's current Ruhetagsgesetz §1 explicitly includes **2 January AND 1 May**, as well as the other listed dates.[2] St.Gallen's RLG Art.2 explicitly includes **All Saints' Day**, but not 2 January or 1 May.[3]

| Holiday | Rule | Zurich | Thurgau | StGallen |
|---|---|---|---|---|
| New Year's Day | 1 January | yes | yes | yes |
| Berchtoldstag | 2 January | **no** | yes | no |
| Good Friday | Easter −2 days | yes | yes | yes |
| Easter Monday | Easter +1 day | yes | yes | yes |
| Labour Day | 1 May | yes | yes | no |
| Ascension | Easter +39 days | yes | yes | yes |
| Whit Monday | Easter +50 days | yes | yes | yes |
| Swiss National Day | 1 August | yes | yes | yes |
| All Saints' Day | 1 November | no | no | yes |
| Christmas Day | 25 December | yes | yes | yes |
| St Stephen's / Boxing Day | 26 December | yes | yes | yes |

The table's canton membership is sourced from the three official canton sources.[1][2][3] No municipality-specific dates, Sechseläuten, Fasnachtsmontag, Knabenschiessen, employer holidays, replacement Mondays or school vacations are synthesized. Zurich's guidance explicitly names the first three as local/non-statutory; return selection notes to explain excluded local/contractual observances, rather than pretending they are canton-wide.[1] SG municipal exceptions to events/shop opening do not alter Art.2's canton-wide list.[3]

### Independently sourced Easter-related test dates

Zürich publishes these exact 2026 and 2027 dates; the Church of England independently publishes Easter, Ascension and Pentecost for both years.[1][8]

| Observance | 2026 | 2027 |
|---|---|---|
| Easter Sunday | 5 April | 28 March |
| Good Friday | 3 April | 26 March |
| Easter Monday | 6 April | 29 March |
| Ascension | 14 May | 6 May |
| Pentecost Sunday | 24 May | 16 May |
| Whit Monday | 25 May | 17 May |

## Western Christian selection

This is **selected common Western Christian religious observances**, not a statutory/public-holiday list, not Orthodox Easter, and not a complete denominational liturgical calendar. The Church of England's official calendar lists Epiphany on 6 January, All Saints on 1 November, Christmas on 25 December and Stephen on 26 December; it lists the corresponding movable observances and yearly dates.[8]

Implemented traditional rules: Epiphany (6 January); Ash Wednesday (Easter −46); Palm Sunday (−7); Maundy Thursday (−3); Good Friday (−2); Easter Sunday (0); Easter Monday (+1); Ascension Thursday (+39); Pentecost (+49); Whit Monday (+50); All Saints (1 November); Christmas (25 December); St Stephen (26 December). These are the helper's selected calendar rules; church/jurisdiction-specific transfers are intentionally not applied. The official yearly table confirms 2026 Ash Wednesday 18 February and 2027 Ash Wednesday 10 February, plus Easter/Ascension/Pentecost dates above.[8]

### Easter algorithm

`easter(year)` implements the **J.-M. Oudin (1940) Gregorian algorithm**, using integer division at each specified step. A permitted republication of the *Explanatory Supplement to the Astronomical Almanac*, by L. E. Doggett, contains the exact algorithm, including the epact exception correction; it specifies applicability to Gregorian years.[10] It computes ecclesiastical Easter, not an astronomical full-moon estimate.[10]

Additional search-only discovery references were USNO's “The Date of Easter” and “Selected Christian Observances”; these are linked for reference, not cited as successfully extracted pages.[6][7] USNO's live pages were discoverable through search, but direct extraction was blocked and direct curl DNS resolution failed. The independently retrieved full NMSU-hosted permitted republication supplied the same complete algorithm; **the blocked USNO pages are not used as extracted evidence**. Exact 2026/2027 outputs additionally match the official Church of England calendar.[8][10]

## Jewish selection: fixed diaspora convention

All dates are **daytime Gregorian dates**. Each Jewish day begins at the **preceding sunset**; each festival's final daytime date ends at nightfall. Chabad's yearly diaspora calendars explicitly state sunset starts, nightfall ends and the outside-Israel convention.[4][5] The print legend must display `getSelectionInfo('Jewish').note`. No sunset/nightfall clock times are calculated.

The helper scans Gregorian days at UTC noon with `Intl.DateTimeFormat('en-u-ca-hebrew', {calendar:'hebrew', numberingSystem:'latn', timeZone:'UTC', year:'numeric', month:'long', day:'numeric'})` and reads `formatToParts`. This avoids localized string parsing, local-time DST offsets and guessed Gregorian dates. It scans eight preceding days too, expands festivals from their start, and clips returned day records to the requested Gregorian year, preserving Hanukkah's January continuation. Hanukkah's eight-day rule starts on 25 Kislev and must not be hardcoded to end on a fixed Tevet day.[11]

Runtime capability validation checks `resolvedOptions().calendar` and known Hebrew day/month/year sentinels, including separate `Adar I` and `Adar II`. Missing Intl, silent Gregorian fallback, non-English month parts or incompatible Hebrew data throw an explicit full-ICU error, not a plausible empty calendar. The English ICU month token is `Tishri` (religious spelling Tishrei). Full ICU is available in the tested Node environment.

The implemented spans below follow Chabad's diaspora festival descriptions and yearly calendars; full festival spans include intermediate days and **are not work-prohibition classifications**.[4][5][11]

| Festival ID | Hebrew start | Daytime span |
|---|---|---|
| rosh-hashanah | 1 Tishri | 2 days |
| yom-kippur | 10 Tishri | 1 day |
| sukkot | 15 Tishri | 7 days (through 21 Tishri) |
| shemini-atzeret | 22 Tishri | 1 day |
| simchat-torah | 23 Tishri | 1 day |
| hanukkah | 25 Kislev | 8 days |
| pesach | 15 Nisan | 8 days (through 22 Nisan) |
| shavuot | 6 Sivan | 2 days |
| purim | 14 Adar in common years, **14 Adar II** in leap years | 1 day |

Purim is **not** generated for Adar I in leap years; Chabad explicitly explains the Adar II rule.[9] This is ordinary Purim, not Jerusalem's Shushan Purim. Israel's shorter Pesach/Shavuot and combined Shemini Atzeret/Simchat Torah are deliberately not selectable; the chosen convention is always diaspora.[4][5][11]

Additional Jewish record fields:

- `dayIndex`, `days`: 1-based day number and full festival length.
- `festivalStart`, `festivalEnd`: unclipped first/last daytime dates, even across years.
- `beginsSunsetOn`: civil date of the **festival's first sunset** (same for all records in that festival).
- `dayBeginsSunsetOn`: civil date of the sunset preceding **this record's daytime date**.
- `convention: 'diaspora'`, `note`: interpretation for the print legend.

### Exact independently sourced Jewish fixtures

Chabad's 2026 and 2027 yearly pages are the independent primary religious calendar references; the table converts their sunset-start date to the **following daytime date**, retaining their stated nightfall-end daytime date.[4][5] The tests transcribe these references; they are not calculated from the helper under test.

| Festival | 2026 daytime dates | 2027 daytime dates |
|---|---|---|
| Purim | 3 March | 23 March |
| Pesach | 2–9 April | 22–29 April |
| Shavuot | 22–23 May | 11–12 June |
| Rosh Hashanah | 12–13 September | 2–3 October |
| Yom Kippur | 21 September | 11 October |
| Sukkot | 26 September–2 October | 16–22 October |
| Shemini Atzeret | 3 October | 23 October |
| Simchat Torah | 4 October | 24 October |
| Hanukkah | 5–12 December | 25 December–1 January 2028 |

All table dates derive from the yearly Chabad calendars.[4][5] In 2027's result, Hanukkah ends at 31 December because output is year-clipped; 2028's result includes day 8 on 1 January, with the original 25 December 2027 festival start retained.

## Tests and execution

```sh
cd /opt/data/apps/calendar-holiday-research
node --test holidays.test.js
TZ=America/Los_Angeles node --test holidays.test.js
TZ=Pacific/Kiritimati node --test holidays.test.js
```

Executed successfully on Node v26.12.1: **9 tests passed, 0 failed**, in each of the three runs. The suite covers all nine Jewish festivals in 2026/2027; exact Swiss 2026 lists; Swiss movable 2027 dates; leap Adar II; Hanukkah cross-year continuation; unsupported Intl and silent fallback; browser-style global export; strict invalid input; and every supported year/selection for valid sorted, duplicate-free, year-clipped results. Oudin Easter is cross-checked against an independent Meeus/Jones/Butcher implementation for every supported year. Browser global export is exercised via Node VM, not a claim of cross-browser UI testing. No npm installation is needed.

The tests were written and observed failing before each implementation slice (Easter, canton calendars, Christian observances, Jewish conversion), then observed passing. This is a calculation/helper deliverable only; no application integration or deployment was performed.

## Sources

[1] https://www.zh.ch/de/wirtschaft-arbeit/arbeitsbedingungen/arbeitsssicherheit-gesundheitsschutz/arbeits-ruhezeiten/feiertage.html
[2] https://www.rechtsbuch.tg.ch/app/de/texts_of_law/822.9
[3] https://www.gesetzessammlung.sg.ch/app/de/texts_of_law/552.1
[4] https://chabad.org/holidays/default_cdo/year/2026/jewish/holidays-2026.htm
[5] https://chabad.org/holidays/default_cdo/year/2027/jewish/holidays-2027.htm
[6] https://aa.usno.navy.mil/faq/easter
[7] https://aa.usno.navy.mil/data/christian_observances
[8] https://www.churchofengland.org/liturgy/common-worship/calendar-and-date-easter-and-other-variable-dates
[9] https://www.chabad.org/library/article_cdo/aid/4287665/jewish/Why-Is-There-a-Purim-Katan-Small-Purim.htm
[10] https://atmos.nmsu.edu/~lhuber/leaphist.html
[11] https://www.chabad.org/library/article_cdo/aid/2313774/jewish/The-Jewish-Festivals.htm
