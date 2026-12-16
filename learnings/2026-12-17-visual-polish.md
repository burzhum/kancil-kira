# Polishing the look without redesigning it

Problem: about 20 text sizes, six corner sizes and off-grid gaps made the pages look generated, although the river scene was already distinctive.

Approach:
1. List every size, corner and gap with grep before judging by eye.
2. Map them onto a few variables on `:root` (`--t1` to `--t6`, `--r` to `--r3`, `--pad`).
3. Take accent colours from the product's own scene instead of unrelated pastels.
4. Let one button lead: solid for a river not yet finished, outline for one already done.
5. Run `check/playthrough.js` at 320, 390, 768 and 1200 wide. A 2px padding change pushed the year buttons off a 320px screen; only the overflow check saw it.

Rule: even a CSS-only change needs the full playthrough at the smallest width.
