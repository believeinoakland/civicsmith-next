# `ui/shell` and `ui/assets`: notes on the contracts, and the form of a screen package

Written with the code, 23 December 2026. Which screens there are and how they divide: `../survey/j-interface.md`.

## The form every screen package keeps

1. **It holds screens and nothing else:** `contract.ts` exports each by `defineScreen`, and the ops it uses. It keeps no table, and no state outlives a screen.
2. **It asks and acts through ops,** each named once in `src/ops.ts`: `export const conclude = opRef<typeof concludeQuestion>("conclude_question")`, the op imported as a type. One test gives `misnamed` the references and the ops themselves, which the test alone imports.
3. **It says words by key.** Its own sentences are `screen.<id>.<part>` in `packages/edge/words/src/words/screens.ts`, written in the same pull request; a package's codes through `codeWord`, items through `itemKindWords`. A sentence can't be passed to the kit as text: that doesn't compile. What people wrote goes through `written`, a name through `called`.
4. **It names no class, element or color.** What the kit lacks is added to `ui/shell`, with the unit that needs it.
5. **It computes no refusal and no weight.** It offers an act where it belongs, with `on`, and the shell draws it, or doesn't, by what the program publishes.
6. **A fact is shown as it came:** a refused read by `state`, an unknown by `undetermined` with its reason, a withheld part by `gap("withheld")`, an imported or machine-made one by `madeBy`.
7. **Every screen is made both ways,** with the assistant and without (`3f1ekm`): what the assistant offers is a part that isn't there when `offers` says no.
8. **Its tests** check keys and acts (`keysIn`, `actsIn`) of a screen drawn from given readings, in plain Node, for each state the canon names. A walk in a browser is `e2e/journeys`'.

## Choices, with their tradeoffs

1. **A view is data, drawn by the shell.** *Against:* the shell has a renderer of its own, some 240 lines. *Instead of:* a framework, a dependency in every page nobody here reviewed (`vg78jc`); or strings of HTML, as before, where one forgotten escape shows a stranger's text as the page's own.
2. **Ops are held by type and name, not by handle.** `rzqj80` asks for the handle. *Against:* the name is checked by a test and not by the compiler. A handle brings its package's program: the main one is 5.5 MB.
3. **An act's needs are asked as it is drawn,** once for each object. *Against:* a request for each open row. A table's closed rows ask nothing.
4. **Which refusals mean "not yours"** is a list of eight codes (`src/weight.ts`). An act so refused is not drawn; for any other, the refusal stands in its place. *Against:* a new such code has to be added. Left out, the member is told a true refusal in place of nothing.
5. **Away from the device,** the session is ended and the page kept in memory, shown again once the password is given (survey, section 4, 1). *Against:* a page closed meanwhile is lost. *Instead of:* waiting for an op that locks.
6. **After an act everything the screen reads is read again.** *Against:* more requests than are needed. *Instead of:* each act naming what it changed, which the old screens did and often got wrong.
7. **Preferences stay on the device** until the record has a place for them. *Against:* each device is set by itself.
8. **The page has no script or style of its own,** so it can be served with a policy that forbids both; the tests serve it so.
9. **An act for good stays disabled once done, with a check,** and the word "Outward" stands for the act's published effect outside (`6ewnwd` is open). *Against:* to do it again the member opens the screen again.
10. **`strip` throws at five readings,** `undetermined` at an empty reason, an act at a reason dropped. Each is a mistake in a screen, found by its test.
11. **The words come whole:** the tests' page, with all of `edge/words`, is about 500 KB before compression.

## The look: what was changed as it came over

Carried from the design as it last stood in the old repository, which is a little later than the copy the old interface shipped (DEC-412's fixes: a dialog that scrolls, targets and long names on a phone). Then, each to what the canon says already:

| Changed | Because |
| --- | --- |
| Six sizes of 10 to 12 pixels are 13: phone tabs, initials, the hour grid's labels, a graph's labels | `xf3h5z` |
| Explanations cast no shadow; the menu's corners and shadow are the design's own | `vqx3nz`, `q9xejs` |
| The working ring stands still where reduced motion is set | `q5wym0` |
| "Why:" is no longer written by the stylesheet | `tb0cph` |
| Print is light, whatever the theme | `4vfy8a` |
| New rules: the dock on the left, its edge, the page's own height, no ring on the work itself when it is only scrolled to | `jyarfw` |

None changes what Bob approved in a way he would have to be asked about: each brings the files to a rule he has. **`q5wym0` says that the wizard's ring is the only movement,** while a button that is working turns a ring too (`3y9hax`, and his ruling DEC-280 of 15 October). Both are kept; the entry should name the second.

## What other packages must change

| Who | What |
| --- | --- |
| `app/plane` | Serve `pageHtml` at every address that is none of its own; say whether this is a test Civicsmith. The items at `/api/items` have no user once `ui/feed` has its code. When it merges, `ProgramCode` is held to `PlaneCode` by a type test |
| `kernel/authority` | A member's own settings; what an invitation is, before it is used |
| `kernel/instance` | The court notice, the team's languages |
| The owners of the 131 acts declared reasoned with no reason to give | Take one, or declare what the act is (survey, section 4, 2) |
| `edge/words` | "Subject match" is a scale with no term of its own (`SCALES`): it stands under `screen.shell.` until it has one |
| `dist/bundler` | Bundle `ui/interface`; put the files of `ASSETS` at their addresses, and the page |
| `kernel/ops` or the door | `needs` answers every act on an object; a screen draws a few. If it is slow with real data, let the names be given |

## What a person would meet that the canon does not state

**Settled**
- An act somebody can't take isn't there, and nothing says that it exists (`ey2qg5`).
- A page of another site can't send a member's act (`app/plane`'s `origin_refused`).

**Decided by the session**
- What wasn't answered is asked again every 30 seconds, and what a screen keeps fresh every 45, not while the member types. *Tradeoff:* a colleague's change shows up to 45 seconds late.
- An act the program didn't answer is said to be uncertain, never "nothing was changed". *Tradeoff:* the member looks for themselves.
- After a lock, "Sign in as somebody else" leaves everything typed behind. *Tradeoff:* a mistaken press loses it.
- A date is shown in the team's zone; in UTC, saying so, until the team has stated one.
- Sounds are two soft tones, off to start.
- On a shared device nothing is asked before 15 minutes end the session. *Tradeoff:* what was typed is lost.

**Bob's:** none found. He should be shown the first screens (survey, section 5).
