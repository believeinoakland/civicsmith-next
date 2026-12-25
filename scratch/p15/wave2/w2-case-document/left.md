# w2-case-document: what is left (written 25 December 2026, UTC, by the first landing worker)

**State.** Branch `claude/w2-case-document`, head `e1f9969f`, pushed, on top of `claude/w2-case-facts` at `730555bd`; no pull request. The unit's account is in the landing task; `account.md` beside this page is the earlier one, from before the blind check.

**Waits for:** `claude/w2-passages` (not on origin yet) and then `claude/w2-case-facts`, both to merge into main. Pull request 490 (`claude/w3-addresses`, another unit's) was open too. The canon's entries are folded: the keys of all nine packages are the canon's.

**Done while landing**
- `tool/case-checker`: the row on `imported_finding` in `src/specification.ts` says that the two editions are one, or the text is refused. `pnpm check packages/tool/case-checker`: 17 tasks, 0 failed. So nobody is left to act on CaseMalformed, and the unit's page says "none".
- `SentenceFactNotCited` said that any figure "said to have fallen" is borne out either way, while the code knows a closed list of words. The contract, and the paper of `slice/case-judging`, now say so. Comments alone: biome run, no tests.
- `canon merged --dry-run` raises only case-facts' own notice, to `slice/case-preparation`; it goes once case-facts has merged.
- origin/main was not merged in. `git merge-tree` with main at `5471460d` found no conflict.

**To do**
1. When both have merged and no other unit's pull request is open (but those held on purpose): merge origin/main once, `pnpm install`, `pnpm check` of the packages both sides changed, by the landing task's step b.
2. `canon merged --dry-run`; `canon package-keys --check packages/slice/case-document`; `canon notices --below` with the packages of `git diff --name-only origin/main...HEAD` (probably slice/case-document, tool/case-checker, edge/words).
3. Open the pull request with the draft below, unsubscribe, go on with steps d to g.

**Notices, looked at on 25 December (list: notices.txt).** Read whole: those on slice/case-document, slice/case-facts, slice/case-preparation, slice/content and slice/publication. The rest, on packages that app/plane and edge/words only use, I know by id and title alone; w2-case-facts/left.md gives reasons for most. Read them before landing.
- slice/case-document n951v8aq4 nstn0krb7: the split's own entries. They ask nothing more of the code; case-facts' pull request closes them.
- slice/case-facts' eight, slice/content n6fs076fd: closed by case-facts and by the record's family.
- New since case-facts' list, from the fold c6b88sc25 (item 556, two kinds of a team's copy): app/plane n2ajsad55 npkpqvx27, slice/case-preparation n87qzr6va, slice/content n0fy78zga nz4zhhww6, slice/publication nmywcqzx0, kernel/store nth26ce81, slice/export n3vnae3ns ng9whkjat nmdz5sztv, slice/restore neqnpx95g nzk02016z, kernel/provenance nc81j0dzq nzc2vycb5, intake/sources n4hm1vaqs. Those read whole ask how export classes and restores work, which this branch doesn't touch. Tell case-facts' next worker too.
- Also not in that list, titles alone: kernel/grammar ncpfvrevj, substrate/time n6kdt9e6v n800w5111 nyxxf5yaz nj4eqstbz.

**Known faults of the unit:** none known. **Questions for Bob:** none.

## Draft of the description

What it does: `slice/case-document` keeps to its contract of after the split: the one typed document of a published case, its fixed words, the page that is signed and read back, and the complete edition. What `slice/case-judging` passes on still stands here, in five blocks of the contract and ten modules of `src/` that ask of the document only what its contract promises, so the next unit only moves them. A blind check found ten faults, and all are mended:
- A question answered twice in the chain rests on the first answer everywhere.
- A breach or cure is told with its norm's id and portion.
- A leg on another team's finding must name one edition, or the case is refused.
- A figure is held with its sign, and a percentage bears out no plain number.
- A page from outside is compared line by line, and what is said to make it is bounded, so no file exhausts a reader.
- What a calculation was read from is gathered once: 4,000 legs on 20,000 captures are read in 0.8 s and checked in 0.7 s.
- A cite holds all that is stated of what it is of: a standard's id and portion, a connection's day, method and ids, an occurrence's obligation, who accepted another team's work, and the day a self-attested document was relied on.
- A member's account says that it has no origin or archived copy; an unnamed source's material says that they are not told.

One point of the check was not taken: `writeCaseDocument` and `writeCompleteEdition` can still throw on a document nobody read, since neither promises not to.

How it was checked: `pnpm check` of slice/case-document (10 tasks) and tool/case-checker (17), 0 failed; two comments changed after the first. A blind checker read the unit before the mends; the mends were tested, not read blind again. [Add what the merge asks.] Dependents' tests are `ci`'s.

Contract changes, and who must act: as "Must act" of docs/engineering/slices/port/owed/w2-case-document.md: nobody. The checker's specification is changed here.

Item for harvest map §6: **The published case's document stands apart from what judges it, and is mended before the first case is signed** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). The checks, the check of a sentence and the case file stay in `slice/case-document`'s folder until the next unit moves them, and ask of the document only items of its contract. They import from its modules, since `contract.ts` would make a circle. Three helpers of one line stand twice, and the places where a case states an instant are listed twice, so that a new one doesn't compile until both answer. The mends change some words of the signed page: a breach's portion, and what there is of an origin and an archived copy. *Read by the session:* the format stays version 1, since the contract leaves it open until a first case is signed in it, and none is known to be. A figure is held with its sign. Whether one fell is told by a closed list of English words, the nearest in its sentence deciding, and the contract says so. *Tradeoff:* a decrease told in another word, over a result printed as `-5%`, is flagged though true, and the member writes the minus sign; without the list, "fell by 5%" would be flagged every time, and without signs a rise could stand on a fall.

Left open: slice/case-judging's code moves next ("Owes" of the unit's page), and its `CLAUDE.md` lacks the canon's keys until then.

Known faults: none known.

Notices: [the list, by its reasons.]

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emDHMLoJeBT5yxNYfq

---
**Superseded, 25 December, second landing worker:** main merged in, pull request #510 opened; its description (`body.md` here) is the record. Left: `ci`, and the merge by the workflow.
