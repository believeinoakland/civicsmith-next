# Small flaws of the assistant and of duties mended

## What changed

**`slice/assistant`** (`n9z1467dw`)
- A run that waits for a sign-in told its member the address, though the document that showed it had gone, until the consumer had run, or for as long as a litigation hold kept it. Now, while the run holds anything its member may not see any more, or that was read in a letter's old file, the address is told only where the rest shows it, by the rule that already judges the other words of a run (`toldTo`). Otherwise `RunWait`'s `address` is `null`, and `ui/ai` says that a site asks for a sign-in and why its address isn't shown (one new line in `edge/words`).
- Where a document went between the writing of an answer and its sending, the run ended as finished with no answer. Now what stands of the answer without that document stays, and says that something was left out. This holds whichever comes first, the worker's next request or the consumer.

**`substrate/obligations`** (`nfzahd6gp`, `npbea1tyq`)
- Where the whole record and what everybody reads agree again on a source's end, after documents of two projects had told of it, a member who sees one of the two documents was told the change that the other brought about. They lost a deadline that by what they see still stands, or got back one that by what they see is over. Now they are told such a change only where their own reading gives it, and keep until then what they were told last. The next changes that both answers give are judged for them in the same way. Nothing is told twice, whichever later document gives back what they had kept.
- A duty that an exception excused, and whose law ended before the day it was due, now says that its source ended and on what day. No second change is recorded for that.

**`slice/run-kinds`** (`n3xe3fecd`): the old title of `n6hchy`.

**`intake/gathering`:** nothing to mend. It doesn't keep the words by which an address was found: `requestCapture` hands them to the look for a later document (`heldLater`) and to nothing else, and no table or request has a place for them.

## Decided (technical, by the session that built it; none of it Bob's words)

1. **The address is judged by what the run still holds, and not by all it ever read.** What went is removed before the AI asks again, so an address it asks for afterwards rests on nothing that went. *Tradeoff:* while such words are held, an address that the open web alone showed isn't told either, since the open web is no reading that an answer rests on.
2. **An answer is cut to what stands at whatever step a document goes,** and not only between writing and sending. A step that writes anew replaces it; a run that ends before that gives what stands.
3. **Who sees a part of what had parted the two answers goes by their own reading,** in both directions. Two cases in `force.cases.ts` said otherwise and are changed: a member who saw the first project's document alone was told `discharged`, and in the other case `overdue`, by what only the second project's document says. *Tradeoff:* whether such a change is told is judged at each read, by what the member reads of the source then, as what they are told of the source already is. So if the source is corrected later, a change they were told may no longer be among those listed for them. That holds for them alone, and never for who sees everything or none of it. A change that by what they read ought to come while neither answer gives it isn't recorded for them, as before: a flaw notice on `Transition` tells of it, since it takes a line for each reading.
4. **An end is no change to a duty that was excused already:** the recorded state was `discharged` and stays so, and the end is told in the derivation alone.

Changes recorded before this keep their form. Those that carry what had parted the two answers are judged by the new rule at once.

## For the canon

Nothing is asked.

## Tests

One new case in `slice/assistant` (`telling.cases.ts`), one line in `ui/ai`'s test of waits, three new cases in `substrate/obligations` (`parted.cases.ts`), and one expectation changed in each of two cases of `force.cases.ts`.

## Notices

Closes `n9z1467dw`, `nfzahd6gp`, `npbea1tyq`, `n3xe3fecd`. Who must act: nobody (`docs/engineering/slices/port/owed/b11-small.md`).

## Notices sorted against main, which ask nothing more of their package

Built already, the first two; the others ask nothing of the package that has them. Closed with this pull request, though its code does nothing for them:

