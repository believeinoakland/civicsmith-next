# The interface: its survey, its contracts, the shell and the look

23 December 2026, branch `claude/e-ui`. The survey: [`../survey/j-interface.md`](../survey/j-interface.md). Choices, tradeoffs, the form of a screen package and what others owe: [`../contracts/ui-shell.md`](../contracts/ui-shell.md), [`../contracts/ui-feed.md`](../contracts/ui-feed.md).

## What was done

- **The survey.** All 88 screens of the canon, each with its states, the ops it needs and what no op offers, in fourteen screen packages, with the order they can be built in.
- **`ui/assets`**, contract and code: the design's stylesheets, icons and typefaces, and the colors with their pairs.
- **`ui/shell`**, contract and code: views, marks, states, fields, tables and acts; addresses, frames, session, lock, explanations. It draws every act by the weight and needs the program publishes, and has no list of acts.
- **`ui/feed`**, contract alone: the member's feed and the task inbox, 20 ops and 8 kinds of item. It runs beside the record.
- **`edge/words`**: 128 sentences of the shell, in `src/words/screens.ts`. No other package was changed.
- No screen was built, and nothing was deployed. The tier needed no check mended.

## Tests

- **Old, not carried:** the shell's 42 files and the look's one were looked at by name and size, and only the look's was opened. They test strings of HTML and the old wire. What they were for (the session, the lock, one explanation at a time, focus kept) was taken from the old code and the canon, and tested anew.
- **Added:** 13 for `ui/assets`; 55 for `ui/shell`: 16 in plain Node, 39 in a real Chromium over a program that answers in `app/plane`'s form, under a policy that forbids inline scripts and styles. `ui/feed` has type tests alone.
- All pass, with `edge/words`' 39, on this branch with `main` as of pull request 317. Biome is clean on what was changed.
- **Not tested:** any browser but Chromium; a screen reader; the shell against the real `app/plane`, which isn't merged; dragging an edge by the pointer; sounds; the dock on a phone. Four pictures of test screens were looked at, two in the dark theme and one of them at a phone's width.

## Contract changes, and notices

No contract was changed; three are new, and nothing uses them yet. The three have no open notices.

## Decided

The reasons are in the notes. Those that reach furthest:

1. No framework: a view is data, drawn by some 240 lines here.
2. Ops are named by a reference with their types, checked by a test, since a handle would bring the main program to the browser. It departs from `rzqj80`'s letter.
3. The lock ends the session and keeps the page in memory, since no op locks.
4. The design's files were brought to five rules of the canon where they departed from them (13 pixels at least, no shadow on an explanation, stillness, no word in a stylesheet, light print).
5. An authority task is open while provenance says so, so that deciding and resolving are one write.

## Owed by others

The tables "What other packages must change" and "must offer" in the two notes, and the survey's section 3. What stands in a screen's way first: a member's own settings and an invitation read before it is used (`kernel/authority`), the court notice and languages (`kernel/instance`), a directory of people (`substrate/entities`). `OWED.md` was not edited: its rows on `ui/shell` and `ui/screens` belong to the screen packages now, by the survey's division.

## Questions

None for Bob. Technical, each with what was done meanwhile:

- **Up to 131 of 265 acts declared `reasoned` have no argument for a reason** (`bw2r6f`, `w872jp`): found by searching their contracts' text, five of them read. A member would be told "You are asked why" and not be asked. *Recommend* one unit over their owners. The shell shows the weight as published, and a screen says that the op takes no reason.
- **`q5wym0`** says that only the wizard's ring moves; a working button turns a ring too (`3y9hax`, DEC-280). *Recommend* that the entry name it. Both are kept.
- **`shz139`**: `app/plane` has to import `ui/feed`. *Recommend* that the entry except the composition root.
- **`nxrq5r`** is one package; the survey has fourteen, with `ui/signing` and `ui/interface` new. The canon needs their entries before the first is built.

## Limits of what was checked

- The survey maps ops by name and by what their contracts say in a line, not by trying each. A screen may find an answer lacking a field. The use cases in `cgr5n6` weren't read one by one, nor were the old screens' files.
- Nobody but the session has read the 128 sentences.
- Contrast is computed; the rest of WCAG 2.2 was not audited.
