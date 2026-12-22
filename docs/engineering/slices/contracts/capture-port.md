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
