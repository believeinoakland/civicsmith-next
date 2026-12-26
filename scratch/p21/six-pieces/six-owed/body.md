Five small additions to finished packages, asked by the contracts of `slice/determinations`, `slice/escalation`, `slice/filings` and `slice/assistant`, none of which has its code yet (harvest map §6 items 482, 528, 529 and 555). The page of what is owed is `docs/engineering/slices/port/owed/six-owed.md`.

**What it does**
- `substrate/organisations` `officeReadAs`: takes an office and gives the one to read in its place, the last that corrections lead to, or itself. It is the function behind `readAs`, which now also ends where corrections lead in a circle, though no act can make one.
- `kernel/authority` `registerStakeCopied`: a package that keeps copies of the stake a project declares registers what empties them. `expungeWords` asks each before it removes a stake, and once more after. An act that was stopped, given again, goes on from there. Until a package registers, it does as before.
- `fleet/agent` `CALL_MINUTES` (10): how long one call to an AI may last. The worker's other limits are worked out from it, and no figure changed. The statement before a call, the call and any wait for a busy sign-in now share one end, 20 minutes after the leave; `askOnce` could pass that by ten minutes.
- `intake/review` `suggestHeldCapture`: a run that gives the same document and question again is answered the suggestion it holds; another run's is no answer. The list leaves out one that names nothing an earlier one doesn't, and answering one ends every other of the pair that names nothing beyond what has ended, counted once. The run and the order of ending are kept in two new columns (step 2 of the table).
- `kernel/credentials` `TermMalformed`: its comment gives the bounds, 1 to 365 days.
- `edge/words`: one new code named in the test of codes that never reach a screen.

**How it was checked**
- `pnpm check` passed for all five packages and `edge/words`; after the blind check's findings were mended, again for the three whose code changed (`fleet/agent`, `intake/review`, `kernel/authority`). `main` was then merged in without a conflict, and it touched none of these packages, so nothing was run again.
- New test cases: one for the copies of a stake, two for the limit of a call, two for suggestions; the corrected office is in the standing case on offices.
- Not tested: corrections in a circle, which no act can make, and the new columns on a table that already holds rows.

**Contract changes, and who must act**
- New: `officeReadAs`, `registerStakeCopied`, `StakeCopied`, `StakeCopiedRegistered`, `CALL_MINUTES`. Nobody must act; `slice/determinations`, `slice/escalation`, `slice/filings` and `slice/assistant` will use them with their code.
- Comment alone: `expungeWords`, `suggestHeldCapture`, `heldSuggestions`, `answerSuggestion`, `TermMalformed`. Nobody must act; `ui/intake` calls the suggestions' ops as before.

**Technical decisions** (the text of a harvest map §6 item)

**An office read in its corrected place, copies of a declared stake expunged, how long a call to an AI may last, and a held copy suggested once.** 25 December 2026, a session, under Bob's delegation (items 208 and 243). (1) A stake's copies in other packages go before the stake, each package judging its own holds, and are asked for once more after. *Tradeoff:* where a second package refuses, the first has already emptied its copies while the stake stands; and the hold is asked twice for every expunging of words once a package has registered. (2) A package that copies a stake judges, in the transaction that copies, that it is still declared. (3) `CALL_MINUTES` is 10, and all that one leave is for ends 20 minutes after it. *Tradeoff:* a call gets less than ten minutes where its statement and the waiting took more than ten. (4) A run is answered its own standing suggestion, never another run's; the member is shown one of those that name the same, and one answer ends them (a reading of `sywts2`). *Tradeoff:* a migration of two columns, where answering whichever stood needed none. (5) Which answer governs a pair is the latest given, for the pair and not for each name. *Tradeoff:* something taken up, then something else dismissed, refuses the first again.

**Left open**
- `slice/filings`, in its code: it is given an empty `reason`, since `expungeWords` takes none, and has to take it.
- `slice/import` `registerPublisherWordsCopied` and `workNamed` are still owed, and are not of this unit.

**Known faults:** none.

**Notices met here:** `nryf4t7xw` (`CALL_MINUTES`), `n95s96ker` (`suggestHeldCapture`); and `nn48f0cvx`, `nq7mfnxbh`, on what a member who left a project is still given of a run's answer, which ask nothing of `kernel/credentials`: that is `slice/assistant`'s to build, and it has its own notice, `nrrhvfa0r`.

**Open notices this branch doesn't touch** (item 533). None is on a package it changes; each was read, and none speaks of what it changes.
- Addresses and telephone numbers (`vkn739`, and what `contentOf` answers), of which it reads nothing: `nxztk9rnq`, `ny036h6wr`, `njmxs004w`, `ntq7z3j2m`, `nmkxs8sep`, `nr3kac6vw`.
- A team's copy, its two kinds and its putting back: `nc81j0dzq`, `nzc2vycb5`, `n3f7kadte`, `ng9whkjat`, `nmdz5sztv`, `n049b2t3n`, `neqnpx95g`.
- Orders on a published case, and its deletion: `nq2hqr0zk`, `nacsc5zn1`, `npm2gc6pc`, `ne7b6y98g`, `nwyam7e8z`, `nhznt452y`.
- `intake/acquisition`, the links of item 620 and the detail of a refusal: `nnht6tt7j`, `n0zwtcdgs`, `n1n934d00`, `n3cx6qkb4`, `n7zyr13hm`, `na52qc09t`, `njvvn30w9`, `nnhw9c918`, `nt0sv4cvt`, `nt7g2rpeq`, `nz97qgqbb`, `nzg5cefm2`.
- Flaws and requirements of one package each, in code this branch doesn't open: `found/reading` `nwb4c9mzn`; `intake/source-parts` `nbewfkkmk`; `slice/action` `nrc1mh7ag`, `nneeqyyyj`; `slice/case-drafts` `nhaf189te`, `n4wt9zenx`, `nk27zmq85`; `slice/case-facts` `nce1g47p3`; `slice/content` `nnvqx8dy3`; `slice/contradiction` `n0febwv3y`, `np4yqcjs2`, `nvjy63jwf`, `n8r6sp0a0`; `slice/docket` `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`; `slice/filings` `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n5vtqatjy`; `slice/following` `n115fsra4`, `n78qx3m7p`, `nakhwgshs`, `nvxazjeqv`, `npsqh258p`, `nm7bt8c7x`; `slice/inquiry` `nwzbapbnm`, `nwn652cc4`, `n0x4kyta4`, `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `nb2csc3hn`, `nv84d3xgn`, `nhcsqv9qm`, `n67v3w6ae`, `np5jffa8d`; `slice/operations` `n5ae0wmy8`, `npecr7ev7`, `nka9vbk56`, `nhdkf31v4`, `naj2pg6qt`; `slice/registers` `n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`; `substrate/analysis` `n0p5n3k54`; `substrate/datasets` `nxshjf5ht`; `slice/projects` `njmekaycm`, `ndqwb1yt1`.

**Questions for Bob:** none.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ejo7mHJp7qf4ztwgAs
