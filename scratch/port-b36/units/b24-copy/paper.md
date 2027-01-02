# Unit 6: a copy of the team says what it leaves out (`nnqypf8h2` `nxd5j2cr8` `npe5b36bf` `nw1wq7mcb`)
Read at claude/sm-b24-told2 (8a50054441) and origin/claude/br-case-holds (ea8991e169). Paths are under packages/.

**The chief decision: it is said of every copy, hold or none, in words that claim no hold.** The prompt says "only where it is so". The canon that the notices carry (`5871np`, from 1371) says "Each copy always says so, hold or none". Only that tells nobody anything: a line that stands only under a hold would tell of the hold to whoever takes, holds or puts back the copy, and to an administrator who can't see what it is on. The sentence at every removal goes the same way (edge/words src/words/removing.ts:5). So no code asks whether a hold stands or whether anything is locked. The notices' texts fit as they are.

## What is said now
- **Settings, Your team** (administrators alone): the note `screen.team.copy-lacks` (ui/settings src/copies.ts:380), always; and, where one can be signed for, the list "What a complete copy leaves out" from `lacks.complete` (:158). Neither names locked copies. The act's own words do already ("neither is a locked copy that may stay for a legal dispute", edge/words src/words/acts.ts:1877, 1881), but not that the Civicsmith is to be kept.
- **The tool:** before it begins a copy, each code of `COPY_LACKS[kind]` (tool/team-copy src/take.ts:474); when a copy is finished, checked, or given to be put back, each code that the copy's manifest states (session.ts:162 `describe`; put-back.ts:216). Nothing on locked copies.
- **Restoring:** `readCopy` hands on the manifest's codes (slice/restore src/fit.ts:128). It has no words of its own.
- **The page on holds** has the sentence, where the reader sees a hold that stands (ui/action src/hold.ts:70): "Keep this Civicsmith until the hold ends. A copy of your team doesn't carry what may be locked."

## What will be said, word for word
1. New code `held_copies`, last in both kinds. In settings (`export.held_copies`, edge/words src/words/codes/slice-export.ts):
   > What may be locked for a litigation hold is left out. A team under a hold keeps this Civicsmith until the hold ends. This is said of every copy, hold or none.
2. In the tool (`lacks.held_copies`, src/words/programs.ts), where "this" would be the wrong one as a copy is put back:
   > What may be locked for a litigation hold is left out. A team under a hold keeps the Civicsmith that the copy was taken from until the hold ends. This is said of every copy, hold or none.
3. The note `screen.team.copy-lacks` (src/words/screens.ts:5250), which also serves reduced copies and stands when nothing can be signed for. Its last sentence becomes two:
   > Like a complete one, it leaves out leads that their authors haven't shared, and what may be locked for a litigation hold. A team under a hold keeps this Civicsmith until the hold ends.

   An administrator who can sign reads it twice, as they do of leads today.

## What the restored team knows
- The rows of a hold travel, so the hold stands there too. What was locked doesn't: those tables never leave.
- Built already: whoever placed a hold from before, and the administrators who see it, are told by an item (`left_with_copy`, slice/litigation-holds src/items.ts:239; edge/words items.ts:152): "What may have been locked for this hold stayed in the Civicsmith that the copy was taken from. Don't delete that one before the dispute is over." Nobody else is told. **Nothing is added there.**
- It must not claim that something was locked, that nothing was, or that the locked copies are in it. "May" keeps to that in all three texts.

## Contracts
- slice/export contract.ts:352, before: `LacksCode = "sources" | "sources_unlocked" | "giver_words" | "waiting_files" | "earlier_parts"`; after: `… | "earlier_parts" | "held_copies"`. Its comment (:345) gains: "; and the copies that a litigation hold keeps locked (`held_copies`), which is said of every copy, hold or none, so that no copy tells whether one stands".
- src/lacks.ts: the code at the end of both lists, and the head comment says the same of it. `COPY_LACKS` stays a constant: that is the proof that nothing leaks.
- Unchanged: `completeCopyAsked`, `beginExport`, `ExportManifest.lacks`, `lacksOf`, `CopyRead`, `TeamCopyWordKey` (it takes each `LacksCode` by its type), the form of a copy, and the text that is signed.
- Used by: slice/restore (hands it on), tool/team-copy, edge/words (both lists fail to compile without the word), ui/settings (draws whatever comes). Nobody else has to act. `npe5b36bf` and the code of ui/settings need no line of source.

## Copies from before, and other releases
- **A copy whose manifest states its list** says what it said then; nothing is added. That is right: on main nothing is ever locked (no `destroyLocked`), so none left anything locked behind.
- **One from before copies stated a list** is read by `lacksOf` as a reduced one of today, so the new line is said of it. It holds no such copies, so this is true.
- **A copy under way as the release changes:** its manifest no longer stands (src/manifest.ts:278) and is made anew with the new list. A finished one keeps its fingerprint.
- **An older tool or Civicsmith** accepts a code it doesn't know; the tool prints it by its code (`program.other`).

## Cases
No new one: that it is the same with a hold and without follows from the constant. Old ones to bring up to date first: tool/team-copy test/workers/support.ts:604, taking.cases.ts:23, complete.cases.ts:30, putting-back.cases.ts:69 and :313 (the line comes after `lacks.earlier_parts`); ui/settings test/settings.test.ts:1083 and :1115, where the key `export.held_copies` is looked for. slice/export's cases compare with `COPY_LACKS` itself. To run once on the joint branch: slice/export, slice/restore, tool/team-copy, edge/words, ui/settings.

## Size, branch, order
About 30 lines with the cases (120 were foreseen). One builder, on a new branch from origin/claude/br-undo, which has the page on holds. Unit 2's branch changes other files of ui/settings (identity.ts, ops.ts, CLAUDE.md, a test of its own) and other lines of edge/words. Arch: fold "(Not built yet.)" out of `5871np` first, then close the four, since a fold raises notices anew. Before a team's first hold.

## Left out, and why
- **A copy of a copy.** Under one hold the third Civicsmith needs the first and the second kept; the texts name only the one it was taken from. The item told of the first when the second was put back.
- **The page on holds in a restored team** says "Keep this Civicsmith", and a member who sees the hold but neither placed it nor is an administrator isn't told of the earlier one. ui/action is Port's, and no notice asks for it.
- **A way from settings to the page on holds,** where an administrator reads who placed holds that they can't see (`unseen`). Useful before a Civicsmith is deleted, but nobody asked for it.
