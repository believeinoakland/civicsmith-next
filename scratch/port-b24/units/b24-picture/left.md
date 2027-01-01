# Left (the half "picture"; the half "told" has its own)
Nothing to build.

## As the two halves are brought together
- One conflict, in packages/ui/find/src/ops.ts, in the list `OPS`: both lines stand, `personFactsOf` and then `planHeldImport`, before `planImport`. All else merges by itself (tried with `git merge-tree`).

## To run, once, by the last reader, once both halves stand together
- Changed here: edge/words, ui/assets, ui/find. ui/shell runs in ci alone.
- User of `graph`: ui/subjects.
- Ran here and passed: test/picture.test.ts of ui/find and of ui/shell (that one file alone; it needs no browser), once each. No needless run.
- Types pass: edge/words, ui/shell, ui/find, ui/subjects.

## Seen, not built
- Two things that each have several lines to the center can't both stand at the side; a picture of very many things is still wider than its place and scrolls.
- On a phone the other end of six lines is reached by scrolling sideways.

Throwaway, not in the repository: render.ts and values.ts here, with the pictures six.png, five.png, six-phone.png, five-phone.png, mixed.png.
