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

## Fixes

After the blind verifier's report ([`e-ui-verify.md`](e-ui-verify.md)), 23 December 2026. Each finding was checked against the canon and the contract; 41 were fixed, 1 in part, and 1 rejected.

| Finding | | Why |
| --- | --- | --- |
| V1 | fixed | the time is noted as somebody signs in, before it is known who they are |
| V2 | fixed | a session that can't be ended is tried again after 30 seconds, and the page says why |
| V3 | fixed | a code of the program's door says nothing of who is asking: the page says it, stays at its address and asks again |
| V4 | fixed | an act under way or just done keeps its button, and its receipt stays beside whatever then stands in the button's place |
| V5 | fixed | what the acts need stands while it is asked again |
| V6 | fixed | an act left while it works goes on working, and what came of it is told beside its button |
| V7 | fixed | acts are told apart by the row they stand in, or by `key`; two that nothing tells apart throw |
| V8 | fixed | nothing is asked for a locked page, and what still comes back takes nothing from it |
| V9 | fixed | asking an op offered as authored throws before anything is sent |
| V10 | fixed | each band has its own explanation |
| V11 | rejected | `gyreax` puts the court order in the explanation of what is not public, always; `6skcb0` gives the choice whether members are *also* told at joining and at a first act, which is another notice. Said in the notes |
| V12 | fixed | words written before a draft came stay the member's; a draft withdrawn before it is kept leaves nothing |
| V13 | fixed | the filter's button stands while the filter holds, and an empty table says so |
| V14 | fixed | a field drawn anew is given its file again; parts and folds are as the member left them |
| V15 | fixed | the focus goes back to what opened what closed, or to the receipt |
| V16 | fixed | whatever newly opens takes the focus, not only the page's first |
| V17 | fixed | an explanation the keyboard opened goes along with the scrolling |
| V18 | fixed | a finger held on a control explains it and presses nothing. A choice; see the questions |
| V19 | fixed | asked, unread, and what is missing first are each said; asked again as more is given, and after 30 seconds |
| V20 | fixed | said once for the object, and asked again |
| V21 | fixed | the answer is kept as it came, and made anew at each drawing |
| V22 | fixed | two screens one address could open, with nothing to choose between them, throw |
| V23 | fixed | a reason that holds nothing but what is empty throws |
| V24 | fixed | the name's card is the button's explanation, and its link begins the panel |
| V25 | fixed | `Column.undetermined`; on a phone what sorts stands above the cards |
| V26 | fixed | both are tied; an open explanation no longer takes a field's own description away |
| V27 | fixed | a panel's `address` is that of the screen beside it, and `beside` is its id |
| V28 | fixed | `ActOptions.first`, which takes time, is never run for a dry run, and stands before the sending |
| V29 | fixed | `first` is given `send`, for ops that weigh nothing of their own |
| V30 | fixed | `ScreenView.liking` and `choose`, and `FieldOptions.atOnce`, since a screen had no control that is not an act |
| V31 | fixed | a page opened anew on a member's own locked device asks for the password alone, for 12 hours; the session is said to be ended only once it is, and tried again until then |
| V32 | fixed | the screen a place leads to has no step back to itself. The test that accepted it was wrong, and now expects this |
| V33 | fixed | the logo stands at the head of the public pages, with one rule in `ui/assets` |
| V34 | fixed | the credit leads to the screen marked `about`. No screen is it yet |
| V35 | fixed | the whole ladder of the scale, by `9yta5c`, with the grade's place on it; a reached step without its `how` doesn't compile, and throws |
| V36 | fixed | the five, and ten more whose own words say the same |
| V37 | fixed | `Screen.landmark` in place of three names |
| V38 | fixed | `Device` holds what the tab keeps, and a browser that refuses storage is tested |
| V39 | fixed | closing an explanation empties its box, and a session's end closes it |
| V40 | fixed in part | the contract no longer cites the rule it departs from, and says that it does. The rule itself is the canon's to change; see the questions |
| V41 | fixed | by the key |
| V42 | fixed | both |
| V43 | fixed | each has a test |

**The contract of `ui/shell` changed.** No package uses it yet, so no other has a notice to take. Added: `SendStep`, `Liking`, `Landmark`; `ActOptions.key` and `.first`; `Column.undetermined`; `FieldOptions.atOnce`; `Screen.landmark`; `ScreenView.beside`, `.liking` and `.choose`; a fourth argument of `Screen.asks`. Narrowed: a reached `LadderStep` has its `how`. Promises said more fully, with no change of type: `undetermined`, `taken`, `field`, `act`, `table`, `Panel`, `startInterface`, `OpRef`.

**Other packages.** `edge/words` has 27 more sentences of the shell. `ui/assets` has a rule for the logo on public pages, and two for a phone: a row with nothing to pick gives its name the whole width, and an undetermined cell wraps. Both were seen in a picture of the tables.

**Tests.** `ui/shell` has 21 in plain Node and 71 in Chromium (55 before). Those in the browser are in three files that share `test/desk.ts`.

**Not tested:** a real finger, or an iPhone's own answer to one held; a real screen reader; a member's key signing by `first`, which is tested with an upload in parts.

### Possible questions

For the coordinating session, since it changes nothing a member sees:

