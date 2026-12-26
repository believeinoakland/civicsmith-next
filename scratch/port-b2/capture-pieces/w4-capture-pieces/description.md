# From w4-capture-pieces: what the last unit's description says of the ground

**What it does.** `intake/capture`, `gathering`, `review` and `withholding` have the contracts written for them on paper (pull request 524) as their `contract.ts`, moved from `docs/engineering/slices/splits/contracts/`, with their declarations, id kinds and constants. Each other item stood bound to `later("<item>")` until its writer bound it; `src/later.ts` goes with the last.

**How it was checked.** `tsc -b` in the four folders; Biome over them; each contract loaded in Node, with its declaration as meant; and a script compared `capture` and `review` with their papers, the same but for the binding, and the difference of the other two was read. No test was written or run.

**Contract changes from the papers, with who must act.**
- `beginUpload` loses `files_unavailable`: `edge/words` moves the remedy to `put_upload_part` and `finish_upload`.
- `finishUpload`, `UploadUnknown`: an upload whose bytes are held no more is `upload_unknown`. Nobody must act.
- `PublishedPlace` names a document of an edition by its path; `documentsGone` says so. Nobody reads it yet. `slice/publication`, `slice/docket` and `slice/docket-signing` are told on `owed/w4-capture-pieces.md`.
- "Must act" for the family as a whole isn't stated: `canon merged --dry-run` now says so of `intake/capture`. The last unit states it, for each item that moved or changed.

**Technical decisions, for one item of harvest map §6.**

> **The four pieces of `intake/capture` begin from bound contracts** (25 December 2026, decided by the session, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). (1) Each contract type-checks and loads before its code is written: an item without code is a function that throws "isn't written yet". *Tradeoff:* the compiler doesn't tell what is still to be written; `later(` in a contract does. (2) A place in public that carries removed bytes names the document of an edition by its path in the edition's manifest, since by item [606](606.md) that document is destroyed alone. *Reading:* the path is public and stays, and is said of the document that remains, so `3d7khy`, by which nothing else of the removed one is told, holds. *Reading:* an archive of an edition is no such place, for a document in it is told of by itself. (3) An upload whose bytes went before it was finished is `upload_unknown`, and never a wrong digest; and beginning one asks the files nothing, so it can't fail for them.

**Left open.** `INFORMATION`, the four `READINGS` and the two lists of item kinds are `later` as well: the papers don't state them in full, so their writers do. A call that spreads `GATHERING_ITEMS` or `WITHHOLDING_ITEMS` before then fails.

**Known faults.** None.

**Notices.** 59 stand in the way: 58 on the four packages, and one below. Each was read, and none is closed.

*Flaws on `intake/capture` (3), met by the contracts, and closed once the code keeps them:*
- `nee07ts06` (`NotCaptured`): a stop of our own has its own words, in `intake/gathering`.
- `n9n5sk9q0` (`digestsOf`): `nothing_captured`, in `intake/review`.
- `njh20b4hs` (`captureUnder`): `served` of `Captured` and `AlreadyHeld`, and of `requestsEnded`. It also asks `slice/operations` to tell a source's return to an earlier text.

*Requirements that ask something of the code:*
- `nsrappgfp` (`j69h1r`, `intake/capture`): the export classes, as each declaration's comment says. Closed with the tables.
- `n37hemscx`, `nv2rxb2e6`, `nvqsn9tdr`, `nz76n9gkq` (`c3bj1m`) and `n881bme8q`, `n5vv9hhyn`, `n0p1h86ra`, `neq1dy5wh` (`8fe7av`): the verdicts on links, by `VerdictBasis` of `intake/review`. Those on the other three packages ask nothing of them.

*Requirements that ask nothing of the code,* since the entry only names the packages anew, or its `implements` link moved with the split:
- `intake/capture`: `n08atcwr5`, `n16sk35x1`, `n25pk42h3`, `nbdg78tnw`, `newcerc1j`, `nn8bgz41h`, `ntrkq2gwa`, `nvqj8gnc4`, `nvrs040ge`.
- `intake/gathering`: `nqars87gr`, `nbgj34bwg`, `ndp984gtz`, `ne1v1kaa0`, `nkjpk5yhj`, `nnqqa1ak4`, `nv4gvbcw7`, `nw1s6k8he`.
- `intake/review`: `nd8btyb3h`, `n4q8g5hac`, `nabg0rvfx`, `ne63t3z6y`, `nh3gmwymc`, `nkj7dnmgt`, `nrdxwxz3c`, `nv3x7khb4`, `nw6g5v7be`, `nyxqnfacd`.
- `intake/withholding`: `n5bngaqsy`, `n0wztkcqj`, `n1srf6e95`, `n2hqwnxaf`, `n872d22h4`, `n8cxt6071`, `n99nnmjbh`, `n9hzjsc2r`, `nbc7thadx`, `ng362v1tg`, `ng9mzt3c8`, `nkhm0zpay`, `nn49nyew1`, `npbyv91w2`, `nthm1vrza`, `nvx5mzhvt`.
- `vkn739` (item 596, streets in lists): `nxgkhyfaz`, `nfzqbqfc9`, `nqhxxws2v`. None of the four lifts an address of a person out of a document.

*Left:* `nth26ce81` (`j69h1r`) on `kernel/store`, which this family doesn't change: it asks for the export of a source's tables, and is that package's to take or the coordinator's to settle before the merge.

**Questions for Bob.** None.

**Pull request 544** (`intake/fetch`) is merged into this branch, so it lands first.
