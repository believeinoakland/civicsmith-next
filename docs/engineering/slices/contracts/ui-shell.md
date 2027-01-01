# `ui/shell` and `ui/assets`: notes on the contracts, and the form of a screen package

Written with the code, 23 December 2026. Which screens there are and how they divide: `../survey/j-interface.md`.

## The form every screen package keeps

1. **It holds screens and nothing else:** `contract.ts` exports each by `defineScreen`, and the ops it uses. It keeps no table, and no state outlives a screen, but for the walk and the recording of a wizard's guide (`ui/wizards`), which cross screens and are written nowhere.
2. **It asks and acts through ops,** each named once in `src/ops.ts`: `export const conclude = opRef<typeof concludeQuestion>("conclude_question")`, the op imported as a type. One test gives `misnamed` the references and the ops themselves, which the test alone imports.
3. **It says words by key.** Its own sentences are `screen.<id>.<part>` in `packages/edge/words/src/words/screens.ts`, written in the same pull request; a package's codes through `codeWord`, items through `itemKindWords`. A sentence can't be passed to the kit as text: that doesn't compile. What people wrote goes through `written`, a name through `called`.
4. **It names no class, element or color.** What the kit lacks is added to `ui/shell`, with the unit that needs it.
5. **It computes no refusal and no weight.** It offers an act where it belongs, with `on`, and the shell draws it, or doesn't, by what the program publishes.
6. **A fact is shown as it came:** a refused read by `state`, an unknown by `undetermined` with its reason, a withheld part by `gap("withheld")`, an imported or machine-made one by `madeBy`.
7. **Every screen is made both ways,** with the assistant and without (`3f1ekm`): what the assistant offers is a part that isn't there when `offers` says no.
8. **What the frame leads to is said by `landmark`,** never by a screen's name: `account`, `team`, `more` and `about`. Without one the frame has no link there.
9. **What takes time between a press and the sending is `first`:** the member's key signs, or a file goes up in parts by `send`. A choice that is no act (a filter, a language) is a field with `atOnce`.
10. **Its tests** check keys and acts (`keysIn`, `actsIn`) of a screen drawn from given readings, in plain Node, for each state the canon names. A walk in a browser is `e2e/journeys`'.
11. **What an answer tells went from it is said beside it.** Where a reading has `removed`, or a field ending in `Removed`, that something read in a letter was removed is said by `removedSaid`, in no other words, and outside the list, since a list with nothing left says no more than that it is empty. A list of names to choose from says nothing of it.
12. **It joins itself to the interface** in its own pull request, as `packages/ui/interface/CLAUDE.md` says. Until it does, no member meets its screens.

## Choices, with their tradeoffs

