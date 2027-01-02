# A packet moves when the evidence shows something else of a norm (slice/counsel-packets, unit B)

A counsel packet says that it `moved` when something it draws on stands otherwise than it did. Until now that left out two things: that the evidence came to show another outcome of a norm, and that a statement of Civicsmith's which the packet's action carries stands otherwise. Both now count.

- `src/stood.ts`: how a determination stood holds what each norm reads (`reads`); how an action stood holds each statement it carries, by determination, norm and portion, with what it gave and how it stands.
- The contract's rule "what a version holds" says so. No item changes form.
- One case: the evidence of an act comes to another outcome, and two packets, one about the determination and one of an action that carries its statement, both read as moved. Once a paper that counted is limited to a project that isn't bo's, they still read as moved for ann, and bo is told nothing. Without the new parts the case fails. The tests' world now gives `slice/action-keeping` the sources, without which no statement can be put on an action.

`pnpm check packages/slice/counsel-packets` passes.

## Decided

- `slice/counsel-packets`: that an outcome, or how a statement an action carries stands, came to be another is told only where nothing of that determination, or of that action, is withheld from the call (`by: null`). The two notices differed: `nzeddt6dh` asked for this, `nb9920f73` for telling it by the ids of the determination and the norm. By those ids, a member who sees both and is kept from the answers would learn that an outcome changed (`m3nb22`). The code bears it out: a statement whose norm's answers are withheld reads `gave: null`, which differs from any outcome, so by the ids such a member would always be told of a move. *Tradeoff:* whoever is kept from any other part of the same determination or action isn't told either.
- `slice/counsel-packets`: a statement that already read `moved`, and moves again to yet another outcome, is no new move, since `slice/action-keeping` says of both alike that it moved. The determination's own packet tells of it.
- `slice/counsel-packets`: a version kept by a copy of the program from before this change would read as moved, since its pins lack the new parts. Nothing is installed, so no such version is carried over.

## Texts the canon needs

None.

## Must act

Nobody: `packets`, `readPacket` and the rest keep their form, and only `app/plane`, which starts the package, uses it. `canon merged --dry-run` raises no notice.

## Notices

Closes `nzeddt6dh`, and `nb9920f73` for `slice/counsel-packets`. Its second half, that `rests` names the determination of each statement too, needs no change here: what an action rests on was compared already.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