- `n6j76dyxe` ui/ai, qqqxdc: src/stated.ts:243 prints `says` whole, which is `civicsmithSays` (slice/determinations src/called.ts:68), whose part and "Not looked at: ..." stand in slice/case-facts src/says.ts:277; without a list "No outcome is stated" (stated.ts:230-240).
- `n010xhk5w` ui/ai, 7kx8wp: words without a measure are named by the list, `notLookedAt` (found/rule-questions contract.ts:490), and printed by the same `says` (src/stated.ts:243; slice/case-facts src/says.ts:251); all outcomes in one look (stated.ts:221). That lists get such words is other packages', whose notices of `7kx8wp` stay open.
- `nhx7xvtbq` app/plane, rhk8yx: the new sentence tells whoever agrees to a new administrator. Here the entry is cited only for the browser's mark that goes with a reset (src/door.ts:68).
- `n2xhbf3bz` kernel/members, rhk8yx: the same: cited only at the members table shown to credentials (contract.ts:258).
- `n42tabd7r` kernel/members, 3k91tn: the new line is of links, which kernel/credentials keeps. Cited here for the open ballots alone (contract.ts:1137), unchanged.
- `n5qhwjg40` slice/assistant, brt1ka: it asks what the check of a published account does. slice/case-judging does that (contract.ts:58-94), and its notice, slice/case-document's and slice/case-drafts' stay open for notices unit 13. Nothing here judges a case's account.
- `nafayvrrp` slice/assistant, mhtmea: the rules' words stand in fleet/agent alone (src/rules.ts:64, src/instructions.ts:88), which has the notice open too. This package holds no rule and no instruction (no `mhtmea` in it).
- `nq9dgge18` slice/litigation-holds, edrpre: a hold is placed and released by a member as before, and determinations are only a kind of thing that a hold keeps (contract.ts:505, src/reads.ts:96). It states, proposes and shows none. slice/action, action-keeping and action-dates keep the same entry open.
- `ns13gp2yp` slice/litigation-holds, w98yh3: a hold is placed and released by a member as before, and determinations are only a kind of thing that a hold keeps (contract.ts:505, src/reads.ts:96). It states, proposes and shows none. slice/action, action-keeping and action-dates keep the same entry open.
- `ngbn9mrfs` slice/litigation-holds, xnw2z7: a hold is placed and released by a member as before, and determinations are only a kind of thing that a hold keeps (contract.ts:505, src/reads.ts:96). It states, proposes and shows none. slice/action, action-keeping and action-dates keep the same entry open.
- `nzthmrtet` slice/restore, rhk8yx: the same: cited only for the hosting account's way in, which is no administrator's link (1159, reading 4): contract.ts:518-531, src/let-in.ts:22.
- `n9h82nrzj` substrate/analysis, 4x1he7: the table is made and graded in substrate/datasets (src/uses.ts), whose own notice stays open; like-cases.md leaves this package unchanged; cited nowhere here.
- `nm9nyrydc` substrate/analysis, 2pb6vf: the table is made and graded in substrate/datasets (src/uses.ts), whose own notice stays open; like-cases.md leaves this package unchanged; cited nowhere here.
- `n97mc6ra1` substrate/norms, g6tgnw: whether a norm binds, and whom, is worked out in substrate/norm-binding alone (`binds`, `whomItBinds`), which has the same notice open; held-to.md gives this package nothing; cited nowhere here.
- `nepf07ryj` substrate/norms, 1ghqrf: whether a norm binds, and whom, is worked out in substrate/norm-binding alone (`binds`, `whomItBinds`), which has the same notice open; held-to.md gives this package nothing; cited nowhere here.
- `nf4w4h436` substrate/norms, t780te: whether a norm binds, and whom, is worked out in substrate/norm-binding alone (`binds`, `whomItBinds`), which has the same notice open; held-to.md gives this package nothing; cited nowhere here.
- `nqg7k4t95` substrate/norms, m2h4y2: whether a norm binds, and whom, is worked out in substrate/norm-binding alone (`binds`, `whomItBinds`), which has the same notice open; held-to.md gives this package nothing; cited nowhere here.
- `nrywycpxa` substrate/norms, 5zrp9d: whether a norm binds, and whom, is worked out in substrate/norm-binding alone (`binds`, `whomItBinds`), which has the same notice open; held-to.md gives this package nothing; cited nowhere here.
- `n1tn2dsdn` substrate/norms, dvv8xn: whether a norm binds, and whom, is worked out in substrate/norm-binding alone (`binds`, `whomItBinds`), which has the same notice open; held-to.md gives this package nothing; cited nowhere here.
- `n27t7m3ps` substrate/norms, t76grp: whether a norm binds, and whom, is worked out in substrate/norm-binding alone (`binds`, `whomItBinds`), which has the same notice open; held-to.md gives this package nothing; cited nowhere here.
- `na1ag50z4` substrate/norms, qnyhyj: whether a norm binds, and whom, is worked out in substrate/norm-binding alone (`binds`, `whomItBinds`), which has the same notice open; held-to.md gives this package nothing; cited nowhere here.
- `ngd89xvst` substrate/norms, 3j42t4: whether a norm binds, and whom, is worked out in substrate/norm-binding alone (`binds`, `whomItBinds`), which has the same notice open; held-to.md gives this package nothing; cited nowhere here.
- `njgee5agw` substrate/norms, kbbgga: whether a norm binds, and whom, is worked out in substrate/norm-binding alone (`binds`, `whomItBinds`), which has the same notice open; held-to.md gives this package nothing; cited nowhere here.
- `n6rs0exwb` substrate/norms, bze10j: whether a norm binds, and whom, is worked out in substrate/norm-binding alone (`binds`, `whomItBinds`), which has the same notice open; held-to.md gives this package nothing; cited nowhere here.
- `nxbmgttgb` tool/team-copy, rhk8yx: the same: cited only for letting the first administrator in after a copy is put back (contract.ts:282, src/put-back.ts:264); a copy holds no such rows.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
