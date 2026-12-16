# Adding a parents' report to a game with no server

Problem: parents could only see stars, not weak topics or how often the child played.

Approach:
1. Log at the single place where every answer ends (`answered` in `app.js`), so all screens count the same way.
2. Store little: the last 20 answers per topic as a `0110` string, and one `[questions, right, rivers]` row for each of the last 28 days played. Old mistakes drop off, and the backup code stays under 7,000 characters at its largest.
3. Validate the log again when a backup code is loaded, because anyone can edit a code. Old codes without a log must still load.
4. Give each question its river number when it is created, so answers from the mixed river still point to the right place to practise.
5. Say nothing about a topic with fewer than three answers.
6. Read the page in both languages. "28 hari lepas" can mean "28 days ago"; the right phrase is "28 hari terakhir".

Rule: log in one place, keep the log small and bounded, and treat a restored log as untrusted input.
