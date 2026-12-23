# Calendar Studio

Open `index.html` in a current browser. Photos stay local; backups contain resized images, not original files.

## Editing

- Select a month on the left or use the preview arrows. The right inspector controls paper, year (1900–2100), title, photos, typography, colours, holidays, appointments and project files. Fit sizes the printable area to available space, subject to a minimum readable width. 100% uses CSS millimetres; it is not physical monitor calibration. Scroll the preview when needed.
- Settings → Language / Sprache switches the editor and print output between EN and DE. Holiday details stay in settings, not in the printed footer.
- Drop a file on the photo frame or the upload button. Drag the image to reposition it; pinch, scroll or use +/− to zoom. At minimum zoom the image can move only where it extends beyond the frame. Keyboard: focus the image and use the arrows and +/−. Reset restores the centred crop.
- Choose a local JPEG, PNG or WebP up to 20 MB per month. Adjust the crop without changing the source file. Changing year reuses photos, while notes stay with their exact dates.
- Type directly in a day or double-click its note to expand. Use + for appointments. On phones swipe the month rail, open Settings for the inspector, and tap a date for the note editor and appointment actions. Scroll horizontally for landscape pages.
- Export a project JSON backup before switching devices, file paths, origins or clearing browser storage. Notes and settings use localStorage; photos use IndexedDB. A new local file may not share storage with the original, even though the schema and keys match. Import a full project to replace the current one. Appointment JSON and ICS imports instead merge; check warnings about timed events and recurrence.
- See `HOLIDAY-SOURCES.md` for religious and regional scope. Jewish diaspora dates begin at the preceding sunset. Check local closures independently.

## Print

Choose **Print / PDF**, select the whole year or current page, and open the browser print dialog. Match A4/A3 and orientation, use 100% scale and CSS/default margins, enable background graphics and disable browser headers and footers. Check for clipped long notes or crowded dates; cells do not generate continuation pages.
