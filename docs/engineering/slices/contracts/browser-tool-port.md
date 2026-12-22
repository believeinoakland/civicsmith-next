# `tool/browser-capture`: report on the contract

22 December 2026, branch `claude/contract-browser-tool`. Mode: contract only; no implementation, nothing bound.

**Done.** The package did not exist. It has its canon entry, `s614wy` (change `cjts1w6fm`, `fold-browser-capture.json`), beside capture and fetch, implementing `qpt20g`. It is scaffolded: package file, project files, `CLAUDE.md` with its keys generated, root reference, lockfile. `contract.ts` declares every item and binds none. It is placed in `SURVEY.md` at level 1. The notes are `browser-tool.md`.

**The design in a line.** The tool copies the page into the member's own signed-in Civicsmith tab. It asks for no site, calls no server and holds no credential.

**The brief.** Steps 3 and 4 (implement, port tests) do not apply in this mode. The package's `CLAUDE.md` and `contract.ts`, to be read first, did not exist.

**Tests.** Kept 0, dropped 0, added 0, run 0. A search of the old code for a browser extension found none. For the build:
- a page with a password, a filled field, a hidden menu, a comment, a script with a key, `data-` attributes and a frame of another site: none of it in the copy, all of it counted;
- a tab that moves on, or changes its address, between `look` and `give`: `page_changed`, nothing passed;
- a window that leaves the team's origin midway; a message from any other window or origin; messages of every wrong shape, passed over;
- a website that opens `/give`: it learns nothing of whether a member is signed in;
- `give` twice; `give` before anything is shown; `give` to a team not kept;
- a piece missing, twice, out of order, or more bytes than offered; exactly 100 MiB, and one byte over;
- each function that runs in a page rebuilt from its own text, so that one closing over something fails;
- `toolManifest` for each browser holding `TOOL_PERMISSIONS` and no site;
- every refusal code; every hostile value in the device's storage.

**Checked.** The package's typecheck passes, and `biome check` is clean on what changed. `canon stale` could not run: `tools/canon` has no TypeScript installed here. The cited titles were compared with the canon by a script and match.

**A probe, not a test.** One throwaway tool was run in Chrome, outside the repository, to learn whether the handing over works without a permission for any site. It does. Firefox, Safari, Edge and a real press of the button were not tried. Whoever builds this should try them first: the notes say what changes if one fails.

**Contract changes elsewhere.** None made. Asked for, in `browser-tool.md`: `kernel/provenance`, `intake/fetch` and `intake/capture` to carry the kind of copy (`as_sent`, `as_shown`); a comment of `beginOwnBrowserFetch`; and the interface's `/give` page.

**Notices.** The package has none. No other package was changed, so no other's were taken.

**Decisions.** Choices 1 to 12 of `browser-tool.md`. Those that most deserve a second look:
- what a page hides is left out, so a folded section must be opened first (5);
- a page is a copy made by the tool, not the bytes the source sent (4);
- a team is known by its address alone, with no key pinned (3).

**Questions.**
- *Technical, `s614wy`:* the edge package that holds the tool's entry, pages, words and store packages has no canon entry. Recommended: `app/browser-tool`.
- *Technical, `qpt20g`:* the canon does not yet say what the tool asks a browser for, keeps, takes and leaves. Recommended: one rule beside `qpt20g`, by the coordinator.
- *For Bob, `qpt20g`:* in whose name the tool is published and who holds the stores' accounts. Recommended: the organization that signs releases, with two people able to reach each account.

**Not settled, and said so.** Google's current pages were not opened: this session's network does not allow `developer.chrome.com`, so the claims marked † rest on its older published source of 2023. `developer.mozilla.org` and `extensionworkshop.com` are not allowed either; the same pages were read in their own repositories. Allowing the first before the build would settle the marked claims.

**For the blind check, where a fault is likeliest:** what a hostile page can put in front of the member through `PageSeen` and `Offered`; `receiveCopy` when several windows speak at once; and `TOOL_OLDEST`, which reaches only teams that have updated.
