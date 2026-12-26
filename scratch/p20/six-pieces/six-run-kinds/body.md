The third of the five pull requests of `six-assistant-contracts.md`: the package `slice/run-kinds`, with its code. What others owe it, and the table of uses with its tradeoffs, are on [its page](https://github.com/believeinoakland/civicsmith-next/blob/claude/six-run-kinds/docs/engineering/slices/port/owed/six-run-kinds.md).

## What it does

- `PART_USES` says which uses of the record, the web and proposals each part of the assistant has. `ASKED_PARTS` says which part each thing a member asks for is.
- `runKind` answers, for what opens a run and its part, the uses the run has, what it may be over, and whether teammates are shown it. It takes the uses out of the part's, so no kind of run can have more than its part.
- `ToolGiven`, `WorkTaken` and `DraftField` are the forms in which the composition root will give the assistant an op, a kind of work or a field.
- `edge/words` has the words for each use and for each thing asked for.

It is pure: no table, no op. `slice/assistant` has no code yet, so nothing is run by it today.

## How it was checked

- `pnpm check` of `slice/run-kinds` and `edge/words` passed. After main was merged in, without a conflict, `edge/words` was checked again and passed, since both sides had changed it. The whole repository was not type-checked here; `ci` does that.
- A blind check of the first version found five things, all mended. Two proposing ops had no use that described them, and looking for more of the same found two others. A part could judge a pair of sides though it reads more than the two. An op that proposes could be given as one that reads. The other two were a comment and missing citations.
- **No separate session has read those mends.** The session that landed this read the code and the contract as they now stand, and went again through ops of nature `propose` on main and on the papers: it found none without a use.
- Before the last change of `ToolGiven`, 20 real ops and 11 real kinds of work were tried against its forms and fitted with no cast. That wasn't tried again over the union it now is.

## Contract changes and who must act

`slice/run-kinds` is new, so nobody must act; `canon merged --dry-run` raises no notice. Against its paper: `ToolUse` has three more uses (`propose_comparison`, `propose_for_action`, `propose_for_filing`), `ToolGiven` is a union, and some comments are changed.

## Technical decisions (text of a harvest map §6 item)

**What each part of the assistant may use** (26 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). (1) A part has a use where its own test tries the like, or the canon has the assistant propose such things. (2) Asked in a member's own words, the assistant may propose a step, a standing request, a guide or a calculation, and raises nothing unasked. *Tradeoff:* asked what is worth citing, it can only say so. (3) *Reading* of `qtt0qv`: no part judges whether two sides conflict, since a run reads more than the two. It is done only as the receiving op of work that asks for it. *Tradeoff:* a check that meets a seeming conflict raises a question, and the label comes by that work. (4) *Reading* of `gws219` and `0gw5ah`: exploring proposes no passage and no reading, and asks for no capture. *Tradeoff:* it finds a document, never the very passage. (5) A check proposes no words for a case; those come by the work `slice/case-drafts` asks for. (6) What is stated of an action, a comparison with what norms require, and what concerns a text to be sent stand with checks and plans (`edrpre`, `n6hchy`). (7) An op has one use, though what it proposes may be of several sorts. (8) The type ties an op's nature, its use and what must be said of it, so an op that proposes can't be given as one that reads.

## Left open

- Which proposing use an op has is the composition root's word, which the type can't check. The page names the use for the ops where it isn't plain.
- `app/plane`, with `slice/assistant`: the work that judges a pair, and that recommends respects, must be given with `only` set to what shows the two sides.
- `slice/assistant`'s contract still declares the items taken over here, until its own paper takes them out. Nobody uses either.
- No question for Bob.

## Known faults

None is known to be open.

## Notices

None stands on the two packages this changes, and this closes none. Those below stand on packages that `edge/words` only uses. This branch adds one vocabulary there, of `slice/run-kinds` alone, and touches nothing they speak of:

NOTICELIST

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emhh9YZu8pKScEPNya
