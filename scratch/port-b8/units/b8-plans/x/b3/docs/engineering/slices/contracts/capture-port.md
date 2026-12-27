# `intake/capture`: report on the contract

22 December 2026, branch `claude/contract-capture`. Mode: contract only, no implementation, nothing bound.

**Done.** `packages/intake/capture` scaffolded as the merged ones are (package file, project files, `CLAUDE.md` with its 15 keys generated, root reference, lockfile) and `contract.ts` written with `declare` items and no `src/`: captures of an address, requests, uploads, what comes from the inbox or a published case, material limited to projects, what is held of a document, pages, archives, links, the held list, release, set-aside and retirement, redaction and expunging. The account of it is `capture.md`: 30 limits a member would meet, 17 choices, what others must change, 11 questions (3 for Bob).

**The brief and the canon differ on one point.** The task lists the inbox, consent and withdrawal. The canon gives them to `intake/sources` (`zrp515`), with its reason. The contract follows the canon and offers what the inbox needs (`waitingFiles`, `admitPulled`, `registerPaidReader`). If the coordinator meant otherwise, that is a change of packages, not of this contract alone.

**Tests.** None kept, dropped, added or run: a contract round runs none (`RULES.md` 6). The old test files were not opened, so they are not triaged. For the build, from survey A §6 and the old requirements:
- carry over: the archive suites whole (ambiguous, nested, link, over a limit), interrupted fetches and uploads stopped at each step, a large body within memory, the held list with hidden questions, a second sighting, the link classes and three verdicts, set-aside and restore, release refusals;
- drop: refusal numbers and served sentences, operator and daemon stamps, stage timings, the daily archive budget, the co-archive setting, "reading does not wait for the scan";
- new: every answer, count, edge and refusal with a document limited to projects present and absent; bytes held in confidence then fetched publicly; an expunging under a hold; a redacted copy whose reader may not see the original.

**Checked.** `turbo run typecheck` on the package passes; `biome check` is clean; the titles of all 185 entries cited were written from the canon as it stands.

**Contract changes elsewhere.** None made. Asked for in `capture.md`. These block the build: `kernel/provenance` (a second home beside a limited one; three routes), `kernel/record` (who may release a limited document), `kernel/authority` (active members), `kernel/store` (a store of derived files), `intake/fetch` (`judgeOrder`). `looks.md` should say that capture, not operations, fills the log's reader for `request`.

**Rests on `claude/below3`, not yet on `main`:** `expungeHistory`, `expungeDocument` and `registerNewerDocumentsReader`, and `kernel/notice`. The contract types nothing against them.

**Notices.** The package has none open.

**Provisional,** as told: a file no scanner can clear (`57ccjg`), who takes over what paused (`takeOverCaptureRequest`), a withheld source's grade and outside AI programs (neither touched).

**Not read.** The old source of `capture`, `acquisition` and `capture-requests`, and their tests: only their requirements, long lines cut short, and file lists. Of `kernel/authority`, `credentials`, `substrate/ties`, `found/signatures` and `recognisers`, the parts used here. Of the entries cited, those the package implements were read whole, and some others by title and first lines.

**For the blind check, where a fault is likeliest:** `Purpose` in every read that could show it; `finishUpload`, `captureAddress` and `openToTeam` around bytes held in two places; `approveRedaction`'s provenance; `heldAt` and `linksOf` with a limited target.

## Fixes

22 December 2026, from the blind check (`capture-verify.md`). 29 findings: 29 fixed, none rejected. The package has no code, so no test could be written and none was run (`RULES.md` 6); each fix is a promise, a type or a code of the contract, type-checked. The limits are now 42 and the choices 20 (`capture.md`).

