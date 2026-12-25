# The discussion session: handoff

As of 25 December 2026, 13:18 UTC, kept by Arch #12. One page, replaced whole each time. How the session works stands in [`DISCUSSION.md`](DISCUSSION.md); where the port stands, in [`HANDOFF.md`](HANDOFF.md).

## Where things stand

- **Building** is by the standard workflow alone. Every package over 100 KB of contract is split, and split again if its build compacts (528, 529), in 14 waves: [`splits/ORDER.md`](../engineering/slices/splits/ORDER.md). Bob gave his word for wave 2 and hasn't been asked wave by wave since; he was told that each wave starts when the one before it is ready, unless he says otherwise. Which jobs run and which wait is in [`HANDOFF.md`](HANDOFF.md).
- **Waves 1 to 3** have all their code on `main`.
- **Wave 4,** contracts folded. All the code of the families of `substrate/organisations` (611, item [658](rulings/658.md)) and `substrate/norms` is on `main`. So is all of capture's family: `intake/captured-files` and the jobs for its users (592, item [649](rulings/649.md)), and `intake/capture`, `gathering`, `review` and `withholding`, written anew (667, item [694](rulings/694.md)).
- **Waves 5, 6 and 7,** contracts folded; of their pieces `found/part-locks` and `intake/file-safety`'s part of wave 6 (599, item [654](rulings/654.md)) have their code, and so has the family of `substrate/analysis` (648, item [680](rulings/680.md)). The users of wave 5 are done; of wave 6's, the starts (616, item [662](rulings/662.md)) and `slice/content`, `slice/contradiction` and `slice/inquiry` (621, item [665](rulings/665.md)) as well as `slice/find`, `slice/following` and `slice/operations` (631, item [673](rulings/673.md)), are on `main`, and so are the test worlds of `slice/docket`, `import`, `case-drafts`, `steps` and `standing` (635, item [675](rulings/675.md)), the last job before wave 6's landing. In wave 7, the users of `slice/operations` take the handle of `slice/standing-acts`, and tests start its family by one starter (661, item [688](rulings/688.md)). `intake/source-parts` (`p3j3mz`) has no folder yet. Four points aren't folded, each held by a question or a ruling:
  - `2r71bh` and `dd3db8` weren't reworded: `qkfafhpsp`.
  - What an owner said of the numbers in a copy put back: the words for `x6f6q1` and `jc4gqp` stand in `port/owed/w5-publication.md`, on the branch `claude/w5-publication` until it merges, and wait for `qpbfggyy6`.
  - `j3d8gp`: `q945n7yqb`. And the sentence for `j69h1r`, that words that may name who gave something travel unlocked in a complete copy, is at odds with item [556](rulings/556.md) (3); until `qs50tj6m6` is answered, the class `complete_copy_only` isn't built.
  - The sentence for `5d3t3q`, that the addresses in the log of looks go where all of a standing act is expunged: it narrows item [558](rulings/558.md) (c), and waits for `qm0f8pp6d` and `qny0exanm`.
- **Wave 8,** both families' contracts on `main` and folded; of the code only `found/row-changes` (622 and 630, items [666](rulings/666.md) and [672](rulings/672.md)). Done before the rest: what Find says of a flag's expunged note (636, item [676](rulings/676.md)), and the starts of `slice/question-reading` and `slice/citing` (638, item [677](rulings/677.md)), whose users in `slice/contradiction` and `slice/import` take their handles (649, item [681](rulings/681.md)), and one starter for the tests of `slice/following`'s family (663, item [690](rulings/690.md)). `slice/following`'s (586, item [634](rulings/634.md); `cg4hb0qk8`) is four pieces, with the new foundation `found/row-changes` (`k4j3ry`). `slice/inquiry`'s (591, item [640](rulings/640.md); `cmxddat6x`, 593) is four too: `slice/inquiry`, `slice/question-reading`, `slice/citing` and beneath them the new `slice/question-keeping` (`hsvq7f`). `slice/question-keeping` has no folder yet. What the code waits for is in `port/owed/w8-following-contracts.md` and `w8-inquiry-contracts.md`.
- **Wave 9,** the contracts of all four families on `main` and folded; of the code only the start of `slice/contradiction-acts` and one starter for the tests of its family (652, item [685](rulings/685.md)). No other new package has a folder yet. What the code waits for is in `port/owed/w9-*-contracts.md`.
  - `slice/case-drafts` and `slice/review-copies` (602, item [644](rulings/644.md); `cq2kc0mjf`).
  - `slice/contradiction` and `slice/contradiction-acts` (603, item [645](rulings/645.md); `cg9fx6q8k`).
  - `slice/registers` and `slice/register-imports`, with the new foundation `found/register-files` (`epffy2`) (604, item [646](rulings/646.md); `c01x1z2ja`).
  - `slice/import`, `slice/import-arrivals`, `slice/import-lens` and beneath them the new `slice/import-keeping` (`353q5p`) (605, item [647](rulings/647.md); `cfwrbn23h`). `pvj60k` isn't reworded: it waits for `qb8436jb9` and `qd8st048v`.
