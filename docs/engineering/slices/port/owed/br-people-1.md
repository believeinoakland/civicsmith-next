# `br-people-1`: private persons listed by race or the like, in a document that a case publishes

Builds part 1 of [`case-people-answers.md`](../../contracts/case-people-answers.md) (item 984, `6mfsp9`). What it leaves to parts 2a to 4 stands there.

## Must act

- `slice/case-evidence` * -> none: who calls `checkHomeDetails` gives `lists` already, in this change; the rest is a type that holds it, and comments.
- `slice/case-facts` * -> none: a third kind of `HomeDetail`, which each package that tells them apart takes in this change; the rest are comments.
- `slice/case-check-forms` * -> none: comments.
- `slice/case-judging` * -> none: comments.
- `slice/case-document` * -> none: one label more, which it alone prints.
- `slice/renditions` * -> none: `printedDetails` finds the two kinds it always found, and `ToCover` takes the third, and `found`, which `slice/case-evidence` gives; `coveredText` takes the copy and not its digest alone, as `slice/case-evidence` and `slice/case-checks` give it in this change. Its text holds the document's own words alone, without comments and notes, as `slice/case-evidence` gives the text of a document carried whole already.
