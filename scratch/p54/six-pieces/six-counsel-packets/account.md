WAITS TO LAND: slice/counsel-packets is written, tested, joined to app/plane and edge/words, committed and pushed (claude/six-counsel-packets, 75c53b912). It lands after claude/six-filings. No pull request is open.

What was done
- slice/counsel-packets: every item bound, none declared. Source 118 KB (the page guessed 65), contract 34,331 bytes. Tables, and which place answers each fact: the head of src/state.ts. A theory's states are data there (`THEORY_MOVES`), and one test walks every transition.
- Tests, in workerd over a world of its own (test/workers/world.ts and family.ts: action-keeping, action, litigation-holds, action-dates and filings each really started): 11 cases in packets and words, and the shapes test. 14 pass, about 20 s.
- app/plane: the start after `startFilings` with `calendar`; `registerBundleAction` from `actionOfPacket`; the feed of removals; `packetsResting` in `RESTING`; `THEORIES_WORK`; readings and rebuild. Its names and program tests pass.
- edge/words: five acts, and a vocabulary `counsel-packets` taken out of that of filings (two protected keys renamed with it). Its three test files pass (42).
- slice/restore's test: unchanged. It lists only its own world's packages and tables made again from others; this package has neither there.

Not green, and not this unit's code (left.md has the lines)
- `pnpm check packages/slice/counsel-packets` runs its tests and passes them, but fails on the type check of slice/case-preparation, a package beneath. Main (895) added `expunged` to `SlotMoved` and the branches under this one predate it: slice/success-records, slice/case-preparation (both mended on their own branches), slice/action-dates' `outwardActs`, and app/plane src/compose.ts:2261 and src/dates.ts:30. This package's own files, tests included, type-check clean. app/plane was therefore not run through `pnpm check`.
- I tried merging main again (at 903) and success-records; both conflict in files six-filings' lander must resolve too, so I aborted both.

Contract changes (users: app/plane and edge/words, both in step here; must act: none)
- `CounselPacketsStart` takes `publication`: the only way to learn at which version an edition published a finding, and so its sources (84v8v9). Tradeoff: one handle more.
- `PacketShown`, comment: a deadline is counted from the act only where the profile says its time runs from the act; otherwise `due` is null. As written, a time running from service would have been counted from the act and read as the law's date. Tradeoff: most claim deadlines show no day.

Notices: none open on this package. To close at landing: `ny5y1n583` (this package's share), `nycr84pmv` (its share). `ntgfk1rjj` stands open on slice/filings, beneath. No flaw found in slice/filings.

Decisions, each with its tradeoff in docs/engineering/slices/port/owed/six-counsel-packets.md. Those a checker should look at first:
- A version whose file would have to disclose something withheld from the call is read by its head alone, by its maker too, since `holds` has no place to say a disclosure is missing. Cost: such a member can prepare a packet and not read it back.
- The chronology is read at each look and not pinned, so an old version may show an event recorded since. Exhibits and the pieces of norms relied on are pinned.
- A lane shows at most 499 items: `timeline` answers 500 at most and never says whether more follow.
- A packet's bundle has no edge at all once a version is about something neither its project's nor the team's. The contract allowed edges to open things there, but they would tell others that a packet they may not know of cites a norm. A test found this.
- A defense may be about challenged statements or pressure alone.
- A theory given back unchanged with no proposal named keeps its author and the machine's label.
- How a theory was taken up (as proposed or edited, b386fv) is kept with the version and shown nowhere: the contract has no field for it.

Possible questions for Bob: none that must be asked. Technical, on g4s4a6: a deadline whose time runs from service or a filing has no day in a packet, and a member can't state one there. Recommendation: leave it; such a date is stated on the action's own clock.

New worth remembering (from this work, not from memory): a world that starts slice/litigation-holds can't take `caseDraftsOf` of tools/world-drafts, which already fills the drafts' reader of holds; this package's family.ts starts the drafts by hand.

Files: /tmp/claude-0/s/176718746820/scratchpad/p18/six-pieces/six-counsel-packets/left.md; /home/user/six-counsel-packets/docs/engineering/slices/port/owed/six-counsel-packets.md
