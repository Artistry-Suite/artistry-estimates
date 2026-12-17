# Artistry Estimates

Installable web app (PWA) for Artistry Pavers LLC that builds a client proposal from the master PDF
(`assets/master.pdf`): pasted page-1 description, cost breakdown (page 2), deposit schedule (page 3),
the right page-4 / page-4.5 inserts, and the closing pages. Exports PDF or JPEG, Full or Partial (pages 1–3).

Live: https://artistry-suite.github.io/artistry-estimates/

- Everything runs in the browser; saved estimates stay on the device (`localStorage` keys `ae-estimates`, `ae-settings`).
- v1.1: "Pick client from list" reads the Artistry Suite Data sheet through a Google Apps Script web app (URL + private key are typed into Settings and kept only in the device's localStorage, never in this repo). Script and setup: see the apps-script folder in the owner's Artistry Suite Data files.
- v1.13: The Save card (Save to folder, Save Estimate, New Estimate) moved to the very bottom of the estimate form, after the Export card (Create & Share, Preview, Print).
- v1.12: Project Images. In the estimate builder (after the Project section), “Import Images” takes up to 4 AR images (portrait 3:4, photo on top and top-down view below; one per area). They are shrunk on import (long side 1600 px, JPEG 0.8) and become a new page 2 of the proposal: a copy of the blank template page (master page 2). Its bar title "PROJECT COST BREAKDOWN" is removed from the page and replaced by "PROJECT PHOTOS & OVERLAYS" in the same style (Montserrat Bold 9.4 pt, white, centered). If the Montserrat font cannot load, Liberation Sans Bold is used. Layout: 1 image large and centered, 2 side by side, 3 or 4 in a 2×2 grid (the third is centered on the second row); every image keeps its shape and fits its cell, so an old wide image also works. Cost Breakdown becomes page 3, Deposit Schedule page 4, and every later page moves down one. With no images nothing changes. Partial and Preview become pages 1–4 when images are present. Images are stored per saved estimate in IndexedDB (database `ae-photos`), with a localStorage fallback (`ae-photos-<id>`); they are not sent to the Google Sheet and are not part of the Back Up file.
- v1.11: Labels never show their internal key (such as “printBtn”). If an older cached script does not know a new label, the page puts back the English text saved on the element. The desktop print frame is given a real size off-screen.
- v1.10: Print button under Create & Share. It builds the proposal PDF (Full or Partial, as selected) and prints that PDF, not the app screen. On desktop it prints the PDF from a hidden frame; on Android Chrome, which has no PDF viewer, the PDF pages are drawn as images and only those pages are printed.
- v1.9: Fixed the Folders screen showing “undefined” instead of the folder icon. That happened when a phone briefly ran a mix of the old page and the new script: the script stopped early, before the icon was set. The icon is now defined at the top of the script, and startup no longer stops if the Area chips are missing.
- v1.8: Area is a multi-select (tap chips). For an install, each chosen area adds its material page, in the order tapped; Patio and Walkway share master page 6, so it appears once. Saved estimates store `areas` (array); older estimates with a single `area` load with that one area checked. The save folder follows the first chosen area.
- v1.7: The installed app checks for a new version when it opens and when it is brought back to the front, then reloads once on its own. If an estimate is mid-edit, a “New version ready, tap to refresh” bar is shown instead so nothing is lost.
- v1.6: Hub button on the start screen returns to the Artistry Suite home (https://artistry-suite.github.io/).
- v1.5: New home-screen icon (document with a red PDF tag). The home-screen name stays “Estimates”; the official name remains Artistry Estimates.
- v1.4: The Google Sheet connection is stored in a shared `artistry-suite-connection` key so other Artistry apps on this device can use it (existing URL and key are migrated automatically). Every sheet save sends Last Updated By = Estimates.
- v1.3: Client section shows name, street, city, state, zip, phone, and email. The picker lists the newest clients first. Saving writes only the fields you changed, plus the estimate details, and never blanks out a sheet value.
- v1.2: Client Email field. Saving also writes the email, estimate date, total, and job type back to the Artistry Suite Data sheet (queued if offline). Email is not added to the PDF.
- Libraries are vendored in `vendor/` (pdf-lib, @pdf-lib/fontkit, pdf.js, fflate). Fonts: Liberation Sans (SIL OFL 1.1).
- To ship an update: change files, bump `APP_VERSION` in `app.js` and the `CACHE` name in `sw.js`, then push to `main`. Installed copies pick up the new version automatically (see v1.7).
- To replace the master PDF: run the optimizer (see `tools/optimize_master.py`) on the new Canva export and replace `assets/master.pdf`.
  Page order must stay: 1 proposal, 2 cost, 3 deposit, 4 repair, 5 power wash, 6 patio/walkway, 7 pool deck, 8 driveway,
  9 expansion, 10 travertine/marble, 11 Tremron pavers, 12 why seal, 13 our work, 14 why choose us, 15 gallery, 16–17 terms.
