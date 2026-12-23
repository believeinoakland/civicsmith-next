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

`OWED.md`'s row for this package (line 124) and its citation (line 174) are done.

**Questions.** None for Bob. None on the canon.
