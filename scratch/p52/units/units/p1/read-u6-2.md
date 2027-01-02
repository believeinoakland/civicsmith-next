# U6 (71711912b3), read by a second reader
**No test was run.** Mine, read by nobody else: **13428ab5e5** (norm-answers `src/known.ts`, one case in `joined-lost`), on claude/br-p1, pushed. Types of norm-answers and biome clean. No contract changed. By reading, 71711912b3 is now read but for that file's new form.
Time read at claude/sm-b32-joint c3cede3f29; nothing was built on it.

## 1. My table, drawn before the accounts were opened
Not wholly blind: the diff and its commit message came first. A: the act that the member or project knew. B: what they see still. "Lost": every paper withdrawn or removed.
| | On B's page, or in a case | By A's own id | What is done once the two are one |
|---|---|---|---|
| Lost A before the joining, B's id kept | nothing of what was kept by A; the norm reads as withheld | before 1418: opens B (case-checks refuses it); from 1418: withdrawn, or unknown | told |
| The same, A's id kept | nothing of what A had before | it is B's id now | told |
| Lost A after the joining | told as before | told | told |
| Never knew A | nothing | nothing kept by it | told |
| Lost A, sees nothing of B | nothing changes for them | as before the joining | nothing |
| Withdrawal undone later | told again | told | told |
| A hidden X was joined to A earlier, then A lost, then A joined to B | as the first row: the joining to B counts, not X's | | |

**71711912b3 against it, two faults, both mended in 13428ab5e5:**
1. **Weight 2.** `knewPair` refused whoever had lost A everything ever done under A's id. Where A's id is the one kept, what they then laid themselves on B's page was laid under it, so they were never shown it, and could lay it twice. Now `papersLeft` judges each paper, and what is done after the joining is told.
2. **Weight 3.** The loss was held against the FIRST joining of any of the ids. In the last row it came after X's joining, so A counted as not lost and was told on B's page. Now it is the joining with what they see.

`eventKept` is gone, and `knowsEvent`, `isEventLost` and `mayShowCited` ask as the table says. ui/projects: `hasMore` is right.

## 2. Which of the two ways
**From 1418 on U1b's reader is right, for the withdrawn and the removed alike. Until then `eventLost` is.** From 1418 on `eventLost` as it stands is WRONG where B's id is kept: time answers A with an empty `joined`, so nothing counts as lost and A's rows are told on B's page. So whoever joins 1418 with P1 must change it in the same landing. The new argument `as` is exactly that reader's rule.

**norm-answers `src/known.ts`, once 1418 is on main** (`papersLeft`, `eventLost` and their imports go; so does `eventLost` in the contract):
```ts
/** Whether the call may be told, of the event that is asked about, what was kept by then under a spelling of it: it knew that
 *  one's event before any joining, and not as another that it had lost by then, or it was done since. */
export function knewPair(state: State, ctx: CallContext, event: string, pair: string, at: string): boolean {
  const held = pairNamed(state, pair);
  if (ctx === state.given.whole() || held === null || !isJoined(state, held.event)) return true;
  const { time } = state.given;
  const [its, asked] = [idOf(held.event), idOf(event)];
  // To who sees nothing of the one that stands, a joining changes nothing.
  const as = eventIdsSeen(time, ctx, asked).length === 0 ? its : asked;
  return knownBy(time, ctx, its, at as Instant, as).length > 0;
}
```
- `knewAct(state, ctx, event, act)` and `knowsAll(state, ctx, event, pairs, before)` pass the event on. It is always that of the pair asked about: `pair.event` in `knowsOf`, `rowsKnown`, `tiesUntold` and `normShown`; `working.pair.event` in `hadOf`; `on.event` in `answersWrote`.
- The `as` line is needed, which neither reader had: `normsHeld` asks with the project's own sight, also where the project sees nothing of B. Without it `toldToAll` could turn from yes to no as somebody joins the two.

**case-checks, in the same landing:** `eventLost` goes into `src/seen.ts` and is asked by `isEventLost` and `mayShowCited`. An owner who sees more reads A and B as one still while the project had lost A, so it can't simply go:
```ts
export function eventLost({ given: { time, whole } }: State, sight: CallContext, event: string): boolean {
  const id = event as Id<string>;
  const now = eventListed(time, whole(), id)?.id ?? id;
  if (eventListed(time, sight, now) === null || knownBy(time, sight, id, null, now).length > 0) return false;
  if (knownBy(time, sight, id, null).length > 0) return true;
  // The id of the one lost is the other's now, and time answers as for one never known: so it is asked of its papers.
  const mayHaveSeen = (one: Id<string>): boolean => seenOrGone(time, sight, one, limitedTo(time, one));
  return knownBy(time, whole(), id, null).some((papers) => papers.every(mayHaveSeen));
}
```
  `knowsEvent` is then `knownBy(time, sight, id, null).length > 0` alone, beside the `eventListed` that its caller asks.

