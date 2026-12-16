# Kancil Kira

Free maths practice for Malaysian primary school (Years 1 to 6), in Bahasa Melayu and English. Sang Kancil crosses the river by hopping on eight crocodiles, one per correct answer.

Live: https://burzhum.github.io/kancil-kira/

- Plain HTML, CSS and JavaScript. No build step, no dependencies, no tracking, no accounts. Opening `index.html` directly also works.
- `questions.js` generates every question with new numbers each time. `state.js` holds players, shop items and save codes. `notes.js` holds the revision notes, `art.js` the drawings, `app.js` the screens.
- Year 1 follows the published Kurikulum Persekolahan 2027 Year 1 mathematics document. Years 2 to 6 have not been checked line by line against the KPM documents. This is not official KPM material.

Test: `node --test`

Deploy: push to `main`; GitHub Pages serves the repository root.

The Fredoka font is under the SIL Open Font License (`fonts/LICENSE-OFL.txt`).

Built by Asrul H.
