# The contract of `intake/capture`: integration

22 December 2026, branch `claude/contracts-intake`. It merges `claude/contract-capture`, then `origin/main` (to pull request 139), which brings the canon folds of item 315 and the contracts of the published record. Neither conflicted; the root `tsconfig.json` holds every package and `pnpm install` leaves the lockfile unchanged. Capture has its notes (`capture.md`), its blind verification (`capture-verify.md`: 29 findings, 29 fixed) and its report (`capture-port.md`) beside this file. What Bob is to answer or know of is in `FOR-BOB-intake.md`: one question, 42 refusals and limits.

## Made here so that the units fit

- **`intake/fetch`: `judgeOrder`,** which judges an order as `fetchAddress` does and sends nothing, so capture refuses a request as it is made. It opens no login, so `login_unreadable` shows only at the fetch.
- **`intake/fetch`: `takeHandOver`'s comment.** The ticket is spent in the commit that begins the upload.
- **`intake/fetch`: three citations** (`qpt20g`, `x05tda`, `yx50q3`) take the titles item 315 gave them. All of capture's 186 citations match the canon as it stands.
- **`looks.md`:** capture, not operations, fills the log's reader for `request`.

**`found/runtime-limits` needs no new row,** though `capture.md` asks for two. A file of no known kind already has one (`wholeReadRow` answers the PDF's, 100 MB), and the size of an upload's part is capture's own constant, `UPLOAD_PART_BYTES`.

## Checked

The whole tree type-checks, and Biome is clean on what changed. No package was changed by two branches, and the two packages touched have no code to test, so no test was run. `ci` runs the rest.

## Left open: capture and fetch, from item 315

Settled, but not small: each needs types in both packages, and fetch's half was already listed in `FOR-BOB-level0-sorted.md`.

1. **The team's setting for public archive saves** (`2vvmf0`, `y830vm`). Fetch keeps the setting, with an administrator's op and a reader. Capture's `ArchiveSave` then takes a third value, "as the team has set", for `captureAddress`, `askForCapture`, `requestCapture` (which now asks none) and `StandingOrder`. `capture.md` choice 20 falls.
2. **The assistant's use of a login at the member's direction, in a live session of theirs** (`129dhy`, `q9qeww`). Fetch's `Order`, `kernel/provenance`'s receipt and `kernel/credentials`' secret must admit it first; then capture's `captureAddress` and `retryCaptureRequest`, which admit only a member's session. A source that charges still takes the member's own act.

If Bob answers his question with B or C, `OriginalKept`, `original_open` and limit 37 change, and `kernel/record` must be able to limit a document already open.

## Left open: changes other packages must make

| Package | Change | Blocks |
|---|---|---|
| `kernel/provenance` | More than one home for the same bytes: one for each sight and, where limited, each member who brought them in, none told of another (T1) | capture's code |
| `kernel/provenance` | Routes for a page's part, a member's own browser (fetch asks too) and a redacted copy | capture's code |
| `kernel/record` | A type's owner says who may release a restriction: here the member who brought it in, and a project's owner only once they have left | capture's code |
| `kernel/record`, on `claude/below3` | "Newer" is by when the source last served each document | `newerDocuments` |
| `kernel/authority` | The reader of active members (fetch and bias ask too) | capture's code |
| `kernel/store` | A third kind of file store, for files the system derives (the picture of a page; file safety's safe views) | capture's code; `intake/file-safety` |
| `kernel/store` | The hold on an expunging's act and tombstone, and the hold check outside a purge (`../BELOW.md`) | expunging |
| `kernel/notice`, on `claude/below3` | Kinds for a capture completed while its member was away, a request paused, an expunging under a hold, and one whose bytes stay elsewhere | those notices |
| `found/formats-container`, or a sibling | List and cut TAR, GZ and 7z (`w55c14`) | those three kinds |
| A new foundation package | Redact PDF, office and text files, each proved by reading the copy back. No package in the plan owns it | redaction by Civicsmith |
| The package that removes a member | Shows `requestsToPause` first | - |
| `substrate/analysis` | Its `CaptureReader` is filled by `intake/file-safety`, never from capture's part reader | the safety gate |

The kernel's changes were not made here: `claude/below3` is reworking those contracts. What is asked of the packages above, and of the composition root, stands in `capture.md`. **For the next stage:** `intake/file-safety` judges `filesArrived`, reads by `rawFiles` and calls `useJudged`; `intake/sources` holds the inbox, consent and withdrawal (`zrp515`) and works through `waitingFiles`, `admitPulled` and `registerPaidReader`.

## Technical questions, for the coordinator

The contract follows each recommendation meanwhile. T3 is settled, and T7 blocks nothing.

| Question | Recommended |
|---|---|
| T1 one home for bytes (`jar177`, `ep3cxn`) against material limited to projects (`72kdx3`) | a home for each sight and, where limited, each member; fold both. It changes `kernel/provenance`, so decide it first |
| T2 information ids carry a sequence and a slug (`a7ncz0`), or are opaque (`dcw5xt`) | opaque, by recency; fold |
| T4 the stable digest (`0khz0t`) against new bytes, new document (`78jct7`) | both hold, in time; say so in `78jct7` |
| T5 a restricted tier for originals (`xq84nv`) | wait for Bob's question 1; the notes would settle it as limit 37 |
| T6 "computed adjacency" (`0jk819`) is defined nowhere | the addresses an archive's index lists in a held document's folder, given by `intake/fetch` |
| T8 who keeps what a capture was for (`1zj258`, `ceh9dm`) | capture, apart from the document; say so in `1zj258` |
| T9 an imported file's grade (`t036mr`) | the publishers' letter, B at most, C where none is stated; fold |
| T10 `crkvxx` seems to forbid the assistant's requests that `rf0e22` allows | add "standing" to `crkvxx` |

## The worktrees of the next stage

From this branch: `/home/user/wt/c-file-safety` on `claude/contract-file-safety`, and `/home/user/wt/c-sources` on `claude/contract-sources`.
