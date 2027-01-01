# Owed by the unit `claude/sm-b7-legible` (how legible the page of a machine-read part is)

- `slice/filings`: `wordsWithout` names the letter's own document (`mayStay`) wherever a machine read pages beneath a typed letter. Each part of `passageText` now has the `legibility` of its page. It is to name the letter only where the page of a machine-read part is partly legible, or its legibility isn't known (`null`), and `partsRead` hands it on.

## Must act

- `intake/text` `PassageText` -> `slice/filings`: `legibility` of a part, as above.
- `intake/text` `passageText` -> none: the words, their order and every refusal are as before.
- `intake/text` `PassagePart` -> none: the same fields as before, written out.
- `intake/text` `passageParts` -> none: it gives what it gave, without the legibility.
