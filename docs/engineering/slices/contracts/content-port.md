# `slice/content`: report on the contract

22 December 2026, branch `claude/contract-content`. Mode: contract only; no implementation, nothing bound.

**Done.** `packages/slice/content` did not exist. It is scaffolded as the merged ones are (package file, project files, `CLAUDE.md` with its 11 keys generated, root reference, lockfile). `contract.ts` is written with `declare` items and no `src/`: a piece of content and its standing; marking, typing and attesting; a part as a picture; a passage in a member's language; whether it survives into a newer copy; a member's own account; marks on photos, and how each document travels in a case; what those who cite, search and remove need. The notes are `content.md`.

**The brief and the canon.**
- The brief's steps 3 and 4 (implement, port tests) do not apply in this mode, and none was done.
- It has `found/redaction` make the covered and cleaned copies. `found/images` does; the contract follows the canon.
- The package's `CLAUDE.md` and `contract.ts`, which it says to read first, did not exist.

**Tests.** None kept, dropped, added or run (`RULES.md` 6). For the build, from the old requirements and survey B §6:
- carry over: golden addresses; the same passage cited twice is one piece; stale one-way; a typing raised only by a second member, and neither text's attestation raising the other; page 3 rewritten is not "carried forward"; the five grades, each with its cause; a history not read is never "no newer"; a mark withdrawn is kept and the copy follows; a copy changed and changed back still lapses;
- drop: migrations, words, declared ops, listeners in module order, figures for `op=stats`, the extent grammar's (now `found/passages`');
- new: every item for a document the caller can't see, is out of use, or is being read; `contentOfDocument` and `readContent` equal field by field whether a hidden project had the piece made or not; an expunging, the words gone from every table; two packages holding one derived digest.

**Checked.** `tsc -b` on the package passes, forced, and `biome check` is clean. Each of the 115 cited titles equals the canon's. No other package was changed, so none was type-checked.

**Contract changes elsewhere.** None made. Asked for in `content.md`: `substrate/ties`, `kernel/record` and `kernel/store` block part of the build; `slice/case-document`, `slice/publication`, `intake/capture` and `found/passages` are smaller.

**Notices.** The package has none open.

**Decisions.** 17 that a member would meet and 11 of structure, each with its tradeoff, in `content.md`. The four that most deserve a second look: who marked a passage is never named (11); an observation is kept to its project by default (16) and can be withdrawn (18); marking a photo needs no capability (19).

**Questions.** One for Bob: Q1, reading a captured document in one's own language. The contract offers it meanwhile. Technical: T1 to T5, each recommendation followed meanwhile.

**Provisional.** `qjay4vwee` (a redacted document's original) is not touched.

**Not read.** The old sources but for `content`'s ops and tables and the marks in `case-carriage`; their requirements by their opening lines, long ones truncated; the old tests not at all. Of the contracts it rests on, the parts used here; `intake/sources` by its list of items only. `slice/inquiry`, `find`, `assistant` and `case-preparation` have no contract: what is said of them is inference from the surveys.

**For the blind check, where a fault is likeliest:** `MadeBy` and `contentOfDocument` (what tells of a hidden project); `registerCited`; `ContentStanding` against `Earned`; `Carried` for files that came by several routes; `typePart` before a reading; `portionEarns` against what ties can tell; `carriageLapsed`.

## Fixes

22 December 2026, after the blind check (`content-verify.md`). 24 findings: 24 fixed (V19 in part), none rejected. The package has no implementation, so no test could be written; what each fix needs tested is listed below. Type check and `biome check` pass.

- **V1** fixed: a piece is made by a member or the assistant, marked and cited alike; `system` is an observation's own whole and nothing else. `cite` makes none in any other call.
- **V2** fixed: cleaned copies are made once a member's document is in use, whatever relies on it. `not_made` is gone, and `waiting` counts from the document's coming into use.
- **V3** fixed: a piece is named by document and address (`PieceNamed`, `PieceAsked`) in every item that took an address alone; what is known of it in one home shows in no other.
- **V4** fixed: `ContentShown`, `Content` and `Earned` say that an observation was withdrawn, and it earns no letter; `withdrawObservation` sets off the record's `cascade`, cause `source_status`. What `kernel/record` lacks for citers below content stays asked for in `content.md`.
- **V5** fixed: `markCitable` is authored, for members; `proposeCitable` proposes, for the assistant.
- **V6** fixed: `digest` is of all the piece's words; a piece longer than `KEPT_WORDS_MAX` is refused (`attesting_over`).
- **V7** fixed: `translateContent` is authored, reversible, with an effect outside. Q1 is untouched.
- **V8** fixed: a photo's copy has one state of five (`PhotoCopyStands`), `waiting` among them, and the consumer makes it; a recorded mark or withdrawal stands whatever becomes of the copy.
- **V9** fixed: `current` beside `stale`; attesting is judged by the document's current chain.
- **V10** fixed: `Carried` says whether the archive travels, and why not; `carriageLapsed` covers it.
- **V11** fixed: a file from an imported case is as one a member supplied.
- **V12** fixed: with V8, `held`.
- **V13** fixed: `survivesIn` refuses `document_not_in_use`; two causes added, `there_refused` and `there_without_text`.
- **V14** fixed: A and B are byte for byte; a word is what stands between white space, as written.
- **V15** fixed: the words come with their stretches, each saying whether it is the document's or the envelope's, hidden, or a machine's.
- **V16** fixed: the typed step names no instant.
- **V17** fixed: `expungeObservation`, and `observationsExpungedUnderHold` for the package that keeps the holds.
- **V18** fixed: a mark says only whether it is the caller's own; who withdrew one is still named, as `jbyp51` asks.
- **V19** fixed as far as this package can: `CLAUDE.md` names those rules and the package that holds each. Moving the links is a fold (T1), the coordinator's.
- **V20** fixed: the assistant is dropped from `newerCopiesOf`.
- **V21** fixed: the digest stays with `not_kept`.
- **V22** fixed: `words_not_kept`, `attestation_withdrawn`, `observed_at_unreadable` and `observed_at_ahead`, `not_an_owner`.
- **V23** fixed: `below` finds letters alone.
- **V24** fixed: comments wrapped again.

**Contract changes, with the reason.** Those the list names; no other package's contract uses any item of this one, so none was type-checked for it. **Nothing asked of others is new**, but that the package that keeps litigation holds follows one more feed.

**Decided here** (tradeoffs in `content.md`): 11, 15, 18 and 22 changed; 28 to 33 and structure 12 new. Q1 is now 34.

**To test when it is built:** a mark and a citation of the same place answered alike; `howItTravels` equal with and without a case; one passage in two homes, its attestation in one alone; a withdrawn observation in every read, and its citers flagged in another scope; a passage of 100,001 characters refused; a stop between a mark and its copy; a chain left and come back to; an archive with one picture; a held photo with marks; a decimal point moved is C; a comment within a whole document's words; one typing twice, a minute apart; an expunged account gone from every table.
