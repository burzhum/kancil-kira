# Kancil Kira

Free maths practice for Malaysian primary school (Years 1 to 6), in Bahasa Melayu and English. Sang Kancil crosses the river by hopping on eight crocodiles, one per correct answer.

Live: https://burzhum.github.io/kancil-kira/

- Plain HTML, CSS and JavaScript. No build step, no dependencies, no tracking, no accounts. Opening `index.html` directly also works.
- `questions.js` generates every question with new numbers each time. `state.js` holds players, shop items, save codes and the progress log behind the parents' report. `notes.js` holds the revision notes, `art.js` the drawings, `app.js` the screens.
- Syllabus: Year 1 follows the Kurikulum Persekolahan 2027 document, Years 2 and 3 the Dokumen Penjajaran KSSR Edisi 3, and Years 4 to 6 the DSKP KSSR Semakan 2017. The game covers a selection of each year's topics, not all of them. This is not official KPM material.

Test: `node --test`. For the screens, open the page in a test browser and run `check/playthrough.js` in the console (it wipes that browser's saved progress); `"fail":[]` means all passed.

Parents' report (`#report`): percent right first time per topic, days played and rivers finished. It lives on the device and travels in the backup code. The WhatsApp button only opens WhatsApp with a ready summary.

Deploy: push to `main`; GitHub Pages serves the repository root.

The Fredoka font is under the SIL Open Font License (`fonts/LICENSE-OFL.txt`).

Built by Asrul H.
