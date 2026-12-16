# Generated maths questions: how to trust them

Problem: a fixed 20-question quiz became a random generator, so nobody can read every question.

Approach:
1. Keep the generator free of page code, so it runs in plain Node.
2. Sample each question type hundreds of times. Check four different options, no `NaN`, and the same numbers in both languages.
3. Recompute each printed sum from its text, not from the generator's own variables.
4. Read one sample of each type by eye for wording.
5. Draw screens from saved state. The old version paid twice because switching language redrew the question and cleared its "answered" flag.
6. Compare against the current syllabus document before writing questions. Year 1 changed for 2027 and had to be rewritten.

Rule: test generated content by recomputing it from what the reader sees, and look at each screen, because class-name clashes pass every logic test.

## Added 2026-12-17: the syllabus check that should have come first

Problem: the game went live with Years 2 to 6 placed from memory. Comparing it with the official documents showed many question types in the wrong year.

Approach:
1. Find the documents before writing questions. The school sites of teachers often host the official PDFs when the ministry link is dead.
2. Use the newest edition for each year (Years 2 and 3 have a newer alignment document than Years 4 to 6).
3. Turn each year's limits into tests: largest number, allowed topics, decimal places, fraction sizes.
4. Run each question type 50,000 times, not 400. A rare case with only three options appeared about once in several hundred.

Rule: if a fact can be checked from a public document, check it before release. Do not ship it as "not verified".
