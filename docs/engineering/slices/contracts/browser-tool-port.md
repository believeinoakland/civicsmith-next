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

**Decisions.** Choices 1 to 17 of `browser-tool.md`. Those that most deserve a second look:
- what a page hides is left out, so a folded section must be opened first (5);
- a page is a copy made by the tool, not the bytes the source sent (4);
- a team is known by its address alone, with no key pinned (3).

**Questions.**
- *Technical, `s614wy`:* the edge package that holds the tool's entry, pages, words and store packages has no canon entry. Recommended: `app/browser-tool`.
- *Technical, `qpt20g`:* the canon does not yet say what the tool asks a browser for, keeps, takes and leaves. Recommended: one rule beside `qpt20g`, by the coordinator.
- *For Bob, `qpt20g`:* in whose name the tool is published and who holds the stores' accounts. Recommended: the organization that signs releases, with two people able to reach each account.

**Not settled, and said so.** Google's current pages were not opened: this session's network does not allow `developer.chrome.com`, so the claims marked † rest on its older published source of 2023. `developer.mozilla.org` and `extensionworkshop.com` are not allowed either; the same pages were read in their own repositories. Allowing the first before the build would settle the marked claims.

**For the blind check, where a fault is likeliest:** what a hostile page can put in front of the member through `PageSeen` and `Offered`; `receiveCopy` when several windows speak at once; and `TOOL_OLDEST`, which reaches only teams that have updated.

## Fixes

22 December 2026, from the blind check (`browser-tool-verify.md`). 25 findings: 24 fixed in full; V10 fixed in part and rejected in part.

| Id | Outcome | Why |
|---|---|---|
| V1 | fixed | `everything_shown` is now `words_shown` and `pictures_and_styles`, the second saying some may be missing. Styles are taken as worked out by the browser. The cost is in choice 4 |
| V2 | fixed | The interface signs in without leaving `/give`, or every page passed through keeps the policy. Said at `receiveCopy` too |
| V3 | fixed | The comment tells what each browser's `activeTab` allows from what the tool holds itself to |
| V4 | fixed | The promise is for web pages. A file is what the source answers now, told beforehand as the new cost `file_may_differ` |
| V5 | fixed | `team_found` is no longer a view. `found` stands beside `before` and `cannot`, so a mark never stops a giving. It is `null` for `http` |
| V6 | fixed | The tool judges the address by fetch's own reading before `before` is shown; the team's page asks `takesAddress` before any piece. What fetch owes for `http` is in the notes |
| V7 | fixed | `WAIT_LIMITS` ends every waiting; new codes `tool_silent`, `not_signed_in`, `copy_too_slow`; `onClosing`; `window_gone` promises only what can be seen; `alone` covers a window that never says `hello` |
| V8 | fixed | `ALWAYS_TAKEN`, `NEVER_TAKEN` and `GIVING_COSTS` are stated for each kind of copy; a file has `whole_file` and no `LeftOutKind` |
| V9 | fixed | The three places now say it asks only the source again, and sends the copy nowhere else |
| V10 | fixed in part | `before` shows the limit, and `largestOf` holds pictures and tables to 50 MiB. Rejected for archives: a tab does not show one, the browser downloads it, so the saved file is its only way in (`63h1kb` is kept by the upload) |
| V11 | fixed | `keepTeam`, `forgetTeam` and `saveCopy` answer codes, each with a word key; `ManifestWordKey` is in the list of words |
| V12 | fixed | Corrected for Chrome and Firefox, with both pages cited |
| V13 | fixed | `hidden` says how it is judged. Words of the background's colour, or covered, count as shown: a limit in choice 5 |
| V14 | fixed | Any part that can be typed in is a field |
| V15 | fixed | The kind is `other_origins_frames`; the page's own frames are taken by the same rules |
| V16 | fixed | `alike` says how names are compared. Look-alike letters are met by always showing the teams already kept |
| V17 | fixed | `STATED_LIMITS`, `cleanStated`, a promise for `Offered.name`, and what reads as `not_ours` |
| V18 | fixed | The notes ask provenance, fetch and capture for the stated time and what was left out, beside the kind of copy |
| V19 | fixed | Stated at `TeamWindow` and as choice 16 |
| V20 | fixed | Each `here` begins the exchange again until `have_it`; stale messages are passed over |
| V21 | fixed | The copy goes at `have_it`, once saved, at `stop`, or after an hour unused |
| V22 | fixed | Google's and Microsoft's demand for a privacy policy, with question 17; Mozilla's conditions restored |
| V23 | fixed | Tried in Chrome 159: MHTML keeps hidden text and comments, not typed fields. The claim is corrected |
| V24 | fixed | Each code is declared once, with its own comment |
| V25 | fixed | Wrapped at 120 |

**Contract changes.** All are in `tool/browser-capture`, each for the finding named above. No other package's contract uses any item of it, and no other contract was changed.
- New: `STATED_LIMITS`, `cleanStated`, `WAIT_LIMITS`, `TeamFound`, `ReceivingEnded`, `ManifestWordKey`, and named types for the codes.
- Replaced: `TOOL_LARGEST` by `largestOf`; the view `team_found` by `found`.
- Changed: the three lists by kind of copy; `LeftOutKind`, `AlwaysTaken`, `GivingCost`, `CannotTake`, `GivingStopped`; `BeforeGiving.largest`; what `lookAtPage` and `takePage` are given; three answers of `Tool`.
- Hosts: `ToolHost` gains `readAddress` and `onClosing`; `ReceivingHost` gains `takesAddress` and `after`.

**Tests.** None written or run: the mode is contract only and nothing is bound. The build adds these to the list above:
- a page whose pictures and styles are on another host: counted, its look kept (V1);
- a sign-in that loads `/give` again, before and after an offer (V2, V20);
- a file that answers other bytes; the cost shown for a file and not for a page (V4);
- a page with the mark, given to a kept team; at an `http` address; on the only team's own page (V5);
- every address `readPublicAddress` refuses gives `cannot`, with nothing asked of the source (V6);
- each side silent at every stage; the tool's page closed midway; a website that opens `/give` (V7);
- the lists for each kind of copy; `largestOf` against `CAPTURE_LIMITS` (V8, V10);
- storage and download that fail (V11);
- text transparent, of size nought, off the edge, cut to a point, covered, and of its background's colour (V13); a draft in a `contenteditable` part (V14); frames of the same and of another origin (V15);
- names alike but for case, space and characters that show nothing (V16); each limit met and passed by one; a file name with a path, a control or a reversing character (V17);
- no copy left in the page after each ending (V21).

**Probe.** MHTML was tried through Chrome's debugging interface, outside the repository.
