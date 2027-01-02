**The browser tool can be loaded in a browser: `app/browser-tool`, a new package.** With it a member gives their team the page they are looking at (`qpt20g`, `r3y9ev`; Bob's item 359). What the tool reads, takes and hands over was built already, in `tool/browser-capture`. This adds what a browser needs to run it. It carries out what items 375 (4) and 428 left, and closes the row on it in `OWED.md`.

- **What a member sees.** They press the tool on their team's own Civicsmith and keep that team. On any page they press it again, and the tool's page shows the address and title, what is taken, what is not, what it costs them, and each team they keep with its address and a button "Give this page". After that it waits for them to sign in on the team's page, passes the copy, and says what the copy left out. Where something stops it, it says why and offers to save the copy.
- **What it asks of a browser** is what the contract allowed and no more: the tab it is pressed on, running a script there, and keeping the teams' addresses on this device. It names no site, and its own pages may connect nowhere.
- **A folder for each browser,** Chrome, Edge, Firefox and Safari, by one command. Edge's names no other browser (`5xtc28`).
- **No store.** Bob, item 377: "The browser extension shouldn't be listed in the browser stores until I've confirmed that it's ready for general release." Nothing here packs, signs or sends a build. Firefox's id waits for the publisher's name.

**Decided here, each technical:**
1. *A press is good for one loading of the tool's page.* Loaded again or gone back to, it has nothing to look at. It says so by a code of its own, `not_pressed` of `CannotTake`, and nothing of a giving, since the page may have been given before. *Tradeoff:* the member presses the tool again.
2. *Each team kept has a button of its own, and only a single one stands out,* so with several a team is always picked.
3. *Four headings are added to the tool's words* (`ToolPart` of `tool/browser-capture`, and `edge/words`): "What is taken", "What is not taken", "What it costs you", "What the copy left out". The lists couldn't be told apart without them.
4. *The scripts aren't minified,* so that a store's reviewer and a member can read them. *Tradeoff:* a larger file on the device, about 120 KB.
5. *The reading of an address comes from `intake/addresses`,* where it is written. It is the same function as `intake/fetch`'s, which brought the tables of the store into the tool's page.
6. *The device's own typefaces are used,* since the tool's pages may load none.
7. *A copy counts as saved once the browser was asked to write it.* No page is told more. *Tradeoff:* a member who refuses the download gives the page again; being told would take a fourth permission.
8. *A file may be the browser's own copy.* The tool asks for it from what the browser holds where it can, so its words no longer say that the file is what the site answers now. Neither the tool nor the record can tell which of the two it was; the time stated is when it was taken from the browser.
9. *A list of teams that can't be read is not written over.* Keeping or forgetting a team then says that the change wasn't saved.
10. *The icons are drawn from the mark, white on the accent's color,* and kept as files; `tools/checks/built-files.json` holds them to their source. Its `rebuild` now leaves pictures unformatted.

**Read by the session:** "once for each press" (`r3y9ev`) covers loading the tool's page again.

**To fold, on `5xtc28`:** "The browser tool's entry point, its own pages with their words bound to codes, its icons, and a folder for each browser, from which that browser's store is given its package once `qpt20g` allows. What it reads, takes and hands over is `tool/browser-capture`'s. The build for one store names no other browser where that store forbids it." The entry now says "one package for each browser's store", and none is made yet.

**Tried, in Chromium alone,** by loading the built folder and looking at its page: keeping a team, a second team of the same name, a page and a PDF given, signing in midway, the team's page stopping, saving the copy, a page closed to tools, and the tool's page loaded again. **Not tried:** Firefox, Safari and Edge, which is owed before anyone is given it.

**Tests.** One new file: each browser is given every file its manifest and page name, and the built tool in Chromium keeps a team and gives a page. It is left to `ci`, as is `tool/browser-capture`'s suite, whose contract has a new type and a new code, and one more case in `tool.test.ts` (a list of teams that can't be read).

**Must act:** nobody. **Questions for Bob:** none. **Notices closed:** none; none was open on the package.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
