`substrate/norms` keeps the shape all four norms share: identity, citation, issuer, period, force, relations and overrides, and what was in force on a day. Whom a norm binds, and what is proposed of norms, moves up into `substrate/norm-binding`, by the two contracts that were on main on paper (harvest map §6 items 525, 528, 529, 532 and 604; `splits/ORDER.md`, wave 4). What pull request 396 changed in norms is carried over. The unit's page is `docs/engineering/slices/port/owed/w4-norms.md`.

**What it does**

- The code, the tables and the tests of adoptions, impositions, benchmark declarations and proposals are `substrate/norm-binding`'s. It fills one slot of norms, and only the hold it gets back takes a proposal up. Each package has a feed of what was recorded or withdrawn.
- `binds` works out each norm once, whatever the order of reading, and tells an incorporating norm's own basis (`nh928y9xq`, `nq7rqpe67`). Taking up a proposed relation keeps what its refusal names (`nz7s7ft7h`).
- A refusal of either package tells what is wrong in the facts that reach the member: which text and what limit, the layer's own code, which passage, which end of a relation (`njvk2213z`). `edge/words` has the words.
- Mended on the way: a proposal that named an event its proposer couldn't see was held and then answered to nobody; a proposal's id is answered only to who may see the proposal; what was in force reads bands of days, later versions, portions and captures as they stand; an adoption's prefix, `NBF`, stands in `slice/basis` and `app/plane`, without which a limit on a document would have been refused. The rest is under "Met" in the page.
- `app/plane`, `tools/world-norms`, `slice/following`, `substrate/standards` and `ui/subjects` follow. `substrate/obligations`, `analysis` and `time` change by comments alone.

Bytes: `substrate/norms` 90,904, past the 90,000 at which a paper is cut again and under the 100,000 a package may not pass; `substrate/norm-binding` 36,308.

**How it was checked**

- `pnpm check` of `substrate/norms`, `substrate/norm-binding` and `edge/words` after the last change to them: 147 tasks, none failed. That type-checks the packages that depend on them.
- After main was merged in, without a conflict: `pnpm check` of the four packages with code changed on both sides, `app/plane`, `edge/words`, `slice/following` and `ui/subjects`: 159 tasks, none failed.
- `substrate/standards` and `slice/basis` passed on this branch before main was merged in; main changed neither. `substrate/obligations`, `analysis` and `time`, where this branch changes comments alone, weren't run: `ci` does.
- `canon package-keys --check --since origin/main` finds every list right.
- Blind readings compared the code with the contracts and the canon, and the last change was read again by its diff. What was found is mended.

**Contract changes, and who must act**

- `substrate/norms` `TextMalformed`, `DetailRefused`, `RelationEndsRefused`: `substrate/judgments`, `law`, `policies` and `standards`. `whyOf` in each one's `src/outcome.ts` passes on `facts` too; until then a member reads there the code's sentence alone, as before. In `substrate/standards` a comment of `src/incorporate.ts` is out of date with it.
- `substrate/norms` `releaseNorm`: `substrate/policies`, whose `releasePolicy` passes on its facts.
- Everything else, in both packages and in `edge/words`, `substrate/obligations`, `analysis` and `time`: none. What left norms is in `substrate/norm-binding`, whence every user takes it already. The page says why for each.

**For harvest map §6**

> Whom a norm binds, and what is proposed of norms, have their code in `substrate/norm-binding` (the session, technical, under items 208 and 243; it builds item 604). (1) A refusal tells which part is wrong by a code of norms' (`RefusedPart`), always with its owner. *Tradeoff:* the owner is told even where it is the act's own; in return binding and the layers can pass a refusal on whole. (2) `writeRelation` tells the end and the layer's code twice, as fields and in `facts`. *Tradeoff:* a repetition, and no user's type changes. (3) A proposal's own reason is a code of binding's (`ProposalText`). *Tradeoff:* one more type; it isn't mistaken for the member's reason for an edit. (4) A text that is blank and one on several lines aren't told apart. *Tradeoff:* the member reads which text it is and a sentence that names both. (5) A proposed issuer's name that is blank or too long is `text_malformed`, as in `declareNorm`. (6) A release's reason is held to the record's limit, one line of 500 characters, from the start. *Tradeoff:* the number stands in norms too, since the record's contract doesn't export it; if it moved, the record's refusal is still passed on. (7) A proposal's id is answered only to who may see the proposal, which norms asks through its slot and keeps no project for. (8) Norms stands at 90,904 bytes, past 90,000. *Tradeoff:* whatever is added to it next takes out what a layer registers.

**Left open**

- `slice/contradiction` and `slice/understanding` read `normsChangedAfter` at their own next job, in place of looking at everything again once a day.
- `substrate/obligations` owes a feed of its own, and `ui/find` names a rule by `namesOfNorms`.

**Notices it meets:** `nq7rqpe67`, `nh928y9xq`, `nz7s7ft7h` and `njvk2213z` are mended; `nea4jgh47`, `nrk73m5m0` and `nqx561bc3`, the fold of item 604, ask nothing more of the code.

**Notices it lands past** (item 533), none of which bears on what the branch changes:

- `slice/following`: `n115fsra4`, `n78qx3m7p`, `nakhwgshs`, `nvxazjeqv`, `npsqh258p`, flaws that wave 8 mends; the branch changes a dependency and one read there.
- `substrate/analysis`, where a comment alone changes: `nsj5sx3s1`, `ndr821k2t`, `n6a7ev269`, `ncn421v2n`, `n72b7t8zg`, `n89fb96g0`, wave 5's; the fold of analysis's family (item 609), which wave 5's code meets: `n2hf46z8a`, `n4c8442yx`, `n4thhqkw1`, `n878x9cmc`, `na2d546sp`, `nae0sbdz2`, `nbw03h7vp`, `nc2h3gek9`, `ngw1nyckt`, `nhtdx5v3p`, `nj5eecwcy`, `nknvvhfdr`, `nqrjeq8pt`, `nr6mpg5ft`, `nzw153r66`; and `n1wwcd62w`, details that a refusal doesn't tell, which `port/owed/p16-refusal-facts.md` gives to the package's own next job.
- `substrate/obligations`, comments alone here: `nsara9n7a`, the same details.
- `ui/subjects`, where only the withdrawing of whom a rule binds changes: `n6g23efsd`, the fold of item 609; `netzz0wfn`, a follow that fails and doesn't say so, which waits for `claude/w4-capture-users-watch`.
- The rest that `canon notices --below` names are on packages that this branch only uses.

No question for Bob, and no known fault.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
