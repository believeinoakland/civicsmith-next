# What the reader's mends (claude/br-3b3-r) need shown by tests
Merge claude/br-3b3-r first: it also mends pnpm-lock.yaml, from which the platform programs (biome, typescript, esbuild, workerd) had gone.

slice/determinations
1. Search and cause. A norm reads not_followed and a cause is stated. (a) All papers open: the bundle's text holds the cause. (b) One paper that counts is limited to this project and a second one: the text holds it no more after a firing, while the member who sees all still reads `cause`; a member kept away from the second project reads `cause: null`, `withheld: true`. (c) Limited to this project alone: it is held. (d) The determination reads undetermined (a finding fell): not held, `cause` null; held again once it is looked at.
2. stateCause while the determination is undetermined, though `shows` says not_followed: `cause_of_no_breach`. Taking one back (`cause: null`) goes through.
3. `causesSaid`: cause said, said anew, then the outcome moves so that `cause` is null: both acts are listed, `expungeFromDeterminations` by the first takes its words and it leaves the list. Empty for a call from which anything of a norm's answers is withheld.
4. Comparison held apart and NO determination in the team: a document that a row (and a `found`) names is expunged; after settle no table of the package holds that piece's address. (Before: the consumer never ran there.) A team with neither has no wake.
5. `says` counts papers left out as another act's as statementOf does: one left out, laid again, and left out as `says_nothing` counts for none; the same paper left out of two questions counts once; one hidden from the member (or shown by a hidden piece) isn't counted for them and is for another.
6. A norm's portion whose text's document is expunged: `shows.none` is `words_unread`, `withheld` false, for every member who saw it (before: "withheld" to all). `had` stays.
7. actCalled: `2026-03-10T19:00` -> "of 2026-03-10"; `2026-03` as it is; `2026-03-10/2026-03-12` -> both days; `2026-03-10/..`, `2026-03-10~`, `2026-21` -> the kind alone.
8. determinationsMark of one with two norms, the first purged: something laid before the second moves the mark.
slice/norm-answers
9. `NormHeld.toldToAll`: true with open papers and with one limited to the project alone; false with one limited to the project and another.
Existing tests that may want changing: any that expects no wake while only a comparison is held.

Added by the second reading (the commit after 354d2dde5)
10. Search and cause, a paper laid that moves no outcome. A norm reads not_followed, a cause is stated, all papers open: the text holds the cause. A paper limited to this project and a second one is laid that says the same (feed: `answered`, not `restated`): after ONE firing of the determinations' consumer, no whole round due, the text holds the cause no more; left out again, it holds it after the next. (Before: it stood there until the daily round.)
11. A norm (a policy) limited to this project alone, whose papers are open or limited so too: `toldToAll` true, and the text holds the cause; limited to this project and another: false, and it doesn't. (Before: hidden from a search though every page told it.)
12. `aboutOthers`/`says`: two passages of one paper left out of one question as another act's, the later shown by a paper hidden from member M, the earlier by none: M is told 1, as whoever sees all is. (Before: 0.)
