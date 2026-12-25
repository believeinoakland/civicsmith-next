p='/home/user/p16-records-3/docs/harvest/HANDOFF.md'; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:60]); s=s.replace(a,b)
def cut(a,b,t):
    global s
    i=s.index(a); j=s.index(b,i); s=s[:i]+t+s[j:]
r('As of 25 December 2026, 08:05 UTC','As of 25 December 2026, 09:40 UTC')
cut('| Wave, family |','## Queued, in this order','''| Wave, family | Contracts | Folded | Code |
|---|---|---|---|
| 4 `intake/capture` | 524 | 528 | `captured-files` (542) and every job for its users (546, 569, 577, 583, 592). The other four pieces are written and wait to land together |
| 4 `substrate/organisations` | 521 | 525 | `interest-checks` (562), `people` (575). `organisations` is being landed |
| 4 `substrate/norms` | 538 | 539 | all of it (550, 558, 585) |
| 5 `intake/sources`, `substrate/analysis`, `slice/publication` | 552, 548, 549 | 559, 551, 557 | the users (566, 579, 590), `found/part-locks` (567), the class `leaves_locked` (565). Of the pieces, analysis's are under way |
| 6 `intake/acquisition` | 561 | 563 | `file-safety` (599). The users are under way |
| 7 `slice/content`; `slice/operations` | 571; 573 | 574; 578, but for one sentence that is held (below) | none |
| 8 `slice/following`; `slice/inquiry` | 586; 591 | 587; 593 | `found/row-changes` is being mended after its check |
| 9 `slice/case-drafts`; `slice/contradiction`; `slice/registers`; `slice/import` | 602; 603; 604; 605 | not yet: the discussion session folds all four | none |

**Beside the waves, since the last handoff:** refusals say what they name in seven more packages of the substrate (594, 597, 601); `ui/intake` and `ui/find` say of a follow that it isn't read, and why (598); small flaws in `substrate/time`, `intake/captured-files` and `found/readers-civic` (582, 584, 600); tests that failed under load, with one clock for them, `tools/clock` (589, 596, 606).

**Known faults of `main`** are in [`faults-now.md`](../engineering/slices/port/faults-now.md): each open flaw notice with the job that mends it. **Two have no job yet:** `fleet/browser` doesn't give when an archive took each thing a page loaded (`nckq250j3`), and `kernel/provenance` can't state that such an instant is unknown (`n64q7711z`).

**`intake/file-safety`'s contract has 99,472 of 100,000 bytes:** a split is drawn (`DESIGN-BRIEF.md`) before its next change.

## Running

A worktree is `/home/user/<unit>`, a branch `claude/<unit>`.

| Unit | What it is, and how it ends |
|---|---|
| `w4-organisations` | The family's last piece, being landed |
| `p16-fetch-folder`, `p16-reason-cut` | Flaws in `intake/fetch` and `kernel/provenance`, being mended; the landing of capture waits for both. The first is based on `p16-fetch-archived` |
| `w4-gathering` | Written; the mends of its second check are being read |
| `w5-analysis` | `datasets`, `analysis` and `patterns`, the second of three parts |
| `w6-users-find`, then `w6-worlds` | Acquisition's users; each lands by itself, after the two below |
| `w8-row-changes` | `found/row-changes`, being mended after its check; lands by itself |
| `fb-notices-told`, `fb-closing` | Three notices that nobody is shown (`slice/export`, `slice/restore`); closing a restoration over many calls (`kernel/store`) |

**Written, checked and waiting, with nobody at work on them:**

| Unit | Waits for |
|---|---|
| `p16-fetch-archived` (`intake/fetch`, two flaws) | nothing: 606, which held it back, is on `main` |
| `w6-starts`, then `w6-users-content` | nothing: 585, which held the first back, is on `main`. All of acquisition's other users stand on them |
| `w4-capture`, `w4-review`, `w4-withholding` | the landing of the four pieces together |

What is left of each stands in its `left.md`. A unit that isn't merged and has nobody at work goes on from its branch: `from: 'build'`, `'check'`, `'mend'` or `'land'`, as [`workflows/README.md`](../engineering/substrate/workflows/README.md), "Waiting", says.

''')
cut('| Script | Waits for |','**After or beside the waves,**','''| Script | Waits for |
|---|---|
| `small-flaws-3-reading` | nothing |
| `small-flaws-2-subjects` | `w4-organisations` |
| `capture-pieces-5-family`: capture's four pieces, one landing | `w4-gathering` ended; `p16-fetch-archived`, `p16-fetch-folder` and `p16-reason-cut` on `main` or finished on their branches |
| `looks-403`: pull request 403 joined to `main`, without what it does for a follow and a register (the hold below) | the landing of capture |
| `store-copies-2-declared` | `w4-organisations`; amended first (the hold below) |
| `wave5-pieces-3b-sources`, then `-3c-source-parts` | the landing of capture; 3c also `store-copies-2`; both amended first (the hold below) |
| `wave5-pieces-4-publication` (three units) | the landing of capture |
| `wave6-pieces-3-ground`, then `-4-text-interpretation`, `-5-acquisition`, `-6-family`, `-7-after` | the landing of capture, `w6-starts`; each then for the one before, `-6` also for `w6-worlds` |
| `wave7-pieces-2-operations-users` | `w6-worlds` |
| `wave7-pieces-3-standing-acts`, then `-4-sweeps-operations` | that one, the landings of capture and of wave 6; `-4` also `w6-after`. Both are amended for the hold on the log of looks |
| `wave7-pieces-6-content` (`-5-content-worlds` isn't needed) | the landing of wave 6, `w6-after`, `w6-worlds` |
| `wave8-pieces-2-find-marks` | `w6-users-find` |
| `wave8-pieces-3-question-users` | `w6-worlds`; its second unit also `wave7-pieces-2` |
| `wave8-pieces-4-following-users` | `wave7-pieces-2` |
| `wave8-pieces-5-question-keeping` | `w5-analysis`, publication's pieces |
| `wave8-pieces-6-question-ground`, then `-7` to `-9`, then `-10-question-family` | 3 and 5, the landings of capture, sources and wave 6, `w6-after`, `slice/content`'s pieces |
| `wave8-pieces-11-follow-ground`, then `-12` to `-15-following-family` | 1 (`w8-row-changes`), 2 and 4, the landings of capture and of wave 6, `w6-after`, `wave7-pieces-3` and `-4` |

**In no script yet:** the split of `intake/file-safety`; the two flaws without a job; the complete copy itself (export, restore, `tool/team-copy`, its signature and screens), after `source-parts`; `ui/subjects` taking up what `datasets` newly offers; the pieces of wave 9; the contracts of waves 10 to 14, which may be written a wave ahead. **To take in before they start:** `nm7bt8c7x` into the paper of `slice/following` and `wave8-pieces-13`; `tools/clock`, by each unit that [`fb-clock.md`](../engineering/slices/port/owed/fb-clock.md) names, where its script doesn't say it (waves 4 to 6).

''')
r('its part of `norms` with `w4-norms`, the rest in wave 5','its part of `norms` is in (585), the rest in wave 5')
cut('- **May one member remove all of a watch','**The others:**','''- **Does an address stay in the log of looks when the watch, request, sweep, follow or register import it came from is removed for good (`qm0f8pp6d`)?** It asks too whether one member may remove all of a watch, a request or a sweep, and who is told; `qny0exanm` asks that of a follow. The removing itself is built as decided. That the address goes out of the log isn't: it goes further than what he approved in item 558 (c). `qm0f8pp6d` took the place of `qnasf4bwr` and `qdh5wvf52`.

''')
r("a page's history that names who limited a document (`q1fxfsd33`).","a page's history that names who limited a document (`q1fxfsd33`). **New since the last handoff:** whether somebody is told that a project they can't see relies on a watch (`qe65e259h`); whether a question that another rests on may be deferred (`q0pxqcr2b`); opening a private question whose rejected account rests on another that the team can't see (`qx8tc345z`); taking back a match between a document in hand and a posted copy (`qymjc1j19`); a signed note that is only the address of a paid result (`qy0j95h3k`); whether a source's entry is read again once a member has removed what came of it (`q8275w0p9`); a telephone number or address in a draft, for a reader outside (`qemvg2wn7`), and sentences that rest on what may be shown no more (`q8x8b8y9a`); a file cut as older because of a reading its bringer can't see (`q7gmvh76n`); who is told of a document deleted from an imported edition (`qb8436jb9`).")
open(p,'w').write(s)
