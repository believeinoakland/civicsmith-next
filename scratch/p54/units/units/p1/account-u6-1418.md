# U6, third reading, and its form with item 1418 (claude/br-p1, head eeb47a8159, pushed)
**No test was run.** Types of slice/norm-answers and slice/case-checks (src and tests) and biome are clean. 1418 was merged once, at c3cede3f29 (06972fefe0), none of its files changed. claude/sm-b32-joint has gone on since to c2ed6d4246 (daysStated, substrate/analysis, a page): nothing there that this rests on; the landing takes it in.
Read nowhere else yet: **e0d47019de, eeb47a8159, and the merge 06972fefe0** (no conflict). 13428ab5e5 is now read; its src was replaced, its case stays.

## 1. The table, drawn from time's code before any account was opened
A: what the member or project knew, by paper p or a bare word. S: what stands after the joining. Same for a hidden joining and one they saw, since they see none that was made once A was lost.
| | 13428ab5e5 (`papersLeft`) | Now (`knownBy`, `as`) |
|---|---|---|
| p removed or withdrawn before the joining, A's id gone | nothing of A on S's page | the same; A's own id is unknown or withdrawn, as before |
| The same, A's id kept | nothing of what A had; what is done since is told | the same |
| Lost after the joining, or given back | told | told |
| One of two papers lost | told | told |
| Never knew A | nothing | nothing |
| Hidden X joined to A before, then A lost, then A joined to S | right (the joining to what they see counts) | right |
| A lost, sees nothing of S | told as before the joining | told as before (the `as` line of `knewPair`) |
| **Bare word withdrawn** (no papers: "every one is seen") | **wrong: told as there still** | **right** |
| **Withdrawn before, removed after the joining** | **wrong: only the later instant was found** | **right** |
| **File gave way before the joining** (`expungedAt` says nothing) | **wrong** | **right** (`goneAt` asks `originalsGone`) |
| **Purge alone** | wrong | **still told as there**: the record has no instant. Withdrawn first and then purged is right now |

13428ab5e5 was sound for what it meant to mend; the wrong rows are those that its comment named, and the second that it didn't.

## 2. What was changed
- **norm-answers `src/known.ts`:** `knewPair(state, ctx, event, pair, at)` by `knownBy(..., as)`; `knewAct` and `knowsAll` take the event asked about; `papersLeft` and `eventLost` are gone, the latter from the contract too. It is the form of read-u6-2, judged against time's `sidesOf`, `idsSeenBy` and `knownThrough`: right. Callers: reading, unread, expunging.
- **norm-answers `src/before.ts` (`wasTold`, nxm5d7z1r, now met):** it told two joined events apart by the id that `eventWithdrawn` gives. That failed for an act whose papers were removed, and where the act's id was kept. Now a spelling counts if the call knew its event, as the act asked about, by that time. Two further faults in the same act: it said "told" where, by then, the norm was withheld for something done before the call knew an event joined earlier (`knowsAll`); and what was said of a handed paper for the other event counted.
- **case-checks `src/seen.ts`:** `eventLost` stands there now, for `making.ts` and `copied.ts`; `knowsEvent` is `knownBy` alone. **Not quite read-u6-2's text:** the one question of the papers is asked by the instant at which the sight came to see the other event there, which covers both of its branches and also A known by a later paper than an earlier hidden joining.
- Contracts: norm-answers 98,006 bytes, case-checks 85,875; comments only, besides `eventLost`, which never was on main.

## 3. New cases (never run), each act against its op
Ids: the event is given by `holdEventFound`/`holdEvent`, papers by `bring`, the office by `begun`/`createEntity`; none is made up.
| Act | Refusals read (packages/) | Why it passes |
|---|---|---|
| `holdEvent` with a bare word | substrate/time src/event-acts.ts:185-195, judgeEvent there; events.ts:293-313 | ann is a member; `award`/`meeting` and `scheduled` are codes; keys `basis`, `date` alone; the date has value, precision, zone; `concerns` empty or the board just created |
| `askForDate`, `attest` | time src/dated-facts.ts:257-269, event-acts.ts:324-332 | as in joined-lost: ann sees the event and the paper |
| `limitToProjects` | intake/withholding src/limiting.ts:54-141 | brought by ann, not captured, limited once, as joined-lost and was-told do |
| `withdrawEvent` by bo | time src/withdrawn.ts:47-59 | he sees the event by the open paper or word; no source's row; a reason is given |
| `expungeDocument` | intake/withholding src/removing.ts:196-216 | ann sees it, the ground is complete, no hold; as joined-lost and joined-gone |
| `mergeEvents` | time src/event-acts.ts:718-727 | ann sees both (one by the hidden paper only), two events, a reason; a second later than the loss |
| `lay` | norm-answers src/laying.ts `judged` | the list asks `over_limit`; an open paper of its own; other words than any other |
| `wasTold` | its contract | Bo reads the project; `then` lies after what was noted and before the loss (`from_at < before`) |

