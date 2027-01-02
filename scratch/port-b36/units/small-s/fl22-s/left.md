# fl22-s: what is left (branch claude/sm-22-s, head 0125eb84c, pushed; no pull request open)

WAITS for claude/sm-22-k (changes `substrate/norms`; no pull request yet) and claude/sm-22-g2 (883, open; `tools/world/src`, the same change of substrate-policies.ts as here).
On 26 December 16:20 UTC neither was in origin/main. Trial merges of this branch with main, k and g2 had no conflict.

## Done by the first landing worker
- `slice/contradiction` taken up here (small, settled, no unit held it): a side whose words are kept reads `held`, with `readInPart` true, by a rule and by a passage. One case in `holding.cases.ts`. `pnpm check packages/slice/contradiction` passed (102 tasks, 0 failed).
- 8de05117d (the mends after the blind check) read through; nothing found.
- Comments of `keptTexts` re-wrapped, nothing else; `substrate/norms` not run again for it.
- Question raised for Bob: `qprj4920v` on `5cajqx` (option 1 is built and recommended). Never raise it again.
- `canon merged --dry-run`: no contract notice. `package-keys --check`: in step.

## To do, once k and g2 are in main
1. Merge origin/main. k also changes `substrate/norms`: read `src/kept.ts` `passagesKept` against how k leaves a passage of an expunged document in `held`; then `pnpm check packages/substrate/norms` once, and `slice/content` only if norms' rule changed. Contract of norms is 96,913 bytes here: check its size after the merge.
2. `canon package-keys --check --since origin/main`; `canon merged --dry-run`; `canon notices --below intake/text,slice/content,slice/find,slice/contradiction,substrate/norms,app/plane`.
3. Open the pull request with the description below, brought up to date; unsubscribe from it. Look first whether another pull request has auto-merge on.

## Description, drafted
Meets the flaw notice `n41ymbjzx`: the assistant was given the words of a reading-room or paywalled standard, whose text is to be answered to no caller that is not a member (`5cajqx`).

### What it does
The assistant is given no words of such a text by reading, by a cited passage or by a search, and is told so. A member, signed in or away, reads as before.
- `substrate/norms`: `keptTexts` tells where a kept text lies in a document; `null` where there is none at all.
- `intake/text`: the slot `registerKeptTexts` and the one rule `keptFrom`, which sets together all documents of the same bytes. `readText` and `besideText` leave kept words out (`membersOnly`), or refuse `not_a_session` where nothing is left; `linesOf` and `passageText` refuse; `unitsNamed` gives `null`.
- `slice/content`: such a piece's words read `held` with `membersOnly`; a search of typings skips them; `proposeCitable` refuses.
- `slice/find`: such passages are in no hit or count, and the tally and "find in this" say so.
- `slice/contradiction`: a side whose words are kept reads `held`, with `readInPart`.
- `app/plane` fills the slot.

### How it was checked
Cases in intake/text, slice/content (over real norms), slice/find and slice/contradiction. `pnpm check` passed on norms, text, content and contradiction; find and app/plane passed whole before the mends to the blind check and were type-checked since, so `ci` runs them. Blind check: five findings; two mended, one mended in slice/contradiction, one raised as `nmsnp2n9k`, one is the question below. The mends were not checked blind again; the session that lands this read them through. (Add what is run after the merge.)

### Contract changes
Must act: none, for each. New: `keptTexts` (norms), `KeptTexts`, `registerKeptTexts`, `keptFrom` (text). Changed: `readText`, `besideText`, `linesOf`, `passageText` (its users, slice/find and slice/contradiction, in step here), `ContentWords`, `proposeCitable`, `TextTally`, `FoundInThis`. Comment alone: `unitsNamed`, `passageParts`, `besideOf`, `WordsAbsent`, `readContent`, `ContentSought`.

### Technical decisions, as the text of a harvest map section 6 item
**The words of a standard kept inside the team are withheld by where they stand, by one rule in `intake/text`** (26 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). It mends `n41ymbjzx` (items 531 and 533). (1) *Reading* of `5cajqx`: a place counts as in the text unless both are known to stand apart, and a passage whose place couldn't be told keeps the whole document. *Tradeoff:* a footnote, or a table beside a paragraph, may be withheld though it isn't the standard's. (2) Words are judged by the places they are of; those of an earlier reading are withheld wherever anything of the document is kept. (3) *Reading* of `d369t4`: a superseded standard's text stays kept, and of a passage that a later norm of the line holds too, the last says. *Tradeoff:* a place named by mistake stays closed to the assistant (`qprj4920v`). (4) All documents of the same bytes are kept together. (5) `slice/content` asks through `keptFrom`, not the norms, which start after it; unfilled, the slot keeps everything. (6) The scheduler's own call passes, since it answers nobody. (7) No new code: `not_a_session`, `held` and `part`, with `membersOnly`. (8) `passageParts` and `besideOf` still give all, or comparisons would find two empty texts alike; whoever answers a call from them asks `keptFrom`. (9) A title, an address, what a record states of a passage and a member's own quotation are not the text.

### What is left open
- Question for Bob: `qprj4920v`. Built as recommended.
- No known fault stands in what this branch changes, but the notices on `substrate/norms` below, which were there before. The same flaw stands in other packages' reads, each in its own notice, which needs `keptFrom` from this branch: `nbxr4md9s`, `nt6mkta8w`, `ncve2fek9`, `nzhc4csvx` (intake/interpretation), `nb58f9g8b` (slice/citing), `nx447cpvx` (substrate/datasets), `nmsnp2n9k` (substrate/entities).

### Notices
Closes `n41ymbjzx`, and no other. Lands past, by item 533 (each read on 26 December unless marked "id only"):
- On a package it changes: `nhekq2s1j` (norms, the feed says no set of a relation: a new feed field, not touched here); `nk29qkpb8` (norms, what stays of an expunged document: claude/sm-22-k's; drop it once k is in).
- On packages it doesn't change, each its own job: `nqfe2g4ne`, `n21zcw8gs`, `n8k331wqm`, `n6h98r47s`, `n1psj4xka`; and what each dimension keeps of an expunged document: `nyf25jxyw`, `nnkv475yw`, `nm0cjpkhb`; id only, read before opening: `n3j4w5ps3`, `nbpt7z43f`, `nmk948zbq`, `npgyc4c6c`, `n9451g4j7`, `n0yvv2abf`, `n6x6sw42v`.

(end with the two attribution lines the task gives)


# LANDED STEP DONE: pull request 888 open at 8038dd14f; main merged in; norms check passed; unsubscribed. Only ci and the merge remain.