1. **A view is data, drawn by the shell.** *Against:* the shell has a renderer of its own, some 240 lines. *Instead of:* a framework, a dependency in every page nobody here reviewed (`vg78jc`); or strings of HTML, as before, where one forgotten escape shows a stranger's text as the page's own.
2. **Ops are held by type and name, not by handle.** `rzqj80` asks for the handle, and says "never a name": this departs from it, and the entry has to name the exception (the port report's questions). *Against:* the name is checked by a test and not by the compiler. A handle brings its package's program: the main one is 5.5 MB.
3. **An act's needs are asked as it is drawn,** once for each object. *Against:* a request for each open row. A table's closed rows ask nothing.
4. **Which refusals mean "not yours"** is a list of codes (`src/weight.ts`), those whose own words say that the act is somebody else's and nothing more. `not_the_receiver`, `not_yours_to_withdraw` and `not_own_tie` say something of the object too, so they are shown. An act so refused is not drawn; for any other, the refusal stands in its place. *Against:* a new such code has to be added. Left out, the member is told a true refusal in place of nothing.
5. **Away from the device,** the session is ended and the page kept in memory, shown again once the password is given (survey, section 4, 1). For whom a member's own device is locked is kept on it, so a page closed or loaded again asks for the password alone, as `cagrsg` has it. *Against:* what was typed there and not sent is lost; the member's handle stands on their own device for up to 12 hours. *Instead of:* waiting for an op that locks.
6. **After an act everything the screen reads is read again.** *Against:* more requests than are needed. *Instead of:* each act naming what it changed, which the old screens did and often got wrong.
7. **Preferences stay on the device** until the record has a place for them. *Against:* each device is set by itself.
8. **The page has no script or style of its own,** so it can be served with a policy that forbids both; the tests serve it so.
9. **An act for good stays disabled once done, with a check,** and the word "Outward" stands for the act's published effect outside (`6ewnwd` is open). *Against:* to do it again the member opens the screen again.
10. **`strip` throws at five readings,** `undetermined` at an empty reason, a reached step at an empty `how`, an act at a reason dropped, two acts at being alike, a screen at asking an op that writes. Each is a mistake in a screen, found by its test.
11. **By touch, a finger held on a control explains it** and presses nothing; a tap does what the control does (`zngj89`). *Against:* nobody is told to hold; on a phone, holding a link that explains itself no longer opens the browser's own menu, and an iPhone may show its preview as well. *Instead of:* a mark beside every control; or the first tap explaining and the second pressing.
12. **A step of an act (`send`) may only be an op that a press alone would do:** one with no rung or reversible, nothing felt outside, nothing beyond undoing and no password asked. So one press files a file, whose upload is begun and sent by reversible acts. One press never does a second act unseen: where a step was done and then the act was not, that is said beside the button and the screen reads anew; and since of a step after the act (`next`, `once`) and of what a page tells by itself (`tell`) nothing is said, those have no rung at all.
13. **What was not answered or failed is asked again every 30 seconds,** a failure too. *Against:* a page that goes on failing goes on asking.
14. **A page is sent the words that somebody outside the team can meet,** and the rest of `edge/words` with the rest of the interface, or once a drawing asks for one of them. *Against:* whoever signs in, or meets such a word, waits for one more file.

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
| New rules for the entry screens: the place a file is dropped on takes the drop itself, and says which file it has; help under a plain choice; the logo in the team's head, 24 pixels high at most; long keys wrap; a name beside its value stands level with it | `nasjdn`, item 471 |

**The frames outside the work** (24 December 2026, item 471): the public and setup pages are the design's `mk-plain`, one column of 720 pixels on the ground, with the path, then who heads the page (`Screen.head`), then the screen. Only a published case has the clean sheet with its head and foot. The credit stands as the last line of a public page, where the design has "<team> uses Civicsmith." (`vd97x0`, `ezdzd5`).

**The working frame** (24 December 2026, item 471) is the design's, at both widths and in both themes, with these differences:

| Differs | Because |
| --- | --- |
| A button's weight says "Reasoned", "Terminal", "Signed", where the drawing has "Asks for a reason", "Ends something", "You sign this" | `w872jp` |
| The panel's head has "Other side" and "Close" beside "Wider", and so its words stand under its name on a desktop | the dock's side is the member's to choose, and a panel has to be closed where it is |
| On a phone the panel takes up to 45% of the height, not 300 pixels, and less in a short window, where 144 pixels are kept for the work | with the field to ask by always in view, 300 left no room to read an answer |
| The strip of what can't wait has four readings at most, not five | `zmnsc2` |
| The menu has light or dark | `va8h7j` |
| A graph is as big as what stands in it, its rings growing until no thing stands on another; it scrolls, and opens at its center | its letters would be under 13 pixels (`xf3h5z`), and a real person has more connections than the drawing |
| A graph's lines have a point where they go to, and the legend says so; what several lines join to the center stands at its side, each line's words nearest to it, in a picture that grows taller first and opens with them in sight; and a chain asked for goes on beneath the rings, to its end | `nq3es252q`: no line showed its direction, several between the same two ran out of sight, and an end more than two steps off was not drawn |
| "Show me how" and a graph's trail are 40 pixels high, and a list's tick box on a phone has a target of 44 | `2a6xf2` |
| On a phone each event of two lanes says its heading, and the two headings don't stand together above them | else color alone would say whose an event is (`rv0aqz`, `0rsab6`) |
| A meter goes past 100% where more was used than the limit, and says that the limit is reached | the drawing stops at 100% and "near the limit", which would be untrue |
| On a phone a long team name has lines of its own, above the head's buttons, a size smaller | beside them it wrapped to nine lines, and it is never cut |
| On a phone, until there is a screen for More, the places it would hold are tabs too | they would be out of reach |

A question's or a document's heading is 26 pixels in the serif, as drawn; `xf3h5z` has 26 for a page's title, and its 21 pixels are for such a title among others on a page.

None changes what Bob approved in a way he would have to be asked about: each brings the files to a rule he has. **`q5wym0` says that the wizard's ring is the only movement,** while a button that is working turns a ring too (`3y9hax`, and his ruling DEC-280 of 15 October). Both are kept; the entry should name the second.

## What other packages must change

| Who | What |
| --- | --- |
| `kernel/ops`, or the canon | `rzqj80` and an op named by a client in a browser |
| Whoever builds the public frame's screens (`ui/entry`) | The short page that says what Civicsmith is (`vd97x0`), its `landmark` `about`; until then the credit is no link |
| `app/plane` | Say whether this is a test Civicsmith. `ProgramCode` is held to `PlaneCode` by a type in `e2e/journeys` |
| `kernel/authority` | A member's own settings; what an invitation is, before it is used |
| `kernel/instance` | The court notice, the team's languages |
| The owners of the 131 acts declared reasoned with no reason to give | Take one, or declare what the act is (survey, section 4, 2) |
| `edge/words` | "Subject match" is a scale with no term of its own (`SCALES`): it stands under `screen.shell.` until it has one |
| `dist/bundler` | Bundle `ui/interface`; put the files of `ASSETS` at their addresses, and `pageHtml` at every address that is none of the program's |
| `kernel/ops` or the door | `needs` answers every act on an object; a screen draws a few. If it is slow with real data, let the names be given |

## What a person would meet that the canon does not state

**Settled**
- An act somebody can't take isn't there, and nothing says that it exists (`ey2qg5`).
- A page of another site can't send a member's act (`app/plane`'s `origin_refused`).

- The band's explanation always names the court order where something isn't public (`gyreax`). What an administrator chooses is whether members are *also* told once at joining and at a first act (`6skcb0`): a notice, which is `kernel/instance`'s to hold and `ui/entry`'s to show.

**Decided by the session**
- Leaving an act's dialog while it is under way doesn't stop it: its button goes on working, and what came of it is told there. *Tradeoff:* a member may think that Escape stopped it, until they see the button.
- Of the acts on one thing that could not be read, one sentence says so and not each. *Tradeoff:* it doesn't say which acts.
- What wasn't answered is asked again every 30 seconds, and what a screen keeps fresh every 45, not while the member types. *Tradeoff:* a colleague's change shows up to 45 seconds late.
- An act the program didn't answer is said to be uncertain, never "nothing was changed". *Tradeoff:* the member looks for themselves.
- After a lock, "Sign in as somebody else" leaves everything typed behind. *Tradeoff:* a mistaken press loses it.
- A date is shown in the team's zone; in UTC, saying so, until the team has stated one.
- Sounds are two soft tones, off to start.
- On a shared device nothing is asked before 15 minutes end the session. *Tradeoff:* what was typed is lost.

**Bob's:** how a button explains itself to a finger (choice 11), raised as `qs5jhrj4n` and answered "As recommended" on 23 December. Open: whether a screen may name an op (choice 2), `qbv6rb4k3`. He should be shown the first screens (survey, section 5).
