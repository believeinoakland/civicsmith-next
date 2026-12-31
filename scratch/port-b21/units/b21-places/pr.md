# The form a person reads of a place is borne out by the place, or worked out from it

Notice `n8qqnrppr`, step A: **it stays open** (below). And notice `nvm8dm6fc`, done here: a look keeps a passage's place in the same way.

A place in a document carries a form a person reads (`ref`, "page 3"), and it was kept as whoever sent the place wrote it. Any words could stand there, with nobody's name on them, and the rules on a machine's free words never counted them. Now `readExtent` of `found/passages` keeps the form only if the place's own fields bear it out, and else works it out from them.

## What changed
- **`found/passages`** (`src/ref.ts`): the forms that the readers, the pages and `slice/content` write, as exact closed lists for each kind; in an envelope's anchor too. What is worked out is itself borne out. The cell notation moved to `src/a1.ts`, unchanged.
- **Those that only judged a place and kept what was sent** now keep what was read: `substrate/ties`, `entities`, `time`, `calendar`; `slice/registers` (a standing's passage), `slice/action-dates` (a date's basis, by Port's yes: proposed, taken up and stated), `slice/citing` (a suggested account), `slice/plan-replies` (a proposed option), `intake/interpretation` (a proposal, a stated reading, what is taken up, a request's part), `intake/withholding` (a flag); and `slice/register-imports` (a standing that a member states for a plan, a beginning or a reading again), which the papers didn't name: found as the old cases were searched.
- **`flagForRedaction` refuses an extent that is no place**, as `arguments_malformed`, a code it had. Before, any JSON was kept. The act refuses it and not the parser, since the shape told to a model is any JSON.
- `found/passages` moved from the development dependencies of `slice/plan-replies` to its dependencies, and is a new one of `intake/withholding`; hence the lock file's links.

- **`slice/looks` and `slice/steps`** (`nvm8dm6fc`): a look took any JSON as a passage's place. Now `readExtent` reads it, in a subject and in a result; what it read is kept, and the rest is refused by the codes that a malformed look had (`look_malformed`, `result_unknown`; in steps `subject_refused`, `result_unknown`). A passage's key as a subject is made of `canonicalExtent`, so one place under two forms is one subject.
- `found/passages` is a new dependency of both, and moved up from the development dependencies in `slice/register-imports`.

## Rulings
1. **The form is kept where it is borne out, and else worked out.** Always working it out would be one spelling, but it would change names that members know and break the pages that compare a unit's form with a passage's. Refusing would turn an honest caller with another spelling away.
2. **No facts of the document are asked.** `slice/content` works its own out with them, and stays.
3. **A part's element is told by the form only if it is one of the readers' own words with its number** ("footnote 3", "slide 3 shape 2"), from a closed list; never "a word and a number".
4. **A range that begins in column A may be told by its rows, one that begins in row 1 by its columns, and one from A1 by its sheet,** as `intake/text` names them: the place doesn't say how far the sheet is used. So a form can say a little more than the range, but no free word.
5. **In interpretation both sides are read before they are compared.** Else an open proposal from before, sent back unchanged, would turn the document's words into the member's.
6. **An agenda link's place no longer gives its item's number** ("p. 4 · 5.A" is "p. 4"): `substrate/ties` would have written it anew, so interpretation doesn't add it. The link's rectangle stays.
7. **Rows kept before stay as they are.** Where a passage is found again by its whole JSON, one kept before under a form that isn't borne out is another than the same place sent now: the target of a theme's placement (`substrate/ties`), a reference (`substrate/entities`), a dated fact's id (`substrate/time`). Nothing is installed at any team, so no such rows are mended or looked for. The same of a look at a passage: one kept before has its old key, which no new look at that place shares; and one that a step kept with a place that is none, and the log hadn't taken yet, would be refused there.

## Names lost
A sheet's cell notes keep the cell alone ("C4"); a sheet's headers, text boxes and pictures, an ODS page style's, a Word header or footer and a deck's master become "part". `part <name>`, which `slice/content` writes where it knows the part, becomes "part" once another package keeps that place. Pages, pictures, plain texts, web pages, cells, tables, paragraphs and slides lose nothing.

## What this doesn't close, on the notice
- `element`, `name` and `part` are still kept as sent, and told in the JSON and on the case's page.
- `sheet`, and so the form, in a source cited and never captured, or in a workbook without a list: any words before `!A1` are admitted. To refuse a place there goes against `g89895`, and is Arch's to say.
- Rows kept already.

## For Arch
- `ca9j12`: that the form a person reads is borne out by the place's own fields, or worked out from them.
- Step B's five reasons (`paper-read.md`, section 3) go on the notice.

## Old cases changed
- `slice/looks` (leads, record, reads, sight) and `slice/steps` (finds): `{ page: 1 }`, `{ kind: "page", from }`, `{ part }` and `null` were no places, and are true ones now. The case of steps on how deep an extent may nest is of places that are none, since nothing nests deeper that is one; `LOOK_DEPTH_MAX` stays for what is sent.
- The helper `onPage` of time, calendar, money, people, money-sums, organisations and export wrote "page 3" for the fourth page: its index is now one less. `money/figures.cases.ts` follows (`place.page === 1`). `contracts`: "page 1, top" is "page 1, region".
- `found/passages/grammar.test.ts`: three made-up forms that no reader writes.
- `interpretation`: "a picture" is "image on page 1"; the agenda's places without the item's number.
- `withholding`'s stand-in place `{part: "whole"}`, which a flag's case sends, is a place.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emLqXA4pxo2NbwYpqX
