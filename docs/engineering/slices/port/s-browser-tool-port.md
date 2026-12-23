# `tool/browser-capture`: the code

23 December 2026, branch `claude/s-browser-tool`. Contract: `contract.ts`; choices: [`../contracts/browser-tool.md`](../contracts/browser-tool.md).

**Done.** Every item of the contract is bound: the manifest for each browser, the three functions that run in the page, the tool for one press, the receiving side, and the one reading of what they say. The copy's facts (`CopyStated`) and the address as `judgeOwnBrowserAddress` answers it are joined to what the team's page is given. The tool goes to no store (item 377).

**Tried in Chromium** (Chrome for Testing 159), installed by its own manifest and pressed by its button: `activeTab` alone is enough to read a page and a PDF and to hand both over. **Not tried: Firefox, Safari, Edge.** Firefox and Edge aren't installed here, and Safari runs on no Linux.

**Tests.** Ported 0, dropped 0: the old code has no browser tool. Added 76, in six files. `page.test.ts` and `pressed.test.ts` run in Chromium, the rest in plain Node. No test runs in workerd: nothing of the package runs in Workers.

**Contract changes.** No package's contract or code uses any item of it, so there is no user to tell.

| Item | Change | Why |
|---|---|---|
| `ReceivingHost.takesAddress` | answers `OwnBrowserAddress`, not `true` | so that `judgeOwnBrowserAddress` binds to it, and the page files the address as fetch takes it |
| `CopyReceived.address`, `.stated` | new | what filing passes to `beginOwnBrowserFetch` and to capture's `copy` |
| `ReceivingEnded` | new `address_not_judged` | asking the team's server can fail or hang; no code said so |
| `ReceivingEnded` | new `you_stopped` (`YouStopped`, now shared) | `Receiving.stop` ended with no code to show |
| `GivingCost` | new `connection_unprotected`, shown for an `http` address | fetch takes `http` now, and `f79d4s` has it said; the contract's notes foresaw it. It has a word key by itself |
| `PRESSED_FILE` | new | the manifest has to name one script of the entry's |
| `PageGone` | also a page that answers nothing | no waiting is without an end |

