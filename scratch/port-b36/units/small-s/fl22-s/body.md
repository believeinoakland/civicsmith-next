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
Cases in intake/text, slice/content (over real norms), slice/find and slice/contradiction. `pnpm check` passed on norms, text, content and contradiction; find and app/plane passed whole before the mends to the blind check and were type-checked since, so `ci` runs them. Blind check: five findings; two mended, one mended in slice/contradiction, one raised as `nmsnp2n9k`, one is the question below. The mends were not checked blind again; the session that lands this read them through. After main was merged in, with no conflict: `pnpm check packages/substrate/norms` passed; main had changed no other package that this branch changes, so `ci` runs the rest. `canon package-keys --check` is in step, and `canon merged --dry-run` raises no contract notice.

### Contract changes
Must act: none, for each. New: `keptTexts` (norms), `KeptTexts`, `registerKeptTexts`, `keptFrom` (text). Changed: `readText`, `besideText`, `linesOf`, `passageText` (its users, slice/find and slice/contradiction, in step here), `ContentWords`, `proposeCitable`, `TextTally`, `FoundInThis`. Comment alone: `unitsNamed`, `passageParts`, `besideOf`, `WordsAbsent`, `readContent`, `ContentSought`.

### Technical decisions, as the text of a harvest map section 6 item
**The words of a standard kept inside the team are withheld by where they stand, by one rule in `intake/text`** (26 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). It mends `n41ymbjzx` (items 531 and 533). (1) *Reading* of `5cajqx`: a place counts as in the text unless both are known to stand apart, and a passage whose place couldn't be told keeps the whole document. *Tradeoff:* a footnote, or a table beside a paragraph, may be withheld though it isn't the standard's. (2) Words are judged by the places they are of; those of an earlier reading are withheld wherever anything of the document is kept. (3) *Reading* of `d369t4`: a superseded standard's text stays kept, and of a passage that a later norm of the line holds too, the last says. *Tradeoff:* a place named by mistake stays closed to the assistant (`qprj4920v`). (4) All documents of the same bytes are kept together. (5) `slice/content` asks through `keptFrom`, not the norms, which start after it; unfilled, the slot keeps everything. (6) The scheduler's own call passes, since it answers nobody. (7) No new code: `not_a_session`, `held` and `part`, with `membersOnly`. (8) `passageParts` and `besideOf` still give all, or comparisons would find two empty texts alike; whoever answers a call from them asks `keptFrom`. (9) A title, an address, what a record states of a passage and a member's own quotation are not the text.

### What is left open
- Known faults in a package it changes, there before and not touched: the two notices on `substrate/norms` below.
- `claude/sm-22-k` takes main in after this, and looks at `passagesKept` in `packages/substrate/norms/src/kept.ts` against how it leaves a passage of an expunged document. 883 (`claude/sm-22-g2`) makes the same change of `tools/world/src/substrate-policies.ts`, and takes main in after this too.
- Question for Bob: `qprj4920v`. Built as recommended.
- Known faults, in packages this branch doesn't change: the assistant is still given words of a kept text by their reads. Each has its own notice, which needs `keptFrom` from this branch: `nbxr4md9s`, `nt6mkta8w`, `ncve2fek9`, `nzhc4csvx` (intake/interpretation), `nb58f9g8b` (slice/citing), `nx447cpvx` (substrate/datasets), `nmsnp2n9k` (substrate/entities).

### Notices
Closes `n41ymbjzx`, and no other. Lands past, by item 533 (each read on 26 December):
- On a package it changes: `nhekq2s1j` (norms, the feed says no set of a relation: a new feed field, not touched here); `nk29qkpb8` (norms, what stays of an expunged document: `claude/sm-22-k` meets it).
- On packages it doesn't change, each its own job:
  - the same flaw in another read, which waits for this branch's `keptFrom`: `nbxr4md9s`;
  - what a dimension keeps of an expunged document, which has nothing to do with who may read a kept text: `nyf25jxyw`, `nnkv475yw`, `nm0cjpkhb`, `n3j4w5ps3`, `nbpt7z43f`, `nmk948zbq` (and a focus reader it lacks), `npgyc4c6c`, `n0yvv2abf`, `n6x6sw42v`;
  - the values a proposed match of two people keeps: `n9451g4j7`;
  - `nqfe2g4ne` (`kernel/record`, where a hold finds a project's bundle);
  - `n21zcw8gs` (`slice/determinations`, a search and the notes on a standard's rows; it can ask `keptTexts`, new here, which takes no call);
  - `n8k331wqm` (`slice/case-document`, how deep contradictions were looked for);
  - `n6h98r47s` and `n1psj4xka` (`slice/case-preparation`, when a held case stands).

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
