# A member records that an office relied on a policy, and that an office is outside what a body issues or adopts (item 1212)
Unit 7 of [what a government is held to](docs/engineering/slices/port/owed/held-to.md). `substrate/norm-binding` holds two records more, each with its passage: that an office relied on a policy or a commitment for a decision of its own (`recordReliance`), and that an office is outside a norm, or outside all that a body issues, passes and adopts (`recordOutside`). They are listed at the norm (`whomItBinds`, `readNorm`) and at the office (`outsideOf`), told in the feed, withdrawn, and taken out with their document. **`binds` goes by neither yet**, which its contract says; unit 8 does that. No page shows or offers them until `ui/subjects` does.

**Decided here** (technical, under Bob's delegation, items 208 and 243)

1. **A record of all of a body names the kinds of norm its passage does** (`kinds`), or `null` for every kind. *Reading of `3va9ag` and 957, for Bob to overturn.* A passage that frees an auditor from policies says nothing of ordinances. *Tradeoff:* one more thing to say in the form.
2. **A reliance is for the office's own decision:** the event has a date, wasn't put off or canceled, and names the office among who took part or what it concerns. *Reading of `eznhp2`.* *Tradeoff:* a member first records that the office took part. Whether the words are the office's own isn't judged; the passage stands beside them.
3. **No day stated means every day on that side,** before and after the document. *Reading of `3va9ag` ("once").* *Tradeoff:* it favors the office, though being part of a body asks for both sides (`bze10j`).
4. **It is listed at a norm only where the caller sees what puts it there:** the body issued it, or adopted it by an adoption they see. Never at a court's or an agency's decision, which holds for no parts.
5. **Before a document is limited, a record of all of a body is told by itself,** not at each norm it is listed at: no contract tells what a body issued, and it would be missed where the body issued nothing yet. The limit is refused either way.
6. **Expunging leaves a mark where the days stood,** not "every day". The bodies and the kinds stay, by which the lists go on saying that something went.
7. **The two kinds have tables of their own, and no older table changes.** The feed reads the body all of whose norms are meant (`allOf`) from the record's row, as it reads the office. No migration touches rows that a team holds.
8. **"Find in this" tells who recorded a reliance, or an office outside one norm, at a passage,** as it does of an adoption (`r36beb`). A record of all of a body isn't told there: that search tells of norms alone, and it names none.

**Contract:** `BesideNorms` of `substrate/norms` says so in its comment (its code is unchanged). `WhomItBinds` has four fields more; `BindingChanged` has two kinds more and `allOf`; new are `Reliance`, `Outside`, their three ops and refusals. Who must act: `ui/subjects` (the page's "Must act").

**For the canon:** nothing.

**Closes** `nfdyt29y7` (`t780te`): each reliance and each office outside is listed at every norm's read, proved by `test/workers/outside.cases.ts`.

**Checks:** `pnpm check packages/substrate/norm-binding packages/edge/words` passed once, after main was merged in, and `packages/substrate/norm-binding` once more after the first reader's change; `ui/subjects` type-checks as it stands. `canon package-keys --check` is clean; `canon merged --dry-run` raises one notice, to `ui/subjects`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