**Notices taken,** to close with the pull request: `n7t6c7r2p` (`qpt20g`, in no store until Bob confirms: nothing here lists it) and `np0s38ctb` (`r3y9ev`, now in the package's keys and cited where its text is met).

**Decisions,** each technical, with its tradeoff:
1. *A picture's `alt` is taken only where the browser shows it in the picture's place.* It is otherwise text the member did not see. *Cost:* a copy says less to a screen reader.
2. *Fonts are not taken,* and are counted in `parts_unread`. *Cost:* the copy's letters may differ, and a page with fonts of its own always counts some.
3. *A part counts once however much it held;* a picture once however often it is shown. *Cost:* the counts say how many places, not how much.
4. *Text cut off in the middle is taken word by word, and a cut word letter by letter,* as far as it shows. A line of which more than one pixel shows counts as shown.
5. *A page whose window can't be scrolled is taken only as far as it shows,* as the contract's "where no scrolling reaches" has it. *Cost:* with a notice open that locks the page, the member closes it first or gets one screen.
6. *An element with the role of a text box, search box, combo box or spin button counts as a field,* as does one with an `EditContext`. *Limit:* an editor that draws its text as plain elements or on a canvas, and takes typing elsewhere, can't be told from words shown. Such a draft would be taken.
7. *Words made by a style (`::before`) are taken by their styles alone,* since no browser says where they stand; counters are counted as unread.
8. *A clipping shape is read in its common forms* (`inset`, `circle` or `ellipse` of nought, `polygon`); any other counts as shown.
9. *Pictures get 30 seconds each and five minutes in all,* six at a time, then count as unread, so no slow host costs the member the copy.
10. *The copy carries a policy that lets it run nothing and ask nobody for anything.*
11. *Versions follow Chrome's rule* (no number over 65,535, not all noughts), the narrowest. `TOOL_OLDEST` is `0.1` and the one protocol is 1.
12. *A drawing (`image/svg+xml`) may be 100 MiB,* since capture reads it as text; other pictures 50.
13. *The team's window is asked each second whether it is closed.*
14. *The package compiles with the browser's types,* for the page's functions. *Cost:* the compiler no longer stops the other files from reaching past their host.
15. *The manifest names no Firefox add-on id.* Mozilla asks for one before it signs, and it can never change, so it waits for the publisher's name (item 377).

**Measured:** 85,000 elements in 9 s on this shared machine. `found/formats` reads a copy as HTML, paragraph by paragraph (looked at by hand).

**Owed by others:**

| Who | What |
|---|---|
| `app/browser-tool` | `pressed.js`, the page, `__MSG_tool_name__` and `__MSG_tool_description__` in `_locales/en`, icons, and Firefox's id. It gives `inPage` one document (`documentIds` in Chrome), bundles without `keepNames`, and binds the tool's words, `cost.connection_unprotected` among them |
| `ui/shell`, `ui/screens` | the `/give` page: `takesAddress` from `judgeOwnBrowserAddress`; filing from `CopyReceived.address` and `.stated`; words for `address_not_judged` and `you_stopped` |
| Trials | Firefox, Safari and Edge, before anything is given out |

`OWED.md`'s row for this package and its citation are done, and taken out.

**Questions.** None for Bob. None on the canon.

## Fixes

23 December 2026, from the blind verification ([`s-browser-tool-verify.md`](s-browser-tool-verify.md)). 20 findings: 20 fixed, 0 rejected, with limits stated at V9 to V12. Each fault of behavior has a test of the input the verifier found it by. Fifteen tests are new, and the lists of what is shown, hidden and typed in are longer.

| Id | Outcome | Why, and how |
|---|---|---|
| V1 | fixed | Readers of HTML's own properties are asked of HTML elements alone. One of another namespace has no meaning, whatever its name |
| V2 | fixed | An element's own sizes are scaled to the window's pixels (`scaleOf`). In something rotated or mirrored, a scrolled part counts as reachable whole |
| V3 | fixed | Where a part begins is read from its writing mode, direction and flexible layout (`backIn`), or from its scrolling where that tells. A page whose `body` runs right to left had the same fault |
| V4 | fixed | `will-change`, `contain`, `content-visibility` and `preserve-3d` count too (`holdsPlaced`) |
| V5 | fixed | The style is read, and `role` as a list. Any field's role in the list makes it a field. *Cost:* a rare part so marked that isn't one is emptied |
| V6 | fixed | A picture is counted by how often it stands in the finished text |
| V7 | fixed | A formula goes through the same judging as any other part. HTML in it is kept, within `mtext`, and its attributes of shape with it |
| V8 | fixed | Repeated words are judged where the `use` puts them, with the visibility it passes on. The original counts as hidden only if none of its words were taken or judged elsewhere |
| V9 | fixed, with a limit | The tool asks for no lazy picture that hasn't loaded, for none in a part the browser put off, and for one alone of an `image-set`; the rest count in `parts_unread`. *Limit, probed:* in Chromium, reading the styles of a part put off by `content-visibility` makes the browser itself ask for its pictures. Not reading it would lose words the page shows. The contract's cost now says so |
| V10 | fixed, with a limit | `path()`, sums in `calc()`, circles by place, clear masks, turned backs, generated words moved off the page, and lines of which less than a quarter shows. The contract names what still can't be judged: a clip or mask drawn elsewhere in the page, other forms of clip, and generated words that a box cuts off |
| V11 | fixed | No fixed depth: where the browser's stack ends, that part is left and counted once. In Chromium 700 levels are copied and markup reaches 512. At 1,800 Chromium itself no longer lays the page out, before the tool runs |
| V12 | fixed, with a limit | A text is measured by halves: 2 MB cut off takes 0.3 s, and the verifier's 6,000 lines 0.06 s. *Limit:* where every line is cut at its side the time still grows with the square (4,000 lines, 7 s), so after 30 s in all the rest is left out and told in `parts_unread` |
| V13 | fixed | What styles and drawings name is written at the end of the copy, wherever it is named |
| V14 | fixed | The pieces passed are kept, and `have_it` counts only once all were. `passed` tells their sum |
| V15 | fixed | When the unused hour ends, the giving ends as `not_signed_in`, with nothing to save |
| V16 | fixed | `as_shown` is read only of HTML, and `as_sent` never of a web page. An offer of another release than the one greeted ends as `not_as_offered` |
| V17 | fixed in the contract | Confirmed in Mozilla's own published source (`extension-workshop`, "Extensions and the add-on ID"): a tool of manifest version 3 must have an id before it is submitted. It is the publisher's to choose (item 377), so the contract now says that `app/browser-tool` adds it |
| V18 | fixed | Each promise named has its test. The limits on pictures are shown with the page's timer run a hundred times faster, and the installed tool binds fetch's own `readPublicAddress` |
| V19 | fixed | The test imports `readPublicAddress` from `intake/fetch`'s contract, which bundles for a browser |
| V20 | fixed | One `GIVE_PATH`, in `src/stated.ts`, bound by the contract |

**Contract changes.** No package's contract or code uses any item of this one (`grep packages/*/*/contract.ts`), so there is no user to tell.

| Item | Change | Why |
|---|---|---|
| `GIVE_PATH` | type stated as `"/give"` and bound; same value | V20 |
| `LeftOutKind.hidden`, `takePage` | comments: which clips are judged, and what counts as shown | V10 |
| `LeftOutKind.parts_unread` | comment: also a picture the browser had not asked for, and what lies too deep or takes too long | V9, V11, V12 |
| `GivingCost.source_may_be_asked_again` | comment: the browser may ask for what it had put off, of whichever host the page names | V9 |
| `ReceivingEnded.not_as_offered`, `NotOurs` | comments: another release than the one greeted; a kind that doesn't fit its type | V16 |
| `toolManifest` | comment: Firefox's id is added by `app/browser-tool` | V17 |

**Changed of the decisions above:** 4 (a quarter of a line's height has to show, not one pixel), 6 (more roles, and the style), 7 and 8 (more is judged).

**Owed by others, added:** `app/browser-tool` words `cost.source_may_be_asked_again` so that it also says that the page's pictures further down may be asked for, of the hosts they are on.

**Possible questions for Bob.** None.

## On landing

23 December 2026. `main` was merged in without conflict and the whole tree type-checks. `main` had changed neither this package nor `intake/fetch` or `intake/capture`, so no test was run again here; `ci` runs them.

**Tried in a real browser:** Chromium alone (Chrome for Testing 159), with the package's own test entry, not the finished tool, which isn't built. Installed by its own manifest and pressed by its toolbar button, it read a page and a PDF and handed both to a team's page served by the test. **Never tried:** Firefox, Safari, Edge, any phone, and a real team's page.

**What `app/browser-tool` still needs.** The package doesn't exist yet. It holds:
- `pressed.js`, the one script the manifest names (`PRESSED_FILE`), which binds `ToolHost` to the browser and `intake/fetch`'s `readPublicAddress`, and gives `inPage` one document (`documentIds` in Chrome);
- the tool's own page, with every word the contract names, `cost.connection_unprotected` and the wider `cost.source_may_be_asked_again` among them;
- `_locales/en` with `tool_name` and `tool_description`, and the icons;
- a build for each browser, bundled without `keepNames`, since functions handed to a page must stand alone;
- Firefox's add-on id, which can never change and waits for the publisher's name (item 377);
- the trials in Firefox, Safari and Edge, before anyone is given it.

A member can't use the tool until that and the `/give` page (`ui/shell`, `ui/screens`) are built. The saved file serves until then.

**Notices.** `n7t6c7r2p` and `np0s38ctb` were read: both are met by the code as it stands, and close with this pull request.

**Questions for Bob:** none. **For the coordinator:** none.

## Text for harvest map §6

> **The browser tool, as built** (23 December 2026, decided by the session under Bob's delegation, items 208 and 243; `../../engineering/slices/port/s-browser-tool-port.md`, which holds every other point with its tradeoff). Tried in Chromium alone; it can't be used until `app/browser-tool` and the `/give` page are built. (a) *What counts as shown is judged by the page's layout, and what can't be judged is counted as unread.* *Tradeoff:* a few rare forms of clipping are taken as shown. (b) *Whatever says it is a field is emptied,* drafts included. *Tradeoff:* an editor that draws its text as plain words can't be told from the page, so such a draft would be taken. That "fields" (`r3y9ev`) covers drafts is the session's reading. (c) *A picture's description is taken only where the browser shows it.* *Tradeoff:* the copy says less to a screen reader. (d) *Fonts are not taken; slow or unloaded pictures are left out, and counted.* *Tradeoff:* a copy may look different from the page. (e) *A page locked behind a notice is taken only as far as it shows.* *Tradeoff:* the member closes the notice first. (f) *The copy can run nothing and ask nobody for anything.* (g) *An `http` page may be given, and the member is told first that the connection was unprotected.* (h) *Firefox's id is left to the publisher,* since it can never change.
