Contradiction's family as two packages, each with its own contract and code, landed together with everything that uses them. It is wave 9 of the splits of the packages over 100 KB (harvest map §6 items 525, 528 and 529).

## What it does

- **`slice/contradiction`** (contract 90,808 bytes): a candidate, its two sides, what was done on it and how it stands; the marks beside a side; what projects ask each other about a conflict; removing what may not be held; what a case must disclose. It never opens a candidate or keeps an act by itself: `CandidatesHold`, answered beside its handle and given to `slice/contradiction-acts` alone, does.
- **`slice/contradiction-acts`** (61,142 bytes): which two assertions are put side by side, how a pair is judged, and every act by which a member decides a conflict. It takes up a candidate as a question, and hands a question back to `slice/citing` when its conflict went, in the same transaction, then arms it once that has committed.
- **Money** (items 714, 773): an amount shows the standing of its money fact, a passage or a rule that of its document. Two amounts for one payment are a pair by the table at `CandidateState`, asked of `statesOf`; those told apart are counted. `not_read` is left for what nobody is known to have read, or what the call may not see. `superseded` is gone, and `standing` is a respect.
- A member is told before an act that opens what a hidden project's run found (`firstActOpens`, `takingOpens`). An observation expunged takes what was said of its conflicts with it, as a document does.
- **`substrate/datasets`**: `tableSources` names every document a table was declared from, as far as the call sees. By it a conflict on a table's amount goes when any one of them is expunged.
- **`app/plane`** and **`tools/world-contradiction`** start both. **`edge/words`** has the words of each under its package. **`ui/document`** offers `standing`, and leads a member who means a newer figure to how the two differ.

What is owed by others: `docs/engineering/slices/port/owed/w9-contradiction-acts.md` and `w9-contradiction.md`. Both papers have left `splits/contracts/`.

## How it was checked

- Each package was read blind against its contract. In the lower piece 13 flaws were found, in the upper four; all were real and are mended.
- The mend of the upper's four, `2bb5519b7`, has not been read blind. Whoever landed this read its diff. It has a case for each of the four but one form of the second (a question private to its asker), which the same line mends and the checker's own probe passes.
- `pnpm check` passed on `slice/contradiction`, `slice/contradiction-acts`, `substrate/datasets`, `slice/docket` and `ui/document`, and `pnpm typecheck` on the whole. After `main` was merged in (808, no conflict), `app/plane` and `edge/words`, the two packages that both sides changed, were run again and passed.
- `canon package-keys --check` is clean.
- No case shows: that `restingReader` counts an asking; an amount in a table's row whose document goes out of use or is limited; that the screen draws `standing` as a word; that it offers the sides' own passages for time and standing alone.

## Contract changes, and who must act

- `slice/contradiction` `SideShown`, `CandidateShown`, `RecommendationShown`: `ui/document`, at its next job, warns before a first act and before a respect is taken, and shows a side's standing with its source's words.
- `slice/contradiction` `ConflictAsking`, `ConflictResponse`, `WordsExpunged`: `ui/document`, at its next job, says by whom and why a project's words were expunged. Until then they are missing with no reason given, as on `main`.
- `slice/contradiction-acts` `concludeCandidate`: `ui/document`, at its next job, gives `acknowledged` and `limited`. The act refuses where one is needed.
- `slice/contradiction` `CandidateState`: a comment, which of several questions decides; none.
- `startContradiction`, `ContradictionStart`, `startContradictionActs`, `ContradictionActsStart`; the items that went up to `slice/contradiction-acts`; `tableSources`, `TableSourcesReader`, `TableSource` of `substrate/datasets`; all else: none, every user is in step here.

`canon merged --dry-run` raises three notices, all on `ui/document`, for the first three lines.

## Decisions, as the text of a harvest map §6 item

**A conflict, its two sides and how it stands are kept apart from the acts on it** (26 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). In `slice/contradiction` and `slice/contradiction-acts`, by items 714 and 773. (1) One hold, no handle, writes for the upper package alone. *Tradeoff:* one more class. (2) Of several questions a conflict was taken up as, the latest that is open or concluded decides; an earlier one's conclusion is kept. *Tradeoff:* who concludes the earlier sees the conflict decided by the later. (3) A difference that a question concluded is undone once that question is reopened, set aside, divided or concluded anew. *Tradeoff:* `contradictionQuestion` still shows it where none that stands names the respect, and doesn't say there that it was undone. (4) A conflict on a table's amount goes with any document the table was declared from. *Tradeoff:* it goes though another declaration stands. (5) Two amounts that are a candidate stay a pair whatever is learned since. (6) A leg rests on a row's amount only where its passage takes in the whole table. *Tradeoff:* a leg on the row's own cells reaches no conflict on it. (7) *Reading of `pqp2ac`:* other projects learn that a response was expunged, not by whom. (8) *Reading:* once every project holding a side has asked, they are named to each other though a question hidden from the asker decided the conflict, since a name left out would hint at it.