**What stays of 71711912b3:** all its cases and ui/projects. Until 1418, its code with 13428ab5e5. By hand, both cases of `joined-lost` and both of `joined-gone` expect the same under the code above.

**What 1418 then mends by itself** (`eventLost` counts these as there still, weight 3): a file that gave way, a member's bare word withdrawn, a paper withdrawn and then removed. A purge stays, since the record tells no instant for it.

### `eventIs` of success-records, `src/withdrawn.ts`
- **B's id kept:** `as` isn't needed if `eventIs` is given the id under which the thing was kept: time then answers A as withdrawn. If only the kept id B is at hand besides, the question "may this be told of B" is `knownBy(time, own, A, null, B).length > 0`. Where that is none while `knownBy(time, own, A, null)` is some, the two are apart: take `eventIs` of A, never of B.
- **A's id kept:** `as` can't help; A lost and A never known both answer nothing. `isOtherSince` must go on counting, and better so, since a file of B's that gave way makes today's sum miss it:
  ```ts
  const its = knownByEach(time, own, id, NOW).filter(({ documents, withdrawn }) =>
    withdrawn !== null && documents.every((one) => expungedAt(record, one) === null));
  return eventWithdrawn(time, own, event, true).length > its.length;
  ```
  NOW is the present instant, later than the joining. The first line (`knownBy(...) > 0` is no) stays. `read` is then not needed.
- determinations `src/spelling.ts:73, 81` and `src/standing.ts:176` ask `knownBy` too: where they gather by every id of an act, they need `as`. Found by search only; whoever has that package open should look.

## 3. Cases traced, each act against its op
| Case | Acts and refusals | Verdict |
|---|---|---|
| norm-answers joined-lost, first | `limit` of an attesting paper, as in joined-unknown; `expungeDocument` by the helper of misled; `mergeEvents` (time event-acts.ts:709: no member, unseen, one event, blank reason): ann sees the lost one by the hidden paper, in both projects. Ids: of.event stands, note gone at least a second before | right: before `[false,false,[own]]`, after `[true,true,[own]]`; ann `[own, theirs]` by `n` (standing.ts `rowsOf`) |
| the same, second (**new, mine**) | as above; `lay` by bo (laying.ts `judged`: nothing asked, form, piece unseen or not of this project, laid already, too many): three papers of other words, none limited, and what he doesn't know moves no refusal. Kept at now (`keptAt`), after the joining | `[[],[theirs]]`, then `[[his],[theirs, his]]` |
| case-checks joined-gone, withdrawal | `withdrawEvent` by bo: takes the note's attestation alone, no source's row; ann sees the event by the other paper | right |
| beneath-covered | no op. `coveredByForm` (copied.ts:204) gone through to its end: every field it reads is given or left out harmlessly | right |
| office-alike | `createEntity` (entities registry.ts:177: kind, text, a contact of a person's alone): "movement" is a kind, equal names aren't refused. `correctOffice` (office-acts.ts:245): ann administers (world.ts:269), both are offices, not one, and `to` isn't corrected. `numbers` as document-shape.ts:742 has them | right at each of six steps |
| beneath-side | `recordFact` with `{ fact }` (money judge.ts:311: unknown, paper out of use): ann sees it, the budget is in use. Otherwise act for act amount-entered of the same package. The side's document is that of the figure beneath , so the side is placed by the budget, relied on (sight.ts:239 follows `{ fact }` to its passage) | right |
| ui/projects entries-untrue | no op. `named` (project-cases.ts) goes by `caseTitle`, whose two readings are waiting: "untitled", and a link to the public page, which the case doesn't count. The docket's address comes from `docketOf` alone | right, the seventh line too |
| determinations judging (524), told (435) | open papers; ann sees all, nothing withdrawn or removed | not turned |
| breach-effects cures (375) | papers limited after, none removed or withdrawn | not turned |
| success-records outcome-removed (142, 157, 176) | 142 joins nothing; 157 and 176: the act's paper goes AFTER the joining, and what bo withdrew before it was of the other, for which nothing was laid | not turned |

## 4. Whole answers held elsewhere
Searched: every test outside the two packages that imports them or names their reads, notices, late disclosures, sides or events with `deepEqual`. **None holds a whole answer that turns.** norm-answers' answers have no new field on this branch. Of case-checks: `case-preparation` preparing:43 and holding:56 compare notices with `null`; `ui/case` and `docket-signing` make theirs by hand. action-keeping claims and action carrying read single fields of `readNormAnswers`. By search and by the lines found, not every file whole.

## 5. Not done
- Not typed: case-checks and above, since no signature changed. `package-keys --check` wasn't run, and origin/main wasn't merged in.
- `wasTold` (norm-answers src/before.ts, nxm5d7z1r) has its own way of telling two events apart; not touched, but it should get `as` in the same landing.
- First run owed, at the coordinator's word: `joined-lost`, two cases now.
- `eventLost` stays in norm-answers' contract until 1418; its fold is needed only if P1 lands first.
