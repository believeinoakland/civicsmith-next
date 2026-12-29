# left.md: claude/six-escalation, after writer 3 of 3 (every part written; one join waits)

**Branch:** f9121bbee, pushed. Merged in: origin/main at 848 (part 1), claude/w14-action-keeping 2779d651d, claude/w14-action 087cb55e3, claude/w14-action-dates 41a9f7828, claude/w14-litigation-holds 5b7ea5d33 (with a piece of claude/w10-docket-family). Not the main of today (855).
**The package is whole:** nothing declared; the stand-in for `courseOf` is gone; every case runs over the real packages of actions (test/workers/family.ts starts them).

**Left: the start in app/plane.** It takes `dates`, and slice/action-dates isn't started there yet: it takes slice/litigation-holds, whose start takes slice/case-preparation (claude/w13-case-preparation) and slice/case-checks. Once claude/w14-action-dates brings its own start:
1. src/compose.ts, right after the start of slice/action-dates:
   ```ts
   const escalations = kept(
     startEscalation({
       ...holds(ESCALATION_PACKAGE),
       ...common,
       record: recordOf(ESCALATION_PACKAGE, ESCALATION_TYPES),
       items: itemsOf(ESCALATION_PACKAGE, ESCALATION_ITEMS),
       stances, actions, dates, organisations, entities, time,
       determinations: determining,
       profiles: jurisdiction,
     }),
   );
   ```
   See that `common` gives contribute, joined, owners, counselMatter, demandKinds, jurisdiction, whole, clock and randomness.
2. `for (const register of escalationReaders(escalations, { dates, time })) kept(register());` (src/escalating.ts) with the other slots, before anything reads; and `escalations` in what `holdFeeds` is given (src/holds.ts has the feed).
3. src/own.ts: ESCALATION_PACKAGE in PACKAGES after the dates, ESCALATION_READINGS in READINGS; no rebuild, nothing in RESTING.
4. `pnpm check packages/app/plane` (not run: test/names.test.ts fails until this and the two beneath are started).

**Before landing:** merge main and claude/w11-reevaluation. The latter conflicts in compose.ts, own.ts (keep both sides; `signing` goes to startReevaluation) and edge/words/tsconfig.json; tools/world-stances/src/reevaluating.ts then has to give `signing` too (start slice/docket-signing as slice/reevaluation's own test world does), or every world over it stops compiling. No branch had that at 07:40 UTC: whoever lands claude/w12-project-stances meets it first. Until then the type check of slice/reevaluation's tests fails on this branch, and `pnpm check` with it: not this unit's.
It lands after claude/w14-action-dates and claude/six-determinations.

**Run and passed:** slice/escalation whole (25, 103 s, by `pnpm check`; since then src/outward.ts and told.cases.ts changed, and test/told.test.ts alone was run), edge/words whole (42); type checks of these and app/plane; biome on the three. slice/restore's test has nothing to change: this package rebuilds no table, as with slice/determinations.
**For the lander:** close n8hfsx3v3 n6gg5r8h0 ne97yxsmq npaewvjgj n71yx1faq ncp3tfywf ncvmgtagf nda0r8wpa ngbd0v77z nkqygqs1w nsmqwa96x n962bj657 nc47n2mad njp6e954h nw465shyz, and n1rrf0z3y if open. `pwvwan` is retired with this code (architecture role). Must act: none.
**Raised:** n3kma7qzs (slice/action-dates `outwardActs`: `movedAfter` can ask itself without end once a held case, a determination on its finding and an action on that stand together; must be mended before action-dates and case-preparation meet on main); nrwqxkb0h (substrate/organisations, by part 2).
**Questions for Bob:** none.
