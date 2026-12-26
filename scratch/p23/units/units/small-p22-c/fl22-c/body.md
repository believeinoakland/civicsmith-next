A litigation hold's check asks `focusOf` of `kernel/record` which projects a thing belongs to. For documents, registers and contracts it was refused (`focus_unregistered`), so any hold in the team would have stopped every one of them. Each of the three packages now answers.

**What it does**
- `intake/capture`, of a document: every project it was ever limited to, opened since or not; and, where it was cut, copied or served from another document, the projects that this other one answered as it was filed. Neither: none. The answer stays once either document is removed. The second part is kept in a new table, `material`.
- `slice/register-list`, of a register: none, since it is the whole team's.
- `substrate/contracts`, of a contract: every project it was ever limited to, otherwise none.
- `slice/network`: now that a document has a focus, one limited to a project after a week ended, and before its focus was asked, would have given that project a line in that week's seal for work that wasn't its own then (`t3ek38`). Such a record is left out of that week, with the lines of what it cited, as one written again since already was.
- `slice/network`, `app/plane`: the weekly list tells that a member linked or ended a cure of a breach (`mdtadz`). That changes no record, so the feed it reads told nothing of it (#868, point 5). `determinationsChangedAfter` already tells it, and the composition root gives it as `NetworkStart.worked.cures`, for the project in which the breach was determined; no line names the determination.

**How it was checked.** `pnpm check` of the three packages passed on the last commit that changes code (114 tasks, none failed). One new case covers a file cut from an archive before that was opened, one cut after, one cut from that, and an open redacted copy, then after removals and a purge; existing cases ask the focus of the other kinds. A blind check found that a file cut after the opening, and a redacted copy, answered no project; that is mended in e254eb1de, which a second session then read against the canon and the contracts: it found one comment in `intake/capture` that left out what stays of a removed document, and mended it. `main` was merged in after that: it brought one document, so nothing was run again for it. For the last commit, `pnpm check` of `slice/network` and `intake/capture` passed (53 tasks, none failed), with one new case: two records made openly in two weeks and limited after both, one found in the feed unread and one passed by a later week's gathering. For the cures, `main` was merged in, and `pnpm check` of `slice/network`, `app/plane`, `slice/restore`, `slice/review-copies` and `tools/world-drafts` passed (178 tasks); the case on work kept as rows has a cure among them. Not tested: the few lines of `app/plane` that pick the cures out of the feed. Nobody but their writer has read the changes to `slice/network` and `app/plane`. Not tested: that `material` answers the same in a copy put back (read in the code), and a contract that is limited, since none can be made through its contract today.

**Contract changes, and who must act.** Comments, and one field more in `NetworkStart`; `canon merged --dry-run` raises no contract notice.
- `intake/capture` `startCapture` -> none: started as before.
- `intake/capture` `forgetCaptured` -> none: called as before; one thing more stays after a removal, whose the document was.
- `slice/register-list` `startRegisterList` -> none.
- `substrate/contracts` `startContracts` -> none.
- `slice/network` `WorkCounted` and `startNetwork` -> none: a seal may say less, as the item always allowed.
- `slice/network` `NetworkStart` -> none: `worked.cures` is given here by `app/plane` and the three test worlds that start it.

**Decisions, as the text of a §6 item**

> **A document answers for a litigation hold by every project it was ever limited to, and by those of the document it came from** (26 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words).
>
> For `focusOf` of `kernel/record`, by which a hold's check tells what a hold covers (`zvg7vw`, `5qbxm3`). (1) A document limited once and opened since still answers its projects. *Reading:* it was captured from their confidential material, and opening it doesn't change that. (2) A document cut, copied or served from another also answers what that one answered as it was filed, at any depth, and still does once either is removed. *Tradeoff:* a hold on a project keeps an open redacted copy too. (3) That is fixed at the filing. If the other is first limited later, or the same bytes come again from a limited one, nothing is added: a second sighting is an observation and no new capture (`047g5p`), and the archive still answers its project. *Tradeoff:* a file cut from an archive that was open then isn't covered by a hold on the project the archive is limited to later. *Not chosen:* a focus that grows, which would put earlier work into a project's seal (`t3ek38`). (4) A register answers none, and so does a contract never limited. *Reading:* what a hold does with a thing of no project is for `slice/litigation-holds` to say.

Nothing to fold.

**Left open**
- `claude/w14-litigation-holds` takes a stand-in out of its tests' world as it is joined with `main`; `docs/engineering/slices/port/owed/fl22-c.md` says which lines.
- `n5fpf425m` (`slice/watches`, `expungeSecondLookNotes`), raised by this unit: a comment to correct, words alone.

**Notices**
- Closes `nqry8tjqm`, `nh3fz228s` and `nzga4vztz`, each met whole.
- **Doesn't close `nmk948zbq`** (`substrate/contracts`). Its first half, the focus reader, is met. A second report was added to it on 26 December: what was read out of a document stays after the document is expunged. This branch doesn't touch that, and the mend needs a consumer of its own, so it can't be met at once here.
- Landed past (item 533), on packages this branch doesn't change; they stay with their own jobs: `n2qfkhbnv` and `ntzaj0qr3` (`kernel/store`) and `ne47fm3ct` and `nfgc61zfm` (`kernel/record-forms`), on the withdrawn rules for court orders; `np7wpnqy5` (`found/jurisdictions`), telephone numbers shaped like a parcel's, which #869 is about; `nnkv475yw` (`substrate/entities`), what stays of an expunged document.

Questions for Bob: none.

---
_Generated by [Claude Code](https://claude.ai/code)_
