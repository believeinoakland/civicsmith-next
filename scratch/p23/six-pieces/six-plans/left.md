# six-plans: left for the check and the lander (after part 6 of 6)

**Branch** claude/six-plans, first pushed whole at 03a62ea26; after fix 1 at 587ea2983. Merged in, 26 Dec 19:15 UTC: main (923), six-escalation (d8a1d2055), six-filings (fb3be57e3). Every item of the contract is bound. Passed by `pnpm check` on what is pushed: slice/plans, edge/words, ui/find. app/plane passed whole (182 tasks) with ONE line patched and not committed: see 1.

**After fix 1 of 2** (26 Dec, about 20:40 UTC): main merged in at 933 (slice/action-dates and slice/action are in it). All findings of the first list are dealt with; see account.md's successor, the fixer's return.

**Before landing**
1. slice/escalation doesn't compile over main: `movedAfter` of src/outward.ts gives no `expunged` (claude/six-escalation's to mend). Merge that branch once it has. With that one file under a passing `// @ts-nocheck` (taken back), slice/plans and app/plane type-check clean.
2. It lands after claude/six-escalation and claude/six-filings, slice/action-dates and slice/action are on main and in it.
3. (nv3rc4ezc on slice/escalation, nkx9tt3h6 on substrate/obligations, naj94e2yr on slice/watches: all three raised, each says what slice/plans then calls.) Two faults beneath, without which part 5's promise (`phase_opened`) fails for some phases: `EscalationListed.reached` of slice/escalation (on no main; `escalationHistory` admits members and the assistant alone), then `movesOf` of done.ts reads it; and nkx9tt3h6 on `occurrencesOf` of substrate/obligations, then `readFrom` of phases.ts. Until then too no day of such a phase is told in an item made for a member who is away.
4. Notices to close: nemag8xpe, nxm14zc0f, ntyfccyqs, nvj42kkrp, nkg5p4ppm, np8r8egk5, n2t9pdhcp, n8r7adkta (for slice/plans), n4tscx3jk (this package's part; `proposalsResting` is slice/plan-replies'). n81m164bb and n4y7ew6m4 stay for slice/plan-replies. Open on app/plane, not this unit's: nskt0cra0, n05sr445d, neghax7v9, nyadcsz8p (feeds under a hold of norms, judgments, contracts); on ui/find n6y57x91t.
5. When merging main into app/plane/src/compose.ts, read the whole diff against main after: `git checkout --ours` once lost what main had brought beside the conflict (mended here), and `registerNoneExists` came twice.

**Contract points**: the four wordings are taken over; `PlanAct.put` is new. The contract is 92,970 bytes bound.

**Tests:** plans, matters, options, scenarios, replies, reading, days, shapes: 155 s in one run. No stand-in for code still missing is left in test/workers/world.ts but authority's reads (`authorityOf`), since no world starts authority. No case shows: a finding short by the root's `shortReader`; a wait of which no day is known, sorted last.
