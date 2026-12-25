The contract of `substrate/time` divided on paper into two: `substrate/time` (what happened, and the dates documents state) and `substrate/calendar` (what is due, expected or late). Wave 3 of the splits. Documents only: the two papers, and the page of what is owed, `docs/engineering/slices/port/owed/w3-time-contracts.md`. No package changes.

**What it does**

- Each of the 178 items of today's contract stands in exactly one paper: 105 in time, 73 in calendar. Text is unchanged but for 12 items in time and 16 in calendar.
- New in time (15): the team's sight of events (`teamTime` and its types), four reads that calendar asks (`eventListed`, `attestationSeen`, `eventGrade`, `noHypothesisCited`), the acts `askForDate` and `holdEventFound` for `ui/find`, and types for five arguments that were `unknown`.
- New in calendar (18): its package, handle, start and rebuild, and what goes with them; `takeOutOfStage`, which undoes a placing with a reason; `placingsIn` and `placingsOf`; `stageKinds` and `stagesResting`. `Instance.weakest` is added for `slice/projects`.
- Sizes in bytes, as a paper and once bound to code: time 72,031 and 74,984; calendar 59,118 and 61,093. Time is 16 bytes under the 75,000 that one checker reads, so any addition asks for a second.

**How it was checked**

A script places the items and shows that each stands once. The type checker finds no error in either paper when it stands in the place of its contract. A blind check of the papers had seven findings, all real and all mended here. No test ran, since no code changed. The changes were not checked blind a second time.

**Contract changes, and who must act**

None on `main`: the papers are documents, and the dry run of the contract notices raises none. What each user does when the code lands is in the page, under "Owed by others".

**Decisions, for a §6 item** (number to be given)

> **`substrate/time` is divided into time and `substrate/calendar`, and calendar reads time only through its contract** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). Calendar reads no table of time. What the team may see is one reader made for a reading (`teamTime`), judged as though time held nothing else, so an expected meeting dated openly is matched even where a limited document governs its date. `namesUnseen` says, as a yes or no and never by an id, that an open attestation also names an event the team doesn't see. Any member who may place an item may take it out again, whoever placed it, with a reason; both acts stay readable. `not_placed` answers alike for "not there" and "not yours to see". The composition root fills the resolver of norms; obligations and following take calendar's handle. *Reading:* an event counts once in a stage, by the id it stands under after a merge; `weakest` names the first placed where several are equally weak. *Tradeoff:* a placing taken out no longer keeps its document from being limited, so its history can then be unseen outside those projects; and eleven packages' test worlds must start calendar.

**Left open**

- Types for calendar's own `unknown` arguments: with its next change.
- The canon's words for `vh3ss6`, `y74wrq` and `q31m4r`, and the division of the keys, are in the page and not folded.

**Known faults**

None in the papers. Five flaws of the code on `main` were seen while writing them. They were read in the code, not run; each has an open notice on `substrate/time`, and the units that move the code mend them. This pull request closes none.

- `n7tfaedzg`: `Event.putOff` can tell of a date that only a limited document states.
- `namzcrbh7`: the grade of a governing attestation is told to a call that may not see it.
- `n6kdt9e6v`: a dated fact held without a letter never takes one given later.
- `n800w5111`: taking up a proposal clears a stale mark that should stay.
- `nyxxf5yaz`: a stage overdue again from the same day, after its event was canceled or put off for a while, isn't told to a reader already past it. Calendar's paper promises this for an item taken out and placed again, but doesn't yet say it for this case; the mend may add it to the comment of `overdueRaised`.

No question for Bob.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhceeaP173JYcjbhbhiCz
