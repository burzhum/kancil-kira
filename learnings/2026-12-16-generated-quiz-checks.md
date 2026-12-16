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