- **norm-answers `joined-word`** (2): a bare word withdrawn; a paper withdrawn, joined, then removed. Bo `[false,false,[own]]`, then twice `[true,true,[own]]`; ann `[own, theirs]`. By 13428ab5e5 both would fail.
- **norm-answers `told-joined`** (2): the act's id kept, its paper withdrawn or removed, another that reads otherwise joined in. `true` before and after; the old `wasTold` says `false` after.
- **case-checks `joined-kept`** (3): papers removed, and a bare word withdrawn, with the lost id kept; the bare word with the other id kept. The same answers as `joined-gone`. The common part moved to `test/workers/gone-then-joined.ts`, so **`joined-gone` changed too** (not its cases).
- Least sure: that bo is told the event as `met` once the id kept is `gone` (`eventKnownAs`: traced, `joiningOf` answers him `null`).
- **No case:** a file that gave way (the package's world has no act for it; time's own cases cover it), and the `as` line for who sees nothing of S: the day then comes from a hidden paper, so `toldToAll` is no before and after.

**Older cases held against the new form, none turns:** norm-answers joined-lost (2), joined-unknown, joined-tied (2), joined-behind (asks `eventBehind`, untouched), misled:69, moved:73, removing:217, was-told (2); case-checks joined-gone, joined-since (the hidden one never known stays "named" and `also`), joined-behind-bound, timeline-out:160, event-withdrawn, after:210 (an id that nothing holds). Cases that only remove papers and join nothing don't reach the changed code.

First runs owed, at the coordinator's word, by `pnpm -w once`: norm-answers joined-word, told-joined (beside joined-lost); case-checks joined-kept, joined-gone.

## 4. For the next builder: the four packages not touched (read at claude/br-p1-u1 9c322e539f, which has 1418 in)
`as` is needed only where something kept by A is gathered under the id that stands. Whoever asks `knownBy` by A's own id beside `eventOf(A)` needs none, since 1418 answers A as unknown or withdrawn. So it is too in action-dates, counsel-packets, plans, projects and filings (looked at).

**success-records: nothing.** `eventIs` as it stands there (`isOtherSince` by `eventAttestedOnce` against `eventIdsSeen.by`) is right, also for a file that gave way and a bare word; the `knownByEach` form of read-u6-2 isn't needed. With A's id gone `eventOf(own, A)` already refuses. `successes.ts:228` asks by the kept id beside `sees`: right. The list gathers by `eventKnown`, and one of A removed is passed over, since its matter is withheld.

**determinations:**
1. `src/standing.ts` `wentAt` (nmmpxp948), no `as` there, since it asks of A itself:
   ```ts
   const each = knownByEach(time, ctx, event as Id<string>, made).map(
     ({ documents, withdrawn }) => first([withdrawn, ...documents.map(went)]),
   );
   ```
   `first`: the earliest of those that aren't `null`, by `compareInstants` and not as text, `null` for none; then the last of `each`, as now.
2. `src/spelling.ts` `knewEvent` takes an optional `as`, passed to `knownBy`. It is given `eventNow(state, <the other act's event>)` where a determination of A is taken for one of S by `sameAct` or `eventNow`:
   - `src/handed-waits.ts:45` (`readOn`): a To-do on S would name the determination of a withdrawn A;
   - `src/determining.ts:218` (`runSupersede`): one of a withdrawn A could be superseded by one of S, where `act_differs` was said before;
   - `src/comparisons.ts:354` (`drawOn`): the same of a comparison.
   In each, beside `isActSeen`: `knewEvent(eyes, kept.event, <when it was made>, eventNow(state, other.event))`.
3. Not `seesEvent`, `isActKnown`, `isWithdrawnFor`, `isActOfAll`, `hearsLine`, `knew` of changed.ts: they ask of A by its own id. With `as` in `seesEvent` a withdrawn act would read otherwise after the joining.
4. **`as` can't help where A's id is the one kept:** time answers a lost A and one never known alike. `actToCall` then goes from `gone` or `withdrawn` to `unknown`, and `isActLost` from yes to no, so that the whole record's reading counts again as somebody is judged for. Weight 3, out of reach until a screen joins events. It can be told as `eventLost` of case-checks does it; better is one answer of time's, for it would be the second copy. For Port B or Arch to decide; I raised no notice.

**breach-effects:** `src/undoing.ts` `dateSeen` asks a member's day of `eventNow(state, event)`, so of a withdrawn A it reads S's day. It should ask `eventListed(time, ctx, event as Id<string>)`: for the whole record the same, for who is apart `null`, as before the joining. Nothing by `as`; `isSame` in cures.ts and curing.ts is asked of the whole record.

**filing-facts: nothing.** `keptEvent` asks by the kept id beside `eventOf`, and the withdrawn act is met since 3e56983c10.

## 5. Left
- The first runs above; a reader for e0d47019de and eeb47a8159.
- The purge (section 1). In case-checks one thing more, weight 1: where the kept id is that of an event that the project never knew, by a limited paper that was purged since, `eventLost` takes it for lost, and the draft says nothing of it.
- In a landing: nxm5d7z1r is met; `canon package-keys --check` after main is in was not run.