Smaller ones, for the record here alone:

- The questions to be handed back are listed as the expunging is heard of, and stay noted. Tradeoff: a small row for each, some with nothing to do.
- The daily look reads only what a purge may move, and until it nobody is answered of a conflict whose table lost a document to one. Tradeoff: a wake a day while such a candidate is held.
- A document gone counts for a conflict if the record held it as the conflict was raised, or it was declared since. Tradeoff: one declared in the same millisecond before, and gone since, counts too.
- Where an amount's standing is said row by row and not for it, it reads `not_read`.
- An AI that awaits its test is told so before its quotation or reason is judged. Tradeoff: a malformed text of its isn't named.
- An amount in a table's row names no document in `HELD_AMOUNT`, and is read again at each expunging. Tradeoff: work by their number.
- `through` of a pair is `null` where an entity's label can't be read; `main` gave its id.
- `precision` and `standing` have a vocabulary for each of their two meanings. Tradeoff: two names more.

## Left open

- `splits/ORDER.md` (wave 9) and `splits/README.md` (sizes) still call the family unlanded: untouched, to meet no other unit in those files.
- `slice/contradiction` stands over 90,000 bytes: whoever adds a promise makes a cut first.
- Both texts of `MACHINE_INSTRUCTIONS` are new and were never measured (`slice/assistant`, in its code).

Known faults: none. Questions for Bob: none; his answers `qe501ws1r` and `qz33zdg6k` are carried out.

## Notices closed by this pull request

- `slice/contradiction`: `n0febwv3y`, `np4yqcjs2`, `n8r6sp0a0`, `n2atpcpzj`, `n0fcppb25`, `nc85fdcgd`, `nqn2wz9ev`, `n3qjgaqkj`, `nmvekp1jh`, `nvp06gxkf`, `nwaqt42ed`, `necg8rna7`, `n5xvwpzyh`, `nrhpegsbs`. Of `n0febwv3y` the contract now tells it and the words are there; the screen's warning is the notice that the merge raises on `ui/document`. No act of this kind can arise until the assistant judges pairs.
- `slice/contradiction-acts`: `n0e5zrm71`, `n7vyqv7ex`, `n02z0za9p`, `n0kwm26by`, `n0zamxbxv`, `nzsb0tesp`.
- `ui/document`: `nd2ht9d8p`, `nnak31929`, `nwyqa6qhe`.
- `slice/inquiry`: `nwzbapbnm`, whose last part was the handing back.

## Notices left open below, and why this doesn't touch them (item 533)

`app/plane`, `edge/words` and `ui/document` use these packages; the branch changes none of them, nor anything these notices ask.

- `slice/registers`, written anew by wave 9's own unit: `n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`, `nkd028mj3`, `ns51gq5c6`, `ncfd20abg`, `nae866m3v`.
- `slice/import`, moved by wave 9's own unit: `nwyam7e8z`.
- `slice/docket`, wave 10: `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`, `nmkxs8sep`, `nwmx1y059`, `nftkqxdkn`.
- `slice/action`, `slice/determinations` and `slice/filings`, whose code is written by later waves: `nrc1mh7ag`, `nneeqyyyj`, `np71q4whx`, `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n5vtqatjy`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`.
- Home addresses, telephone numbers and photos in what is published (items 756 and 769), nothing that contradiction holds: `slice/publication` `nh4r66rgp`, `nn0bvdwv0`; `slice/case-facts` `nk9v8h8fs`, `nkbsefffz`, `ns23mdbj0`, `nwygsmhfd`; `slice/case-judging` `n7aqs4ssz`, `n8jb54py3`, `ng7bjf55w`, `nhvjbqsyj`; `slice/review-copies` `nzp6r9we3`; `tool/case-checker` `nht6agymd`.
- What a court order names (item 606): `slice/network` `nhznt452y`.
- An administrator's powers: `slice/public-read` `nkj0kn8ec`. A reason that begins with a web address, in an export: `slice/export` `n7gkjtvqd`.
- Marking a question for watching, which needs a new reader of `slice/inquiry`: `n5pfr92cg`.
- `slice/projects`, for its family's own pieces: `njmekaycm`, `ndqwb1yt1`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ejo7mHJp7qf4ztwgAs
