Meets the flaw notice `n8k331wqm`: a reader could take a case's list of contradictions for all there are, though those that findings further down the chain rest on were never looked for (`g2hjvc`, `1a89rd`).

### What it does
- `slice/case-document`: the sentence on how far was looked (`contradiction.one_level`) already stood in both forms, with none disclosed too, which the notice missed. But it said "each finding", and both forms also print findings beneath the case's own. It now says "each finding this case puts forward".
- Wherever a finding stands beneath those, `case.md` and the complete edition name each and say (`contradiction.beneath`): "The findings this case puts forward rest, directly or through others, on findings that it does not put forward: {findings}. What these claim, and what they rest on, was not looked through for contradictions unless this case puts it forward itself, or a finding that it puts forward rests on it directly. So there may be contradictions that are not listed here."
- Beneath stands a finding of `chain` that isn't in `findings`, one that a leg names of a published edition or of another team, and the answer to a question the case doesn't hold.
- `tool/case-checker`: the format's specification says the same in its row on `contradictions`.

### How it was checked
One case in `test/edition.test.ts` compares the exact sentence in both forms, with contradictions listed and with none, for findings beneath in the chain, for those a leg names, and for none beneath. It has no case of an answer to a question the case doesn't hold. `pnpm check packages/slice/case-document packages/tool/case-checker` passed. A blind check found that legs on published and other teams' findings were missed, that the specification was silent and that the sentence was inexact; all are mended. The mends were not checked blind again; the session that lands this read them through. Main was then merged in without conflict and had changed neither package, so nothing was run again; `ci` runs the rest. `canon package-keys --check` is in step.

### Contract changes
`canon merged --dry-run`: the merge raises no contract notice.
- `CaseDocument` (a comment on `contradictions`) -> must act: none.
- `FixedWordKey` (`contradiction.beneath` added) -> must act: none; no other package uses it.

### Technical decisions, as the text of a harvest map section 6 item
**A case names the findings beneath its own, and says how far they were looked through for contradictions** (26 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). It mends `n8k331wqm` (items 531 and 533). (1) *Reading* of `g2hjvc`: "says so" covers findings that the page prints and the case doesn't put forward, so a second fixed sentence names each and says that what they claim and rest on was looked through only where the case puts it forward itself or one of its own findings rests on it directly. *Tradeoff:* a long line in a case with many. (2) A finding that a leg names of a published edition or of another team counts as beneath, though the chain doesn't hold it. (3) No new field, and nothing asked of whoever drafts: `chain`, its legs and `findings` tell what stands beneath, and the format's specification says how. *Tradeoff:* a checker works it out. (4) The sentence on one level stays where nothing is beneath, since `g2hjvc` asks for it without condition. *Tradeoff:* two sentences where one could do. (5) The search goes no deeper: asking for every finding of the chain would have an owner acknowledge contradictions on findings the case doesn't put forward. (6) The format changes in place, at version 1, no case having been signed in it.

Nothing to fold.

### What is left open
- Known fault, in a package this branch doesn't change: `ntwvbw1v6` (`ui/published`). The public page and the review copy don't say how far was looked where no contradiction is disclosed, nor which findings are meant where some are. Whoever mends it counts the findings a leg names of a published edition or of another team as beneath too; the owed page says so.
- No known fault in the two packages it changes, and no question for Bob.

### Notices
Closes `n8k331wqm`, and no other. Lands past, by item 533 (each read on 26 December), both on packages it doesn't change:
- `n5bvm445r` (`slice/case-facts`) and `ny0rka9bc` (`slice/case-judging`): the changed requirement `vkn739`, on a telephone number written just as figures, which has nothing to do with contradictions.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcegKj1EgVTmKtMV5wac
