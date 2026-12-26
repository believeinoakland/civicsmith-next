Each change that the feed of determinations tells now also says whether the determination rests, from then on, on a held finding not yet published. Until now, once a member had looked again, nothing told what it had rested on before, so `slice/escalation` had to answer "can't be told", and a held check was void although nothing public had changed. It changes `slice/determinations` alone. What is owed: [the unit's page](https://github.com/believeinoakland/civicsmith-next/blob/claude/sm-b2-h5/docs/engineering/slices/port/owed/flb2-h5.md).

## What it does

- **The new field.** Every change of `determinationsChangedAfter` carries `restsOnUnpublished: boolean | null`, worked out and kept in the change's own transaction. It is kept in a new nullable column, by a second step of the table `changed`; changes told before read `null`.
- **A look is told after what it rests on is kept.** `reevaluate` told `settled` first.
- **`republished` is told of a superseded determination too,** and once, after every finding of it has moved.
- **A look or a superseding between a case's publishing and the consumer's round** first tells `republished`. Before, nothing told that the finding had been out meanwhile.
- **The contract** says that the field counts a finding hidden from a caller too, so a member is answered by the `rests` and `withheld` of `determinationOf`, never by it; and that `republished` comes later than `rests` reads so.

## How it was checked

`pnpm check packages/slice/determinations` passed on the final code (1759a7d98). One new case, in `test/workers/told.cases.ts`, shows each point above and a change from before the column. `slice/success-records` and `app/plane` were type-checked before the last changes, which touched comments and the page alone; their tests weren't run. `main` was then merged in without a conflict and changed nothing in this package, so nothing was run again. `ci` runs the rest. The key lists are what the canon says.

A blind check found five points (V1 to V4, A1), all in the contract's words, comments, size or the page, and all mended. Whoever landed this read the whole difference once more, the shortened head of the contract among it, and found no rule changed.

## Contract changes, and who must act

- `DeterminationsChanged` has the new field, and `republished` is told of a superseded determination too; `determinationsChangedAfter` changed in its comment alone. **`slice/escalation` must act** (not on `main` yet): `movedAfter` reads the field, and `stoodBetween` goes. How it does so, and from where it starts, stands under "Must act" on the page. The merge raises that one notice.
- Nobody else must act. `slice/success-records` reads what happened and of which determination, and rightly gains `republished` of a superseded one that a carried cure is of. `app/plane` reads the cures linked and ended. `edge/words` has no words for this type.
- The contract's head and other comments say the same in fewer words, to stay within its size.

## Technical decisions (as the text of a harvest map §6 item)

**The feed of determinations tells what each rests on, as of each change** (26 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). (1) Every change says whether the determination rests, from then on, on a held finding not yet published, and not only a making, a look and a coming out, which alone can move it. So no user needs a list of which do. *Tradeoff:* a small read at each change. (2) It is what `rests` reads at that instant, not what the consumer last kept. Between a case's publishing and the consumer's round, the last change told still says `true`; another change in that time says `false`, and `republished` says `false` again. The contract says that `republished` comes later. How something stood at an earlier position is thus kept with that position, and never read off the change before it. (3) *Reading* of `t1ys5v`: a superseded determination moves to the edition too, so its coming out is told. (4) A look, or a new determination in the place of another, first tells that a case came out meanwhile, since nothing would tell it afterwards. (5) A change told before this was kept says `null`, not known. *The main tradeoff:* what happened in a stretch that rests on such changes alone can't be told, and a check over it is taken as void.

## What is left open

Nothing beside the notice to `slice/escalation`. No known fault of this unit. No question for Bob.

## Notices

**Met, to close with this pull request:** `nn54fvwh1`.

**Mended here too, and not closed by this pull request:** `npddn0jnw` (`republished` of a superseded determination). The coordinator settles it.

**Passed, and why** (item 533): each is on something this branch doesn't change or make worse.

- `slice/determinations` `nn1h913mj`: what a caller is told of moves since the last look; a unit of its own.
- `slice/determinations` `njyba7fef`: the mark on a norm that changed though the judgment stands; new contract and code, beside the one above.
- `slice/determinations` `nmv8bna9w` (which ending an escalation had), `nb2wezbkq` (a kept text stays kept once a later edition is held) and `n9xwqhfc7` (the published form of a finding against an office): this branch touches no ending, no text of a norm and no published form. Whether the code cited there must change wasn't gone through, so they stay open.
- `nh6ewp`, that same published form: `n3fd68j9k` (`slice/case-judging`), `nzpfy7hjd` (`slice/case-facts`), `npry4jngr` (`slice/case-document`).
- Telephone numbers (`vkn739`): `n9kde17j9` (`substrate/analysis`), `nk7v8fv17` (`substrate/money`), `ny0rka9bc` (`slice/case-judging`), `n5bvm445r` (`slice/case-facts`).
- What is kept of an expunged document: `nnkv475yw` (`substrate/entities`), `nbpt7z43f` (`substrate/money`), `ntcysax42` (`intake/text`).
- `ny5j1sk55` (`substrate/money`): a document's words given to the assistant. The feed gives no words.
- `nxh1d8dm8` (`substrate/norms`): its feed doesn't tell what a deleted document alone bore of a norm. A determination reads that feed as before; the mend is in the feed.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcedE2NdB7SmU4kW4U9S
