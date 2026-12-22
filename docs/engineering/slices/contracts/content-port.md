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
