# Three notices more for P1: n51eacvqc, nes7g7q83, nkpez1h29
By reading alone, 2 January 2027, 13:20 UTC on: claude/br-p1-u7 d0bb2007b1, Arch's papers at e7de150bea (claude/arch48-p1-drafts, scratch/arch47/fp1). Nothing was run, changed or closed. Each notice was read whole in the canon, its "from" first. Paths from packages/.

| Notice | Met? |
|---|---|
| `n51eacvqc` slice/determinations | **Yes** |
| `nes7g7q83` slice/norm-answers | **Yes** |
| `nkpez1h29` ui/matter | **In part.** New choices: yes. A phase laid on a prohibition before this landing: no. Weight 1 |

## 1. n51eacvqc: met
It asks: of each paper the earlier of its withdrawal and its removal, by `knownByEach`, and of these the last.
- slice/determinations src/spelling.ts:153 to 168, `knewUntil` (`wentAt` is its old name): `inOrder([withdrawn, ...went])[0]` for each paper, then `.at(-1)`. `null` where one paper has no instant at all (purged, never withdrawn): then only the first of the line is told.
- It goes by it in src/standing.ts:185 (`actUntil`), so in `isActTold` beneath, and in src/spelling.ts:178 (`tellsOfAct`).
- Case: lost-since, 1: withdrawn, a later determination by who sees a hidden paper, then the withdrawn paper expunged; Bo is told nothing of the later one. It is in first-p53.txt and **had not run as I read**.
- `nmmpxp948` itself was closed with 1418 (pull request 1506). Its second report is `nw8en5kxb`'s and stays with that one.

## 2. nes7g7q83: met
It asks that what was laid before a norm for an event that is still another one to the caller isn't told of the one that it was joined to, `knewPair` asking `knownBy` with `as`.
- slice/norm-answers src/known.ts:39 to 41: `knownBy(time, ctx, its, at, as)`, `as` being the event that is read. Where the call sees nothing of that one it asks by the id of its own, by which a joining changes nothing for it: right.
- Every way to what was laid goes by it: `normShown` and its history (src/reading.ts:315, 322, 324, 334), laying, leaving out, handing over, sums, unread papers, `wasTold`, and whether all of a project are told (src/for-above.ts:201). `asking.ts` and `statement.ts` read all that is held, but refuse first where the norm is withheld, and it is where `knowsOf` says no.
- Cases: joined-lost 1 (the lost act joined into the one that is read) and 2 (its id is the one kept); told-joined 1 to 3 for `wasTold`, withdrawn and removed. None of these is in first-p53.txt or groups-now.txt; they go with the package's own suite. No case reads the norm itself after a *withdrawal*; `knownBy` treats the two alike. No case is proposed.
- The notice's entry says more than it asks of this package; its other sentences were 1418's.

## 3. nkpez1h29: in part
It asks that "met", "met late" and "overdue" aren't offered of a prohibition.
- **Met** for every duty newly chosen: ui/matter src/plan-seen.ts:507, `modalities: ["duty"]` (cb7423c347). Case: not-known, "a phase can wait for a duty, and not for what an office only may do, or may not do".
- **Not met:** main offers prohibitions too, so a phase can stand on one already. When its scenario is laid out again, `beginLaying` keeps that duty, and src/plan-laying.ts:247 to 250 offers all four states of it. The phase then waits for what never comes, as it does now. The same after a duty is revised to a prohibition.
- **The mend,** ui/matter alone, two lines; the modality is read already (`namesOfObligations`, `ObligationName`). In `dutyChosen`, after `const name`:
```ts
    // What an office may not do is never told as met or overdue; only what was chosen of it before stays, until it is chosen anew.
    const isForbidden = read?.given[0]?.name?.modality === "prohibition";
```
  and in the list of states:
```ts
        all: STATES.filter((value) => !isForbidden || value === "undetermined" || value === phase.hangs.state).map(
          (value) => ({ value, words: said(codeWord("obligations", value)) }),
        ),
```
  Not type checked. What stood has to stay in the list, since the form would send it unseen otherwise. No word, contract or other package changes.
