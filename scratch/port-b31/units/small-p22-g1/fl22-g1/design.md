# Design, before the code

(a) contacts.ts. A new kind of word, `parcel_words`, last in `languageWordKinds` (unmeasured, no value). `contactFinder` first
makes blank (same length) the digits of a parcel's shape that such a word stands right before (blanks, ":" or "#" between, one
line), and of the others of its list (",", ";", "&", the language's `conjunctions`). Phones are then looked for in what is left,
so a number after a named parcel's is found by itself. Without a name only a run of the shape whose first group begins 0 or 1 is
another thing (`NOT_ONE`); any other falls to "one", found whole. `cut` and all users go by it, none changes.
Against the contract: "judged together", "whole numbers joined" and "decimal" stay; `languageWords`' rules (no language, none;
a word held twice is refused; additions by profile) cover the new kind as they stand.
The like: the other digits let go. 3-3-4 with an area code or exchange of 0/1 is one number written whole that can be
nobody's; seven digits with any other join are found; blanks 3-4-3 with first 0/1 the same. So only the parcel's shape
let a possible number go.
(b) Comment: `action_kinds` of a view (`kind`, `label`, `templates`, `template`), then the template's keys, by validate.ts/combine.ts.
(c) A sentence at `SeededOffice`; a word cut nearby.
