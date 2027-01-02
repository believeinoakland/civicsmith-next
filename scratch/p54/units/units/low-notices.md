# The open notices on the lowest packages, held against the joint

For Arch #49, 2 January 2027, by reading and counting alone: no test, type check or AI was run, and no notice was closed or raised. The 76 open notices on packages of the tiers kernel (13), foundations (26) and substrate (37), held against P1 (be8936ecb6), P2 (31b69559ed), B2 (0e01f1102d), S (1b087d2600) and 1426 (e22e2ae5ec).

| Kind | Notices |
|---|---|
| Mended by the joint | 27 |
| A contract item that others use | 28 |
| Code alone: only the package's own suite is due | 17 |
| A comment | 3 |
| Asks nothing any more | 1 |

**How the suites were counted.** "Due later" is the item's own package and every package whose lines of `beneathOf` change with the item, on B2's head. The users were read from `usesOf`, which `beneathOf` goes by, and the count was the same as by changing the item's text for all ten that were tried. Code that changes in other packages with the mend is counted only where the row says so. "In the joint anyway" is the sum of what each of B2, S and 1426 makes due, held against where it left `main`: 167 of 215 packages. The merged tree itself wasn't counted.

## What would make more than 10 suites due later

| Notice | Later | Of these not due in the joint anyway | Recommendation |
|---|---|---|---|
| `nascd1dx1` | 79 | 1 (`kernel/store`) | **Joint, for the contract alone, if Arch settles the field's form today;** not worth a day's wait |
| `n1yfy6w9a` | 79 | 1 | Only together with `nascd1dx1`, as it is the same item; by itself later |
| `n8ntse084` | 50 | 1 | Later: court orders are on hold by Bob's word |
| `nwswq7q4f` | 61 to 80 | 0 | Later: no design. Build it as an item of its own, and leave `Entity` as it is: 16 |
| `nvcdx4787` | 45 | 0 | Later, as an item of its own: 10. Two ways are still open |
| `n2wjpvba6` | 26 | 0 | Later, as a read of its own: 10 |
| `nqsh977ry` | 22 | 0 | Later: no design |
| `nnpt4s11r` | 19 | 4 | Later: where the stretches stand, and how they pass through `intake/source-parts` and `intake/text`, isn't settled |
| `nc9pcamq5` | 18 | 0 | Later, before a screen joins events. What Bo himself keeps after the joining has to be walked first, and the contract of `time` has 373 bytes left of the 500 it needs |
| `ntp0jstd3` | 14 | 0 | Later, in one opening of `time` with `nc9pcamq5`: 20 for both |
| `n1xepga2c` | 14 (34 with `Tier`) | 1 | Later: a trial with a real AI comes first |
| `ndaa5cdqj` | 13 | 2 | Later: Bob, for accounts |
| `n3xmthrxa`, `nrr5xc5x1` | at most 12 | not counted | Later: with the flow of AI work |
| `nrevdhwvp` | 11 | 0 | Later: waits for a real AI |

**On `nascd1dx1`.** What is needed is one field that may be left out on `HoldAsking` (whoever removes it says that it may tell who a source is), and the like on `LockedRemoval`, by which `slice/held-copies` keeps it out. Of the three questions that the notice leaves open, who may read the mark and the sentence in the file don't touch that form. The third does: what somebody says who removes many things at once, which is a yes for all or a list of ids.
- For: it is sure to be built before a real team takes a lawyer's file out, and nothing else of weight here costs as much later. Now it is one suite more.
- Against: nothing fills the field until then, and the contract has to say so. A wrong form costs the 79 again. The contract has 3 bytes left, so some 300 have to be won from its comments first. More packages ask by `askHoldOf` than the "twenty or so" of the notice: 47 name it in their code. Those that take the answer run again later all the same, so the field saves only the rest of the 79.
- With it, if it goes in: the words of `n8svxh29c`, and the field of `n1yfy6w9a` ("what else its words may come of", a list of ids), whose form is known.

**Seen in counting, for Arch to judge; nothing was built:** 41 packages are due on any change of an item of `kernel/store`, a new one too, since each has a file that takes its contract whole (`import * as kernelStore`); but for `edge/words` these are tests. Counted without these whole takings, `nascd1dx1` makes some 53 due in place of 78, `HeldRemoval` 2 in place of 42, and a new item none. That is the larger saving, at every later change.

