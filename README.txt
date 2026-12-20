CycliK 1.3.2
Wellness comes full circle.
Personal hormone, cycle & wellness journal
Upload the six app files to your GitHub Pages repository root. Open the HTTPS URL in Safari and use Share > Add to Home Screen. If updating, back up first and close/reopen after deployment. Do not upload your backups to GitHub.
Settings: enter prescribed doses and effective date; customize symptoms; save reminder times and export each recurring calendar event. If iPhone cannot import the .ics file, manually create daily repeating Calendar or Reminders alerts. Verify alerts independently. Default times are examples, not medical instructions.
Calendar: select each period day and explicitly mark the first day of each new period. Cycle trends use those starts, not inferred bleeding runs. For old records, mark starts manually.
Privacy: test passkey enrollment and unlock before relying on it. Requires HTTPS and a compatible platform authenticator. May use Face ID or device passcode. No encryption, no recovery password; losing the passkey may require clearing app storage and restoring a backup. Backups are plaintext. Keep them secure. App lock is not a security boundary against someone with access to browser storage. Do not use this app as your only medical record or medication reminder.

Version 1.1.1: Removed Not recorded and Not prescribed dropdown choices. Unselected fields remain blank; historical values are retained. Back up before updating. Replace app.js and sw.js together, or upload all six app files to the same repository root.

Version 1.1.2: New entries default to No bleeding for bleeding type and Taken for both medications. Verify medication status before saving. Existing entries retain their original values.

Version 1.1.3: New entries default to None for bleeding amount. Existing entries retain their original values.

Version 1.2.0: Branding and icons updated. Keep the same repository URL and storage keys. Existing iOS home screen icons may retain old branding. Back up before any reinstall.

Version 1.2.1: K Orbit icon update; app functionality and storage unchanged.

Version 1.3.0 — Monthly daily symptom graph and PDF report. Before uploading, export and securely save a JSON backup from the installed app. Keep your existing GitHub Pages URL and app installation; do not delete the app or clear website data. Replace index.html, app.js and sw.js together (README optional). All journal and passkey storage keys and the original schema are unchanged. No migration or automatic rewrite of existing entries is performed.
Trends: select a calendar month, swipe horizontally across the graph, tap legend items to show/hide individual symptom lines, and tap ! on a day to read notes. Pink columns and the period row show explicitly recorded period days; the separate bleeding row shows amount. Missing ratings are not zero. The monthly summary, chart and notes share the selected month. Cycle lengths and dosage history remain all-time. The first recorded period alone does not calculate a full cycle length.
PDF: tap Create PDF report, then Download PDF, Share / Save to Files (if supported), or Open PDF in a new tab. The local PDF includes the monthly chart (visible series), notes and all-time cycle/dose history. Use the viewer's Share or Print functions if desired. PDF pages are images, not searchable text. Keep reports and backup files private. No network or external PDF service is used.

Graph-only PDF: tap Create graph PDF in Trends. This landscape PDF contains the selected month’s daily chart, visible symptom legend and full dated notes. The separate monthly report PDF also includes the monthly summary and all-time cycle/dose history.

Version 1.3.1: Heatmap and Line graph views in Trends. Heatmap is the default overview; Line graph initially shows up to three active symptoms. Choose symptoms opens the selector, where Select all, Clear all and individual checkboxes filter either view independently. Last view and each selection are remembered on this device under a separate preference key (not in journal backups). Swipe horizontally to see all days; heatmap row labels remain visible. Numbers 0–3 identify severity; dash = missing, not zero. Both views retain period, bleeding and note markers. Create heatmap PDF or Create line graph PDF, then use Download PDF or Share / Save to Files. Full report PDF uses the active chart too. Longer heatmaps split by symptom rows across landscape pages; full notes are included. Existing journal and passkey storage keys remain unchanged. Back up before uploading index.html, app.js and sw.js together.

Version 1.3.2: Heatmap severity cells and colour legends no longer display numbers or letters. White outlined cells denote missing data. The single Period row uses the bleeding amount colours, including spotting outside a period. Pink date headings still identify period days; an outline identifies a recorded first day. Notes markers are unchanged. Both heatmap PDF exports match the new design. Line graph, journal records, passkey and trend preferences are unchanged. Back up before uploading index.html, app.js and sw.js together.