- **`rzqj80`** has every use of another package take its handle, "never a name". A client in a browser can't: with the handle comes the package's program (the main one is 5.5 MB). *Done meanwhile:* an op's name with its types, held to the op by a test (`misnamed`). *Recommend* that the entry name this exception.

Possibly Bob's, and not raised:

- **How a control explains itself to a finger.** `az6zqv` has a tap open an explanation at once, and a tap on a button presses it. *Done meanwhile:* a finger held on it explains it. *Instead:* a small mark beside each control, which crowds a phone; or a first tap that explains and a second that presses, which makes every press two. *Recommend* the finger held, and a line in the help that says so. **Raised on landing as `qs5jhrj4n`**, on `zngj89`.

## On landing

23 December 2026. `main` was merged in twice, at pull requests 315 (`slice/docket`) and 313 (`app/plane`). Only the lockfile had been changed by both sides. The whole tree type-checks, and Biome is clean on the packages changed. No test was run again: no package was changed by both sides, and what was added here is a type. `ci` runs the rest.

**`app/plane` is in, so the shell was compared with it, by reading.** The addresses, the body of an ask, the body that carries a file's bytes, the eight codes and `?as=data` are what its contract says. That the eight codes stay the same is now held by a type in `e2e/journeys` (`test/interface-form.ts`), which was seen to fail when one was changed. *Tradeoff:* a change to the shell runs the walks too; in `ui/shell` itself, any change to any slice would have run its tests in Chromium. No walk has yet driven the shell over the real program.

**Not made here, of what others owe:** everything else in the two notes' tables is either new work or belongs to a package with no code. It is in `OWED.md`. The row on `app/plane` there changes hands: the program draws no page, so `pageHtml` is served from the interface's files, which `dist/bundler` lays out.

**Notices.** The three packages have none. `edge/words`, to which this unit added sentences alone, has 135 open, all from the merges of `slice/import` (77), and of `slice/docket` with `slice/publication` (58). They tell of those contracts, not of anything here, and were neither gone through nor closed.

## The order the screens can be built in

The survey's section 1 has it with its reasons. Those of one step can be built side by side.

| Step | Packages | Waits for |
| --- | --- | --- |
| 1 | `ui/signing`, `ui/entry`, `ui/interface` | nothing |
| 2 | `ui/intake`, `ui/document`, `ui/settings`, `ui/find`, and the code of `ui/feed` | nothing; find's public registers wait for `slice/registers` |
| 3 | `ui/question`, `ui/subjects`, `ui/published`, `ui/ai` | nothing for most. In part: the question's hypotheses for `slice/understanding`; the proposed clocks of a due date for `slice/action`; the assistant's panel for `slice/assistant` |
| 4 | `ui/projects`, `ui/home` | `slice/projects`; a home with fewer readings can come before |
| 5 | `ui/case` | `slice/case-preparation` and `slice/case-signing`. Its docket and another team's case wait for neither, since `slice/docket` and `slice/import` have their code |
| 6 | `ui/action`, `ui/matter` | `slice/action`, `filings`, `plans`, `determinations`, `escalation` |
| 7 | `ui/wizards` | the screens its scripts name; setup and the welcome can come after step 2 |

## Decided on landing

- **Fourteen packages of screens, not one** (`nxrq5r`). *Tradeoff:* fourteen contracts and a package that joins them, against one of some 33,000 old lines.
- **A client in a browser names an op** (`rzqj80`). *Tradeoff:* the name is held by a test and not by the compiler.
- **The composition root may import an edge that keeps tables** (`shz139`), which is `ui/feed`. *Tradeoff:* one exception to "nothing imports an edge", against a feed below the packages it reads.
- **The ring of a button that is working stays** (`q5wym0`), since Bob ruled it by itself (DEC-280, `3y9hax`). A reading.
- **Acts declared reasoned that take no reason** get a unit of their own over their owners. Until then the shell shows what they publish.

The canon's entries are not folded here; `OWED.md` lists them.

## Text for harvest map §6

> **The interface: its shell, its look, its feed and its screens' division** (23 December 2026, decided by the session under Bob's delegation, items 208 and 243; carries out part of item 415; `../../engineering/slices/port/e-ui-port.md`, `../../engineering/slices/survey/j-interface.md`, and `ui-shell.md` and `ui-feed.md` in `../../engineering/slices/contracts/`, which hold every other point with its tradeoff). (a) *The 88 screens divide into fourteen packages, none importing another* (`nxrq5r`). *Tradeoff:* more contracts, against one package nobody could read whole. (b) *No framework: a screen is data, which the shell draws.* *Tradeoff:* a small renderer of our own. (c) *A screen names an op with its types, held to it by a test* (`rzqj80`, excepted). *Tradeoff:* the compiler doesn't check the name; the handle would bring the 5.5 MB program to the browser. (d) *The shell draws each act by the weight and needs the program publishes, and has no list of acts.* *Tradeoff:* a request for each open object. (e) *Away from the device, the session ends and the page is kept in memory until the password.* *Tradeoff:* closing the page loses what was typed. (f) *`ui/feed` keeps no item, and only `app/plane` imports it* (`shz139`, excepted). *Tradeoff:* each reading asks every producer. (g) *Read by the session:* a working button's ring stays beside the wizard's (`q5wym0`, DEC-280). Open with Bob: how a button explains itself to a finger (`qs5jhrj4n`).