## Worth taking along while their packages are open

None of these holds the joint; each would else cost one suite of its own.
- Comments: `n8y9nwfe3` (`people`) and `n2fzp5khc` (`organisations`).
- Code: `n4qnr2qc6` (`analysis`, a few lines; `nqc1my2ee` closes with it), and `n04bwzq9w` (`organisations`), if Arch gives the words.

## What may be closed

- **Now:** `ng31cwckv`.
- **Once the joint is on `main`,** the 27 that it mends. Look again at `nj1rr41cy`, `nkzcjq4c2` and `nh4n3902f` first: what is left beside them stands in `n47rpg6gh`, which says that it is to be mended before the last two are closed.
- **Without a change of its own package:** `nqc1my2ee`, with `n4qnr2qc6`.

"Mended" goes by the commits that name the notice and by a look at the code there; no mend was gone through line by line.

## Each notice

| Package | Notice | Kind | Item | Suites due later | What, and by what | Recommendation |
|---|---|---|---|---|---|---|
| `ai-jobs` | `nwjk5fnrp` | a contract item | `TableRecipe` | 2 | Not mended: a "not" given as text is dropped; a grouping that fails twice stands untold. Before the job is offered | later: one user |
| `ai-jobs` | `n0h9wmna3` | mended by the joint |  |  | S and 1426 (f35318cf86) | close with the joint |
| `ai-jobs` | `nwqfmwbyp` | mended by the joint |  |  | S and 1426 (cd0610328a) | close with the joint |
| `ai-jobs` | `nb4kv94qp` | a contract item | `RecordPaper`, or the code alone | 2 | A Word table's row as one line. Before a job that reads papers is offered | later: one user |
| `ai-jobs` | `nz1w5k4rj` | a contract item | `PaperSentence`; the columns' places from the readers (`PageText` of `formats-pdf`) | 2, about 10 with the readers | A table's heading of several lines. Form not known; goes with `nnpt4s11r` | later |
| `provider-programs` | `ndaa5cdqj` | a contract item | `GiveForm`, `ProviderPrograms` | 13 | Claude Code through three clouds. Form not known; Bob, for money and accounts (1160) | later |
| `organisations` | `n04bwzq9w` | code alone |  |  | Words to the assistant for a bound with an empty `event`; they go to Arch first. The package is open in the joint | joint if Arch has the words, else its own suite later |
| `organisations` | `n2fzp5khc` | a comment |  |  | "nobody can open but a lawyer" | joint: the package is open |
| `fleet/agent` | `n4m3khrpp` | code alone |  |  | Waits for a real AI; nothing of it stands in this package | later |
| `fleet/agent` | `n7hc53vkf` | a contract item | `instructionsFor` | 5 | Each model's own words (protocols.md). Waits for protocols | later |
| `fleet/agent` | `nqwevzw4t` | a contract item | not known | few: `agent` has 1 to 4 users an item looked at | The stronger AI, then the member (1373, 1374). No design here | later |
| `analysis-proposals` | `nyb9fd0xk` | a contract item | `AnalysisProposal`, `proposeToAnalysis` | 5 | The recipe whole as a proposal. Before the job is offered | later: few users |
| `analysis-proposals` | `nzj0zw0pn` | a contract item | with `nyb9fd0xk` | 5 | The same mend | later, with it |
| `provenance` | `nbazc03t2` | mended by the joint |  |  | B2 (94fafe3a5c) and S: a comment | close with the joint |
| `provenance` | `nms45spe3` | mended by the joint |  |  | The same | close with the joint |
| `people` | `nzm6dc9re` | mended by the joint |  |  | The new clause is built in P2 (`slice/held-copies`, `found/lawyer-file`); asks nothing here | close with the joint |
| `people` | `n8y9nwfe3` | a comment |  |  | As `n2fzp5khc` | joint: the package is open |
| `part-locks` | `nwd2vjtvn` | mended by the joint |  |  | As `nzm6dc9re` | close with the joint |
| `lawyer-file` | `n4nejmt4b` | mended by the joint |  |  | The package is built in P2 | close with the joint |
| `lawyer-file` | `ngxh50btj` | mended by the joint |  |  | The same | close with the joint |
| `lawyer-file` | `nz86qfm23` | mended by the joint |  |  | The same | close with the joint |
| `ocr-worker` | `n2kq37rra` | a contract item | `PageReading` | 8 | Scanned tables by the team's AIs too. A trial comes first; form not known | later |
| `pdf-worker` | `nnpt4s11r` | a contract item | `PageText` here and of `formats-pdf`, `PageRecord` of `found/reading` | 19 | Words struck out in a PDF read as standing. Form not settled | later, see below |
| `pdf-worker` | `n36hytd97` | a contract item | `PagesRead` | 5 | An encrypted PDF's notes and stamps aren't told | later, with `nnpt4s11r` |
| `credentials` | `nrevdhwvp` | a contract item | `ExploringRuns`, or an item beside it | 11 (6 for a new item) | Runs that no member starts: scanned tables, the look at limited papers. Waits for a real AI; form not known | later |
| `money` | `nvfsxd2z9` | mended by the joint |  |  | Both halves are met: `beneath` and the two marks in money's Find are on `main`, the sentence on Find's page comes with the joint | close with the joint |
| `money` | `nh4n3902f` | mended by the joint |  |  | B2 (89e74356b9, f5cc573aaa); what is left stands in `n47rpg6gh` | close with the joint |
| `money` | `nxwcj3xe0` | mended by the joint |  |  | B2 (47da7909f7, da03793df0) | close with the joint |
| `money` | `npy1zj6rj` | code alone |  |  | What went of a hidden table's row is told to who couldn't read the table | later: its own suite |
| `reading` | `n1xepga2c` | a contract item | `PageRecord` (`Tier` too: 34) | 14 | As `n2kq37rra`; form not known before the trial | later |
| `reading` | `nzv3fppy3` | code alone |  |  | Three small rests of 1435; the third is words | later |
| `money-sums` | `nc9fkgwnq` | a contract item | a new item of `money` | 10 | A detector's result that turned on kept words. Before any page shows a detector | later |
| `formats-pdf` | `n3hhbwka8` | code alone |  |  | Seven rests of 1435. A ticked box would want a field (`PageText`, 8); no form drawn | later |
| `entities` | `nwswq7q4f` | a contract item | `Entity`, `createEntity` | 61 to 80; 16 as a new item | Somebody entered by mistake. Design not drawn | later, see below |
| `calendar` | `n9b9ksb6t` | mended by the joint |  |  | S (a8d23860d1) | close with the joint |
| `images` | `n45rm6ksy` | code alone |  |  | Scanned tables; nothing of this package's contract is named | later |
| `images` | `n9kwmdb60` | a contract item | `cleanDocument`, `Cleaned` | 3 | A PDF's descriptions stay where a member lets them. In no landing, by Arch's word | later: two users |
| `jurisdictions` | `n83s5dtva` | mended by the joint |  |  | P1, in `slice/filings` (eb85327663, e3dc3ec0d0) | close with the joint |
| `jurisdictions` | `ng976mh7s` | code alone |  |  | `contactFinder` finds more; its type stays. With landing 2 of contact-details.md, on purpose | later |
| `authority` | `nbdjf6v51` | mended by the joint |  |  | S (79bd72e191, e4cf0d4178) | close with the joint |
| `work` | `nd8q50g4p` | a contract item | not known | not told | Poor pages by AIs of two makers. Waits for a real AI; nothing here is named | later |
| `analysis` | `nk11dd1v5` | code alone |  |  | The duty's half is in B2 (c995cbe801). Left: the uses of a power, and the recipes, whose names stand in the contract already | stays open |
| `analysis` | `nqsh977ry` | a contract item | `InputRef` | 22 | A count over passages, days between two papers. Design not drawn | later, see below |
| `analysis` | `naw5txw8v` | mended by the joint |  |  | B2 (16385fc38b) | close with the joint |
| `analysis` | `nhfsbtkzf` | code alone |  |  | What was made by a table's figure before a member could read the table. `factSeenSince` comes with B2. Before a page offers a binding | later |
| `analysis` | `nz5nm8x03` | mended by the joint |  |  | B2 (9a5f4c785e) | close with the joint |
| `analysis` | `n4qnr2qc6` | code alone |  |  | `normEvents` isn't asked in `src/stated.ts` yet. A few lines; the package is open in the joint | joint if somebody is at it, else its own suite later |
| `analysis` | `nqmy24r91` | code alone |  |  | One case is left: a rule recorded only after the joining. Before a screen joins events | later |
| `analysis` | `ng65nex4d` | mended by the joint |  |  | B2 (a25e28a1d5, b86e3abf80) | close with the joint |
| `store` | `n6ewrae5m` | mended by the joint |  |  | As `nzm6dc9re` | close with the joint |
| `store` | `n8ntse084` | a contract item | `HeldRemoval` | 50 | Who is told of a destroyed copy. Court orders are on hold (727, 731) | later, see below |
| `store` | `n1yfy6w9a` | a contract item | `HoldAsking`, `askHoldOf` | 79 | What else a locked copy's words come of. Waits with `n8ntse084`; rare | see below |
| `store` | `ng31cwckv` | asks nothing |  |  | Built with 1392; `n8svxh29c` carries the one comment left | close now |
| `store` | `n8svxh29c` | a comment |  |  | 4 bytes fewer | with `nascd1dx1`, if that opens the contract; never alone |
| `store` | `nascd1dx1` | a contract item | `HoldAsking`, `LockedRemoval` | 79 | Whether what is removed tells who a source is. Before a real team takes a lawyer's file out | joint, on a condition: see below |
| `obligations` | `nj1rr41cy` | mended by the joint |  |  | B2 (6e12c3872e and after) | close with the joint |
| `obligations` | `nkzcjq4c2` | mended by the joint |  |  | B2 (663f803c69, f5cc573aaa, 89e74356b9) | close with the joint |
| `obligations` | `n2wjpvba6` | a contract item | `Transition`, or a new item | 26, or 10 | A change made by a match to an exception says `source_changed` | later, as a new item |
| `obligations` | `nwpcf7zfx` | mended by the joint |  |  | B2 (6e12c3872e) | close with the joint |
| `obligations` | `npk9ks2en` | mended by the joint |  |  | B2: the duty's page asks `inForceAt` beside the duty (`ui/subjects`, src/due-limits.ts), so no item changes | close with the joint |
| `obligations` | `n47rpg6gh` | code alone |  |  | The first part is in B2; the second's 1 to 3 are left, in src/transitions.ts and src/condition-read.ts | stays open, for those |
| `norms` | `nkxdyawpv` | mended by the joint |  |  | 1418, and B2 (9a5f4c785e) | close with the joint |
| `norms` | `nqc1my2ee` | code alone |  |  | Asks nothing of `norms` any more; closes with `n4qnr2qc6` | close with that |
| `norms` | `nzjx277ar` | mended by the joint |  |  | B2 (9d33b40933, 4ce3aa0cf1) | close with the joint |
| `norms` | `nvcdx4787` | a contract item | `Norm` of `norm-forms`, or a new item | 45, or 10 | A member confirms a limit against the page. It comes with B2. Two ways are open | later, as a new item |
| `time` | `ngmcxzp3d` | code alone |  |  | The step that purges keeps the limits first. No package purges | later |
| `time` | `ntp0jstd3` | a contract item | `splitEvent` | 14 | A split that names the first paper is refused: one code more. No screen splits | later, see below |
| `time` | `nc33tqa2x` | code alone |  |  | A postponed event with a new day. 200 lines; its full form isn't settled | later |
| `time` | `nw8en5kxb` | mended by the joint |  |  | P1 (`eventLost`, 527d6ba3b8 and after) | close with the joint |
| `time` | `nz8gydgav` | code alone |  |  | Order within a day by the id that is told. Before a screen joins events | later |
| `time` | `nc9pcamq5` | a contract item | a new item, and a line in eight packages | 18 | What was kept by an id since its joining. Before a screen joins events | later, see below |
| `ai-gate` | `n3xmthrxa` | a contract item | `Item`, `Run`, `nextTurn` | at most 12 | The gate asks through the exchange. Goes with the flow of AI work | later |
| `ai-gate` | `nrr5xc5x1` | a contract item | the same | at most 12 | The same mend | later, with it |
| `ai-gate` | `ns711nf6g` | code alone |  |  | Waits for the gate, and for Bob's answer once an item meets it | later |
| `members` | `n03m4ys80` | mended by the joint |  |  | P2: a comment; the rest is `n7npm5nqk` | close with the joint |
| `members` | `n7npm5nqk` | a contract item | `expungeMemberWords` | 8 | The refusal tells of a hold. Before a page offers the act | later: few users |
