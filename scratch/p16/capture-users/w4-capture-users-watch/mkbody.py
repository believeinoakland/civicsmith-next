import re,sys
S=sys.argv[1]; checked=open(S+'/checked.txt').read().strip()
t=open(S+'/notices2.txt').read()
used=[]
for l in t.splitlines():
    if l.startswith('  ') and 'which the unit changes' not in l:
        pk=l.split(':')[0].split()[-1]; used.append(f"`{pk}` "+' '.join(re.findall(r'\b(n[0-9a-z]{8}) \(',l)))
own='''- A team's copy of two kinds, item 556, a job of wave 5; the branch touches no table that travels: n3np5ve7y nb9q994hh npf3wx2xw nbaka9n47 nwjcac1yq nsrappgfp n4hm1vaqs nrpr2h3xh nttfhpd3y
- How near an archive's copy must be and how a link's version is known, item 558 (b); not touched: n59vp8q4c n37hemscx n881bme8q n5vv9hhyn nv2rxb2e6
- A document destroyed alone, item 606; not touched: nwyam7e8z nz2svs4qt
- `intake/capture` and `intake/gathering`, met by their new code, which this branch only prepares for: nee07ts06 n9n5sk9q0 njh20b4hs n08atcwr5 n16sk35x1 n25pk42h3 nbdg78tnw newcerc1j nn8bgz41h ntrkq2gwa nvqj8gnc4 nvrs040ge n262pyq6z
- `intake/sources`, item 618, wave 5; only the call of `armCapture` changes there: n26n7j3pj n3zybwmx0 nr7txvtgv
- Streets in the lists of what agendas name, item 596; not touched: nxgkhyfaz nfzqbqfc9 nnzb0y2g2
- `slice/following`, which wave 8 writes anew: n115fsra4 n78qx3m7p nakhwgshs nvxazjeqv npsqh258p
- `slice/registers`, of which only the tests' world changes: n5xgxk5p4 neef2n7at new10q472 ndq3mkvfv nrn5g6s3d n2363re3q nz270fskv n1h7danhm nxtynbw0y'''
ownids=set(re.findall(r'\bn[0-9a-z]{8}\b',own))
top=set()
for l in t.splitlines():
    if 'which the unit changes' in l: top|=set(re.findall(r'\b(n[0-9a-z]{8}) \(',l))
miss=sorted(top-ownids); print('on changed, unnamed:',miss,'named but absent:',sorted(ownids-set(re.findall(r'\bn[0-9a-z]{8}\b',t))),file=sys.stderr)
kept='\n'.join('  - '+re.sub(r' (n[0-9a-z]{8})',lambda m:'' if m[1] in ownids else ' '+m[1],u) for u in used)
kept='\n'.join(l for l in kept.splitlines() if re.search(r' n[0-9a-z]{8}',l))
body=f'''Wave 4 of the splits (harvest map §6 items 525, 528, 529 and 530): the users of `intake/capture` take the handles of its pieces before its new code lands. What is owed is in `docs/engineering/slices/port/owed/w4-capture-users-watch.md`.

## What it does

- `slice/operations` and `slice/following` take `gathering`, `reviewing` and `withholding` beside `capturing`, and give each call the handle of the package that will answer it. Their tests' worlds start by `startCaptureFamily`; `app/plane` gives the handles to both. The worlds of `slice/import` and `slice/registers`, which start them, give `capturing` for all four until their own units.
- `capture_stopped`, a new code of `intake/capture`, counts with `browser_stopped` as a stop of our own: no failure of the source, no end of a run of failures, no end of a turn. A sweep's listing page that our own browser or copy stopped at is no longer said to be out of reach, and a follow that isn't being read for that reason says `stopped_here`. `edge/words` has the words.
- The archive worker is bound: `ARCHIVE_WORKER` in `Installed`, `archives` among the fleet's clients, a line in the report, the binding in `dist/bundler`.
- `intake/capture` has `armCapture`, which sets the alarm for what a committed cut left to do. `intake/sources` calls it once the transaction that cut a paid address has committed.

## How it was checked

{checked}

## Contract changes, and who must act

`canon merged --dry-run`: the merge would raise no contract notice. Nobody must act on any of them:

- `intake/capture` `CaptureStopped`, `NotCaptured`: nothing answers the new code yet, and whoever tells the codes apart takes it. `armCapture`: new, called by `intake/sources`.
- `intake/gathering`: passes `CaptureStopped` on.
- `slice/operations` `OperationsStart`, `startOperations`; `slice/following` `FollowingStart`, `startFollowing`: the composition root and every world that starts them are in step.
- `slice/operations` `CannotTell`, `SweepCondition`; `slice/following` `FollowUnreadCode`, `FOLLOW_UNREAD`, `Follow`: the words are there, and fit.
- `slice/operations` `actsResting`, `watchedReader`; `slice/following` `followsResting`, `watchedReader`, `giveReading`: comments alone.
- `app/plane` `Installed`: `dist/bundler` binds the new name.

## Technical decisions, as the text of a §6 item

**`slice/operations` and `slice/following` take the handles of capture's pieces, and a stop of our own is no failure of the source** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). For items 525, 528, 529 and 530. (1) Both take `gathering`, `reviewing` and `withholding` beside `capturing`, a field for each. *Tradeoff:* until the landing the four are one type, and only reading tells a call made with the wrong one. (2) `capture_stopped` has its place wherever `browser_stopped` is told apart, before anything answers it. `slice/operations` names the two once, since three files ask; `slice/following` asks in one place and spells both out. *Tradeoff:* a third such code is added in both packages. (3) The worlds of `slice/import` and `slice/registers` give `capturing` for all four handles. *Tradeoff:* two worlds are touched twice, and this change stays within its own unit. (4) The archive worker is bound and reported on, and `largeArchives` isn't given yet: `startGathering` takes it only at the landing. (5) The cases of a rebuild go on calling `captureRebuild`, which stays capture's own. (6) Of pull request 400's words only those true of `main` came over; its new wordings of `not_posted`, `words_malformed` and `page_unreadable` wait for the landing (a reading of what `main` refuses).

## Left open

- No case shows `capture_stopped` answered, since nothing answers it. The cases with `browser_stopped` show what a follow and a sweep's listing page then say; the page lists what the landing's case must show.
- The call of `armCapture` in `intake/sources` rests on reading: it stands after the commit and before the answer, but no test fails without it, because sources' own consumer wants a wake at the same instant. The case in `intake/capture` shows that a committed cut alone leaves the alarm unset and that `armCapture` sets it.
- What the landing owes by name is on the page.

Known faults: none. Questions raised for Bob: none.

## Open notices that it lands past (item 533)

Each was read on the packages that the branch changes. None is closed by it.

{own}
- On packages that the branch only uses and doesn't change; none bears on a handle, a stop of our own or the archive worker:
{kept}

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
'''
open(S+'/body.md','w').write(body)
