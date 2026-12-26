Once a team's copy is put back, `slice/restore` now tells `intake/source-parts` of it, so that members can be warned that earlier withdrawals may be missing (harvest map §6 item 556 (h), `j3d8gp`). Until now it told of none, and `sourcePartStanding` named no copy even after a reduced one.

**What it does**
- `slice/restore`: the last call of `completeRestoration` calls `copyPutBack` with the export's id, the kind of the copy and when the export began. It does so once everything is rebuilt and before the copy is completed, so no member acts in the copy before it is told of. A stop between the two comes to the same on the next call.
- `RESTORE_PACKAGE` names `intake/source-parts` among its dependencies, and `kernel/notice`, which it used already and hadn't named.
- `app/plane` gives restore the handle of `intake/source-parts`.
- `tool/team-copy`: only its tests change. They start restore with the real `intake/source-parts`, as restore's own do.

A complete copy is still refused as it is read (`kind_unread`), so in practice only a reduced one is told of yet. The kind is passed on already.

**How it was checked**
- One case added (`putting-back.cases.ts`): a reduced copy is stopped after the telling and before its completion, then completed; `sourcePartStanding` names that one copy, once.
- `pnpm check packages/slice/restore packages/app/plane packages/tool/team-copy` passed at 6f7cdaa54, after the checker's two findings were mended (the missing dependencies, and an untrue reason given for the instant).
- `main` was merged in afterwards without a conflict. It had changed none of these packages, so nothing was run again; `ci` runs the rest. The key lists agree.

**Contract changes, and who must act** (the dry run raises no notice)
- `slice/restore` `RestoreStart`: one more field, `sourceParts`. Must act: none; `app/plane`, which alone starts restore, gives it here.
- `slice/restore` `completeRestoration`: its comment alone, which says that `intake/source-parts` is told. Must act: none; it is asked and answers as before.

**Technical decisions**, as the text of a harvest map §6 item (its number is the discussion session's to give):

> **A copy put back is told of in the call that completes it, with the instant its export began** (25 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). By item [556](556.md) (h) and `j3d8gp`: `slice/restore` tells `intake/source-parts` of every copy it puts back, and `sourcePartStanding` names it from then on. (1) It is told after every rebuild and just before the copy is completed. *Tradeoff:* a rebuild can't read that a copy was put back, and none does; in return it needs no step of its own, and nobody acts in the copy before. (2) *Reading:* a copy was taken when its export began (`began` in the manifest), not when its manifest was made. The record isn't held still while it is read, so this is the earliest instant at which anything in the copy was read. *Tradeoff:* a member is told a day that may be somewhat earlier than some of what the copy holds. The instant doesn't say which withdrawals came along: a reduced copy holds none, whenever it was recorded. So the warning goes by the copy having been put back, and `intake/sources` compares nothing with this instant. (3) The tests of `slice/restore` and `tool/team-copy` each start the real `intake/source-parts`, by about 25 like lines. *Tradeoff:* a change to `SourcePartsStart` is made in both.

**Left open** (on the unit's page, `docs/engineering/slices/port/owed/tc-told.md`)
- No screen reads `sourcePartStanding` yet, so the warning itself is not shown anywhere: owed by the screens where a giver is stated and a consent is recorded.
- For a complete copy, restore must keep every page of the source part (`keepPartPage`), and refuse a copy that lacks one, before the last call of `completeRestoration`, since `copyPutBack` throws where a page is wanting. That comes with claude/tc-restore, which lets a complete copy in.

**Known faults:** none.

**For Bob:** nothing new. `q945n7yqb` (whether the warning ever ends) and `qs50tj6m6` (words that may name a giver) are open from before; nothing here goes against what was decided on the first, or builds what waits for the second.

**Notices.** None is met in full, so none is closed by this. Each that `canon notices --below` names is passed by:
- On `slice/restore`; what remains of each comes with the complete copy, in claude/tc-restore: `n6c5b8h02` (met here for a reduced copy only), `n049b2t3n` (the locked parts aren't taken in yet), `neqnpx95g` (a complete copy is still refused), `nrm72yf4t` (its source part can't be opened later yet).
- On `tool/team-copy`, whose tests alone change; both ask for the complete copy: `n5qwgj44g`, `nbjhtb5sp`.
- On `slice/export` and `kernel/provenance`, about the two kinds of copy, which are theirs to meet; neither package is changed: `n3f7kadte`, `ng9whkjat`, `nmdz5sztv`, `nc81j0dzq`, `nzc2vycb5`.
- On packages that `app/plane` only starts, in acts and reads that this doesn't touch:
  - `substrate/entities`: `nxztk9rnq`
  - `slice/inquiry`: `nsebscrpg`, `n67v3w6ae`
  - `slice/case-drafts`: `nk27zmq85`
  - `slice/contradiction`: `np4yqcjs2`
  - `slice/operations`: `naj2pg6qt`
  - `slice/case-facts`: `njmxs004w`, `nce1g47p3`
  - `slice/case-document`: `nacsc5zn1`, `npm2gc6pc`

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ejo7mHJp7qf4ztwgAs