- **Wave 10,** the contracts of `slice/docket`, `slice/docket-inbox` and `slice/docket-signing` on `main` (626, item [661](rulings/661.md)); **the canon isn't folded, on purpose:** it says that there is one docket package for as long as `main` has one. Two folds are ready in `docs/canon-index/population/rulings/`, tried on a copy of the canon in memory:
  - `fold-529-w10-docket-1-inbox-WAITS.json`, right before the pull request that makes `slice/docket-inbox`, the one that moves its users (the page's first of two).
  - `fold-529-w10-docket-2-pieces-WAITS.json`, right before the three pieces land. It retires `71d1gb` and `399deg`. First check that `399deg` still stands: where wave 5's landing retired it, take that op out.
  - *To apply either:* `canon fold <file> --as architect --by "<session>"`; on the landing's branch `canon package-keys <folder>` for each docket package it has; rename the file without `-WAITS`; record the fold's id and the new keys in the next item. `wp95fe` is publication's to narrow. `slice/docket-signing` gets a new key: a fold can't bring the retired `7j5xwa` back.
- **Wave 11,** the contracts of `slice/understanding`, `slice/reevaluation` (`we8618`) and `slice/aspirations` (`h8rsqy`) on `main` and folded (625, item [660](rulings/660.md); `cwfawj4b0`); of the code only what it reads of `substrate/obligations`, `calendar` and `money` (660, item [687](rulings/687.md)). Neither new package has a folder yet. `pvj60k` isn't reworded, as in wave 9.
- **Wave 12,** the contracts of `slice/projects`, `slice/project-stances` (`9hk1d7`) and `slice/project-journal` (`a0xz54`) on `main` and folded (637, item [674](rulings/674.md); `cv8v5801m`); none of the code. Neither new package has a folder yet. What the code waits for is in `port/owed/w12-projects-contracts.md`. `8q1yq0` isn't reworded: it waits for `q45jh8qfz`.
- **Wave 13,** the contracts of `slice/case-preparation`, `slice/case-evidence` (`54g6gd`) and `slice/case-checks` (`1jgapv`) on `main` and folded (643, item [678](rulings/678.md); `c2g5c6cdq`); none of the code. Neither new package has a folder yet. First come three reads beneath: `tiesMark`, `standingMark` and `originsMark`. What else the code waits for is in `port/owed/w13-case-preparation-contracts.md`.
- **Wave 14,** the contracts of `slice/action`, `slice/action-keeping` (`tcra4d`), `slice/litigation-holds` (`6pgw5k`) and `slice/action-dates` (`3gmqax`) on `main` and folded (644, item [679](rulings/679.md); `cn509yswz`); none of the code. No new package has a folder yet. `slice/determinations` comes first; what else the code waits for is in `port/owed/w14-action-contracts.md`. `zvg7vw` and `0ww3af` aren't reworded: they wait for `qp7mzrje5` and `qg9sc2vbh`. `8tgk19` is retired with the code of `slice/litigation-holds`.
- **The six packages outside the waves,** each under 100 KB on `main` and without code; which contracts are being written, and in what order the code comes, is in `HANDOFF.md`:
  - *Beneath them:* what `slice/steps` and `slice/guides` owed is built (651, item [684](rulings/684.md)).
  - `slice/case-signing`: contract on paper and folded (653, item [682](rulings/682.md); `czw8y2k7j`), one package still.
  - `slice/determinations`: contracts on paper and folded, cut in two, with `slice/success-records` (`x7pw23`) above it (654, item [683](rulings/683.md); `cqt432fa9`). The cut is before Bob, `qm1wzm2jx`: should he decide otherwise, the fold is drawn anew. The new package has no folder yet.
  - `slice/escalation`: contract on paper and folded (659, item [686](rulings/686.md); `cxv5x4vhv`), one package still.
  - `slice/filings`: contracts on paper and folded, cut in two, with `slice/counsel-packets` (`1x7a5m`) above it (662, item [689](rulings/689.md); `cbq3ca3f6`). The cut is before Bob, `qwvjn97v8`: should he decide otherwise, the fold is drawn anew. The new package has no folder yet.
  - `slice/plans`: contracts on paper and folded, cut in two, with `slice/plan-replies` (`m64f5s`) above it (665, item [692](rulings/692.md); `c5gehnfen`). The cut is before Bob, `q8gesdqj9`, as above. The new package has no folder yet.
  - `slice/assistant`: contracts on paper, cut in four, with `slice/answer-check`, `slice/run-kinds` and `slice/run-web` beneath it (670, item [695](rulings/695.md)); **not folded yet:** the words are in `port/owed/six-assistant-contracts.md`. The cut is before Bob, `qvh9kvwwa`.
- **Six more folds wait,** for Bob's answers and not for code, in `docs/canon-index/population/rulings/`; none was tried. Apply each only if he agrees as recommended, and first read the entry again, since a fold sets its whole text:
  - `fold-683-norm-moved-WAITS.json`, for `e2accy`: `q6nvarze9` and `qngg4eeww`, both. Its title changes, so the lines that cite it change too.
  - `fold-686-one-judgment-WAITS.json`, for `jd70fs`: `q4s27xpmw`.
  - `fold-686-ending-told-WAITS.json`, for `62dj9f`: `q0qa8n273`, options 1 or 2.
  - `fold-689-approve-unseen-WAITS.json`, for `vfprv3`: `q5w09mp0n`.
  - `fold-689-template-purpose-WAITS.json`, for `mnvwe4`: `qg9pw6yc9`.
  - `fold-692-phase-start-WAITS.json`, for `ztvdcy`: `qc5c2wp2h`.
- **For the porting session to mend in the paper of `slice/plans`:** a matter whose escalation ended as restored is offered recognition (`StandingOffer`), also where its own rule was never broken and only another's breach was put right (`qk0f223vx`). By item [598](rulings/598.md) (b) that is never counted or shown as put right.
- **Every wave's contracts are on paper,** and every fold for them is applied but the two of the docket (wave 10) and the assistant's. What is left of the split packages is code. `intake/file-safety` is drawn in three (642, `splits/file-safety.md`), and nothing is built from it until Bob has answered `qy191a3bt`.
- **Known flaws:** [`port/faults-now.md`](../engineering/slices/port/faults-now.md), each with its notice (531 to 533).
- **Folding for the port:** the porting session, since 25 December, 04:50 UTC, Port #16 (`session_01RAN5ekKRevu9zWPZcPXaUn`), tells the discussion session when a family's contracts are on `main`; one worker folds it by the words in `port/owed/w<N>-*-contracts.md` or `six-*-contracts.md` (they win over `splits/wave<N>-canon.md`), one fold a family, before its first piece lands. The folds of waves 12 to 14 and of the five of the six are the model: `docs/canon-index/population/rulings/fold-529-*`. Left to fold are the contracts of `slice/assistant`, which are on `main`, the docket's two that wait, and `intake/file-safety`, should Bob agree to its split. The keys a page gives are compared with those its papers cite before a fold. The same worker numbers the units' decisions from their pull requests' descriptions.

## To do first

1. Look for newer answers: `canon questions answered`, by the time of the answer, against the items. The last recorded are of 25 December, 04:53 UTC (items [606](rulings/606.md) and [607](rulings/607.md)). Some 15 older ones there were judged on 24 December to need nothing.
2. Next free item: 696. The decisions of every porting pull request merged up to 670 are numbered (581, 607, 610, 618, 642 and 655 hold none). 569 is kept for the answer to `qd8st048v`. This session gives the numbers out.

## With Bob

- **Open questions in the viewer.** He finds one by what it asks, not by its key. An item named here rests on the question, and his answer governs.
  - `q85w3kpdt`: an older file of a public register, brought in after a newer one, is refused (item [646](rulings/646.md))
  - `qny0exanm`: may one member remove all of a follow for good, and who is told (item [634](rulings/634.md) (3))
  - `q6nvarze9`: what a judgment reads when its rule turns out not to have applied that day (item [683](rulings/683.md) (2))
  - `qc5c2wp2h`: when a plan's phase starts, if nobody says (item [692](rulings/692.md))
  - `q3nxh09s0`: which notes about a document's text a member sees when nothing is missing
  - `q7tgj9am9`: a response taken back after it was listed on the docket (item [661](rulings/661.md))
  - `q21epqkh7`: may a member take out of a stage what another put there
  - `qd8st048v`: are members told when a document is removed from an edition their work cites (item 569, kept for it)
  - `qavfr7w14`: who is told that something about a person was removed for good, and where (item [591](rulings/591.md) (4))
  - `qkxjbs7xa`: what becomes of an office a member named when an administrator corrects it (item [591](rulings/591.md) (3))
  - `qf4q7t6zg`: what a day is called that a report recommends (items [611](rulings/611.md), [621](rulings/621.md))
  - `q9v5vr4zg`: when what must be destroyed is in the edition's own words (item [606](rulings/606.md))
  - `qkfafhpsp`: may a spreadsheet be accepted that our engine found to differ or couldn't work out (item [609](rulings/609.md) (2))
  - `qpbfggyy6`: what may be done with a published case, and what readers see, after an older copy is put back (item [616](rulings/616.md) (8))
  - `qmxtm1q7x`: is a source still known by their secret after a team moves (item [618](rulings/618.md))
  - `qkrdzdmzv`: does a team's copy carry files still waiting in the inbox (item [618](rulings/618.md))
  - `q945n7yqb`: does the warning about missing withdrawals ever end (item [618](rulings/618.md))
  - `qs50tj6m6`: in a complete copy, are words that may name who gave something locked too (item [618](rulings/618.md))
  - `q5n1hj04j`: may a member confirm a passage of which only a part was read (item [623](rulings/623.md) (6))
  - `q1fxfsd33`: may a page's history name who limited a document that its members can't see (item [631](rulings/631.md))
  - `qm0f8pp6d`: may one member remove all of a watch, a request or a sweep, and who is told (item [624](rulings/624.md) (3))
  - `qe65e259h`: is somebody told that a project they can't see relies on a watch (item [634](rulings/634.md) (4))
  - `q0pxqcr2b`: may a question that another question rests on be set aside for now (item [640](rulings/640.md) (2))
  - `qx8tc345z`: may a private question be opened to the team while a rejected account rests on a question the team can't see (item [640](rulings/640.md) (3))
  - `qemvg2wn7`: what does a reader outside see of a telephone number or a street address in a draft's sentence (item [644](rulings/644.md) (3))
  - `q8x8b8y9a`: what does a reader outside see of a draft's sentences that rest on what may be shown no more (item [644](rulings/644.md) (4))
  - `q7gmvh76n`: is an older file of a register stopped though only a hidden project had read the register since (item [646](rulings/646.md) (2))
  - `q8275w0p9`: is a public source's entry taken again once a member removed for good what came of it (item [658](rulings/658.md) (1))
  - `qymjc1j19`: may a match between a document in hand and a posted copy be taken back (item [694](rulings/694.md))
  - `qy0j95h3k`: does a signed note that is only the address of a paid result stay whole when the address is cut (item [691](rulings/691.md))
  - `qb8436jb9`: are members whose work rests on another team's case told when a document is deleted from it, or withheld by an order (items [647](rulings/647.md) (3) and [660](rulings/660.md) (1))
  - `q1fqc0dp9`: may the web archive be asked what else it lists beside a document, without naming any member (item [663](rulings/663.md) (2))
  - `qe286610v`: what may be kept of a removed link between a source and a person, so that an older copy doesn't bring it back (item [670](rulings/670.md) (2))
  - `qvhv3ar27`: how somebody who responded to a published case takes it back before it is listed (item [661](rulings/661.md) (3))
  - `qr39crbmr`: may any member who may change a duty take back a quoted answer of an office (item [671](rulings/671.md))
  - `qy191a3bt`: may the package that decides whether a captured file is safe to use be divided in three, as drawn (642)
  - `qp7mzrje5`: when a reply prompted a litigation hold, how much of the action that holds the reply is kept too (item [679](rulings/679.md) (8))
  - `qg9sc2vbh`: does releasing a litigation hold ask for the member's password again (item [679](rulings/679.md) (8))
  - `q1kgew5dq`: may a member take off a step what another member added to it (item [684](rulings/684.md) (5))
  - `qrk9qxynb`: is a very large case published only while its signer keeps Civicsmith open or comes back within 24 hours (item [682](rulings/682.md) (6))
  - `qm1wzm2jx`: may the package that judges an act against a rule be divided in two, as drawn (item [683](rulings/683.md) (1))
  - `qngg4eeww`: does a judgment that the office complied read "undetermined" too when its rule turns out not to have applied (item [683](rulings/683.md))
  - `q05mpyjet`: what becomes of the harm recorded once a new judgment finds the rule kept (item [683](rulings/683.md) (4))
  - `qczjnxtbn`: can the next edition still say that harm was put right after such a new judgment (item [683](rulings/683.md))
  - `q45jh8qfz`: is work that only a project's members may see brought into a project begun from it (item [674](rulings/674.md) (11))
  - `q0qa8n273`: how much a published case tells when an escalation ended because there was no breach (item [686](rulings/686.md))
  - `qk0f223vx`: how an escalation ends when one rule was never broken and another was put right (item [686](rulings/686.md))
  - `q4s27xpmw`: does one judgment cover several answers from an office (item [686](rulings/686.md) (1))
  - `qwvjn97v8`: may the package that prepares letters be divided in two, as drawn (item [689](rulings/689.md))
  - `q5w09mp0n`: may a member approve a letter that rests on something they may not see (item [689](rulings/689.md))
  - `qg9pw6yc9`: may a team's own template be for an account, or for an offer to put things right (item [689](rulings/689.md))
  - `qpsm5fvwj`: when may Civicsmith fill in a blank of a letter by itself (item [689](rulings/689.md) (3))
  - `q8gesdqj9`: may the package that keeps action plans be divided in two, as drawn (item [692](rulings/692.md))
  - `q7q96sef1`: is a duty that comes overdue anew told to members again (item [693](rulings/693.md) (7))
  - `qvh9kvwwa`: may the package that runs the assistant be divided in four, as drawn (item [695](rulings/695.md))
  - `q97rryc59`: may the assistant answer in a language that its check can't read (item [695](rulings/695.md))
  - `qwfc7128e`: how long the assistant's work may wait for its member before it ends by itself (item [695](rulings/695.md))
  - `qpqcgvm6k`: do the tables and figures made from a destroyed document of a published case go too (item [606](rulings/606.md))
- **Approved, waiting for his word to start:** measuring the folding once, on some 40 rulings (527).
- **Not decided:** one reading across all packages, for what can't be undone, before a first team uses Civicsmith; whether a design may propose simpler rules to him where one rule makes dozens of cases; `canon notices --below` as a part of `ci` (531).
- **From before:** deleting the branches of the thrown-out packages; a lawyer for the starter letters; an OpenAI account; the pass marks; the signing keys; the procedure guides.
- **The port state page** is the private artifact "Civicsmith port state", slug `80684570-1eb9-48b5-8d60-240d733b95a1`. Each time he says "update port state", a worker updates that same artifact. It keeps the page's form; counts from `main` and GitHub at that moment; doesn't count names that only pass items on as built; shows what is built, moved, written and held, the waves, the known flaws and what needs him; reckons no finishing date; says what it couldn't confirm; and returns the main numbers in 8 lines.