- **Suites due by it:** ui/matter's own and no other. No case was asked for; if wanted, one of some fifteen lines in a small file of its own (test/plan-given.ts has such a phase at :239).
- **What it costs in runs:** ui/matter isn't in groups-now.txt and its suite hasn't run. Two of its files are in first-p53.txt, near the end: act-gone and not-known. Made after they pass, both run once more. The worktree may not be touched while the list runs.
- **Recommendation: in P1, but only if it costs no second run:** stop the list before `ui/matter act-gone`, or leave these two lines out of it, make the mend, and let both files run with ui/matter's suite. **Else leave it open:** weight 1, nothing untrue is told, only old plans meet it. Then `nkpez1h29` must come out of the first line of Arch's close.txt.

## 4. What was written
- closes.md: a row each for `n51eacvqc` and `nes7g7q83`; `nkpez1h29` among the open ones, in part; `nmmpxp948` marked as closed already.
- body.md: **thirty-two** (31, less `nmmpxp948`, and the two), the list of the closed, and `nkpez1h29` among the open. **With the mend:** "Thirty-three" in its first line, and `nkpez1h29` from "Open" to "Closed". Arch's close.txt counts so already: 33 in its first line; its comment beneath still says 31.

## 5. Arch's drafts against folds.md and the code
**They contradict the code in two places:**
1. **`xpbt1b`, its last "Not built yet" and its `owes` of ui/published:** "where a review copy covers a duty ... the reader is told that no day could be determined, or that it never fell due". Mended in 977ebaacb9 (ui/published src/findings.ts:148, `isCovered`). Out of mkp1.py with it: that half of the bracket, and the `owes` becomes `[]`, as at-landing.md step 7 foresees; open.md 8 is met. The half before it (`n2wjpvba6`) stays true.
2. **`tkkqcg`, "No page offers one for a phase of a plan to wait for."** True of a new choice. Until the mend of 3 above, add: "(Not built yet: a phase that was laid on one before is still offered that it be met or overdue.)"

**One sentence that can be read wrongly:** `vkn739`, "One written with signs that show nothing ... is found in what goes out, in a document too" follows a sentence that now names email addresses; of these it isn't so in a document, as the paragraph's own end says. "A home address or a phone number written with signs ..." is exact. The same words (`SIGNS`) go into into-1411.json.

**Where the two differ and Arch's text is the right one; folds.md is behind the code:**
- `8vc2p7`: folds.md still has substrate/time owing `nw8en5kxb`; it is met. Arch takes out "what was laid before a norm for the one is told of the other": right, by 2 above.
- `s9p9w3`: that a later act can't be linked as a cure where the breach's day wasn't found goes: right (slice/breach-effects src/curing.ts `isStated`). ui/matter owes the word beside a contradiction's two sides: right (src/making-from.ts:42 says nothing of it).
- `bas156`: folds.md has every day written out; an event in what a finding rests on keeps 2026-11-01, as Arch has it.
- What a letter's approver is told of a cure: in `7tkt9r`, and only where the text names none; as built (slice/success-records src/cures-beside.ts, `isLeftOpen`).
- `2scjq0`: no new title. Then slice/case-checks src/left-out.ts:380 waits for f1411's fold, and not for this one.

**Of who owes, for the landing's text:** folds.md and the last part of body.md name packages for `8vc2p7`, `ar00xf`, `s4een1` and `2scjq0`; Arch gives these nobody, since each has its notice or item 1405. One of the two is to be taken, so that the record and the folds say the same.

**Not in any draft:** `nc9pcamq5` (raised by Arch on 2 January, 13:11 UTC, on `knownBy`: what was kept by a lost event's id since the joining). It isn't P1's, and no "Not built yet" of `8vc2p7` tells of it.

The other drafted sentences on a case, a letter, the docket, email addresses and policy positions were held against the description, and these against the code: `7tkt9r`, `vs0tsj`, `8ja28f`, `s9p9w3`, `n32n8k`, `tkkqcg`, `xpbt1b`, `vkn739`. Nothing else was found. The rest (`ar00xf`, `8p0q9n`, `bpbtr1`, `x4f8n3`, `33kt9c`, `s4een1`, `78563s`, `bas156`, `1xppq4`, `vdyj3p`, `2scjq0`) I held against the description and closes.md alone.
