# What pull request 935's description must say of `flb2-q2`

For whoever writes the description: this stands beside `small-k/flb2-k/pr.md`. It clears, for `substrate/norm-binding`, `money-sums`, `obligations`, `datasets` and `analysis`, the known fault `nyvvgkc2t` that file names; the other five of 940 are `flb2-q1`'s, and the first five are unit P's. 

**Joining it with claude/sm-b4-q1.** Two conflicts, tried on 26 December 2026 against 06282d81c: `packages/substrate/norm-binding/src/expunged.ts`, where q1 only moved the line `files: false` (take this branch's side whole), and `packages/substrate/money/src/standing.ts`, where this branch has only what `main` brought and q1 its own change (join `main`'s `Placed` with q1's `Said`; q1 meets the same conflict with `main` alone). Each branch compiles by itself.

## What norm-binding, money-sums, obligations, datasets and analysis read in a letter's old file is hidden at once and goes, once a passage of the letter went (`flb2-q2`)

- All five state `files: true`. What each read out of a letter's old file is hidden from the moment the file gives way, though a hold may keep the rows, and is removed by the act the file followed. What is read in the copy stays. The same question hides what was read in a document from the moment it is deleted, no more first from the consumer's run.
- Each names what went under a hold in its feed (`gaveWay`).
- Whoever may see the letter is told that something read there was removed, and the day, by `removedNotes` of `kernel/passages` alone:
  - norm-binding: the answer whether a norm binds a body (`removed`), as on a party; the lists of whom a norm binds (`adoptionsRemoved`, `impositionsRemoved`).
  - money-sums: a check's parameter and the share of an amount check (`removed`, `shareRemoved`).
  - obligations: a duty's passages and the reason of its proposal, an entity's list of duties, a duty's occurrences (`passagesRemoved`, `whyRemoved`, `removed`).
  - datasets: how settled a table's data is said to be (`standingRemoved`), and on the letter that a table went (`tablesRemoved`).
  - analysis: that a calculation went (`Staled.removed`), and what went of what makes a target bind (`targetRemoved`).
- Mended on the way: a proposal of whom a norm binds that went while a member took it up threw, and is refused `proposal_unknown`; an ask being written from a table that is shown no more stops; between a document's deletion and the consumer's run `staleSince` of analysis told nobody of what had gone, and a reader's position could pass it by; a workbook whose file gave way while it was read is refused `capture_unknown`.

## Known faults

None shows while no letter's file gives way: `removePassage` refuses every document until `registerSentLetters` is called, and nothing on `main` or on this branch calls it. **Each must be mended before it is.**

- `substrate/standards`: which edition was in force for a body goes by `adoptionsOf`. Once the newer edition's adoption went with a letter, the older is answered as in force, with nothing said (`tnxf4b`).
- `slice/success-records` and `slice/determinations`: the same where such an adoption is a premise of what they answer. `slice/determinations` also doesn't say what its `NormShown.binds` carries (`removed`), drops the second day's for an act of two days, and has a case's check fall by the note alone (`markOf`).
- `slice/case-checks`: whoever prepares a case isn't told what went of the answer whether a standard binds. Nothing of the note is published.
- `slice/contradiction`: follows no files; a conflict's words that were read in a letter's old file, passages included, stay.
- `slice/reevaluation`, `ui/subjects`, `ui/document`: don't show the notes yet, so a member finds a field empty and isn't told why.

By the contract only, for the packages that they rest on stand on other branches: a duty or a calculation that rests on the old file by a money fact alone (`flb2-q1`), and one by a norm's text, an in-force answer or an event read in it (unit P). They hold once those are in, and no test here runs them together.

## How it was checked

- `pnpm check` passed for the five, `edge/words` and `substrate/standards`; and, with `main` merged in at 3d75da316, for `edge/words`, `app/plane` and `substrate/standards`. The packages that use these and that nothing here changes were type-checked, and their tests not run: `ci` does that.
- A blind check was made by two readers. Of their findings all but two are mended in code; one is mended in a comment, and one is rejected as code in norm-binding and stands above as `substrate/standards`'s. No blind reader has seen the mends.
- One new case each in obligations, datasets and analysis goes with them. The one of datasets was seen to fail on the code before; the others weren't run against it.

## Contract changes, and who must act

In full in `docs/engineering/slices/port/owed/flb2-q2.md`, under "Must act".

- `substrate/norm-binding` (`binds`, `bindsAt`, `bindsWithout`, `BindingRead`). Must act: `slice/determinations` (type `NormShown.binds` as `BindingRead`, give either day's note, leave `removed` out of what `markOf` seals), `slice/case-checks` and `substrate/standards` (hand `removed` on, and publish none of it).
- `substrate/norm-binding` (`adoptionsOf`, a comment). Must act: `substrate/standards`, `slice/determinations`, `slice/success-records`. (`WhomItBinds`). Must act: `ui/subjects`.
- `substrate/money-sums` (`CheckParameter`, `AmountCheck`). Must act: `ui/subjects`.
- `substrate/obligations` (`Obligation`, `obligationsOf`, `Occurrences`). Must act: `ui/subjects`.
- `substrate/datasets` (`Table`, `tablesRemoved`). Must act: `ui/subjects`, `ui/document`. (`TableSourcesReader`). Must act: `slice/contradiction`.
- `substrate/analysis` (`Staled`, `staleSince`). Must act: `slice/reevaluation`. (`Calculation`, `Trial`). Must act: `ui/subjects`.
- The rest of the five, comments: must act: nobody.

`canon merged --dry-run` states all of these. It names one that isn't stated, of `flb2-k` and not of this unit: `slice/case-evidence` `readyEvidence`, a comment. The page `flb2-k.md` needs the line "`slice/case-evidence` `readyEvidence` -> none", as that unit's pr.md says already.

## Technical decisions, for harvest map §6 (with the item of `flb2-k`; the number comes from the discussion session)

> **Whom a norm binds, sums, duties, tables and calculations follow a letter whose file gave way** (`flb2-q2`; `tnxf4b`, `3d7khy`, `xr88q9`, `5cajqx`; the notes decided by the discussion session, 26 December 2026). (1) Whether a norm binds a body tells of what went as on a party; the norm's own lists tell whoever sees the letter that one went, not of whom. *Tradeoff:* who couldn't see a confidence reads the answer without a word, and reads on the norm that something went. (2) A later adoption or imposition of the same norm for the body ends that note. *Tradeoff:* also where it says something else. (3) A list of duties tells whatever modality is asked for. *Tradeoff:* a list of powers may say so of a duty. (4) A recorded change, or a duty of a list, is told of only to who sees all else that it took. *Tradeoff:* where one of those is itself gone, nobody is told. (5) A duty that names the letter as its matter alone stays. *Tradeoff:* if it arose from the passage that went, nothing says so. (6) A calculation over the old file goes for good, even where the copy says the same. *Tradeoff:* its acceptance isn't carried over. (7) *Reading* of `5cajqx`: datasets and analysis tell nothing to a caller that any word of the letter is kept from. *Tradeoff:* the assistant may not learn that a table went. (8) What went of what makes a target bind is asked anew at each read. *Tradeoff:* a calculation made before the norm came to bind says so too.

Smaller tradeoffs, on the page: a frozen table of uses with a power whose matter is a proceeding, or frozen before the power's grounds were kept, is told of nowhere once that power went; where a letter's file gives way and another document of the same table is deleted before one firing, the letter is named though the table may have gone with the other.

## Left open

- For the coordinator: whether `targetRemoved` was meant to be shut out by the discussion session's answer to ASK 4 ("no further place"). It was read as being of a calculation that went. If not, it comes out: one function in `src/compute.ts`, two optional fields and a sentence in `src/model-uses.ts`.
- For Bob: nothing.

## Notices

- Met for these five: `nyvvgkc2t` (`kernel/passages`). It closes once `flb2-q1` and unit P are in too.
- Passed by, each another unit's: `nq7gh8sab` (`substrate/analysis` `addWorkbook`; pull request 951), `nv1vmzgtd` (`substrate/datasets` `declareTable`; a unit of its own with `found/register-files`), `nedtcxjvg` (a document itself expunged; after 935).
- `n3c29sf2w` (`substrate/datasets`, `5871np`, item 936): the key by which the marks of what was removed are read goes along in both kinds of a team's copy. It asks nothing of datasets: item 936 leaves the secret of a table's stand-ins out of every copy, and that is the only key held here (`STAND_IN_KEY`). It can be closed by this pull request.