- **V1** fixed: two documents are compared for repetition only where every reader of the later may see the earlier (`digestsOf`), so no answer or list tells of a limited one.
- **V2** fixed: an arrival is a second sighting only of a document of the same sight and, where limited, brought by the same member; any other is a document of its own (`AlreadyHeld`, `finishUpload`; limit 25). It widens T1.
- **V3** fixed: each receipt is lowered by itself before the strongest is taken; `PaidReader` is asked of an arrival, never of a fetch that was not signed in.
- **V4** fixed: a signed-in capture works in its member's call alone; what is left waits as `needs_login`, for `retryCaptureRequest` (limit 8).
- **V5** fixed: `v4374t` is followed. A fetched shell is rendered in its place or not captured (`application_shell`), and the look is indeterminate. `Completeness.shell` and its caution stay for a file a member brings, which `229tgk` admits.
- **V6** fixed: `DocumentExpunged.stillHeld` tells the caller of what they may see; `expungedStillHeld` feeds each other holder to whoever may act on it. Redaction does the same.
- **V7** fixed: a file of a limited archive that is held openly is named in the archive's entries and recorded nowhere else.
- **V8** fixed: approval is refused `copy_not_in_use` until the copy may be read; `Redaction.heldFrom` says why.
- **V9** fixed: `CaptureStart.systemKnown`.
- **V10** fixed: `RunReader` answers whose run it is. A run's request never pauses: it ends with its run or in a day.
- **V11** fixed: "newer" is what the source served after it last served this one, second sightings included, and a repeat is left out only when it repeats the version just before it; `AddressVersion.last` shows it.
- **V12** fixed: `AskedBy` has another package's act; `requestsUnder`, and `requestsEnded` in place of `runRequestsEnded`. Nothing "finishes" a request, and the words are gone.
- **V13** fixed: `HeldDocument.note`, and `OpeningTells` names the note, the name, the setting, the accounts and the reasons.
- **V14** fixed: `HeldDocument.redacted` tells every reader of a copy what was withheld, why, and who made it.
- **V15** fixed: every route of provenance is an observation's route; `AddressVersion.by` has `no_address`, and both instants are stated for it and for `stated`.
- **V16** fixed: `documentPages` and `sheetRows` are in the limits. They are judged by the package that reads, since counting them reads the file (`81qzj2`; limit 13).
- **V17** fixed: the code names the kind (`over_limit_pdf`), whose figure is in `CAPTURE_LIMITS`; the caller has the size, and an import's detail says how much had come.
- **V18** fixed: an imported file has the lower of its publishers' letter and B, C where none is stated (`t036mr`; T9).
- **V19** fixed: an entry whose every half is withheld is absent with its asker; a paused request is seen through either half, or by all where it was for nothing.
- **V20** fixed: opening is never refused for bytes held openly elsewhere; an archive opens with all it is held as.
- **V21** fixed: `HeldDocument.repeatedBy` and `repeatsOf` reach every repeat whatever became of the earlier; one is released only by name.
- **V22** fixed: `requestsToPause` before a member goes, `requestsPaused` after.
- **V23** fixed: `given` states an address, or custody, or neither, never both; with neither the custody is the member's words on who gave it.
- **V24** fixed: the ticket is judged and spent as the upload begins (limit 15).
- **V25** fixed: the limits it names are listed, with those these fixes add.
- **V26** fixed: `crkvxx` was miscited (it is about standing, unattended requests) and is gone from `requestCapture`; T10 asks for one word there.
- **V27** fixed: `linksOf` chooses among the verdicts the call may see, and a hidden target reads as nothing held.
- **V28** fixed: all eight are closed types, from the packages that own the codes. The codes for TAR, GZ and 7z join them with the package that will read those.
- **V29** fixed: `amzw46`, `rmtktn` and `s4na5x` cited.

**Contract changes elsewhere.** None made. No contract uses this package's items (`slice/looks` and `substrate/organisations` name it in comments only). Newly asked for: `intake/fetch`'s `takeHandOver`, to be joined by the commit that begins the upload; `kernel/provenance`, more homes in T1 than before; `kernel/record`'s newer-documents reader, ordered by last serving.
