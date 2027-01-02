# substrate/time in landing L: `nc9pcamq5` and `ntp0jstd3`, in one opening

For Arch #49 and Port #54, 2 January 2027. By reading alone, on /home/user/br-b2-joint 0e01f1102d; nothing was run, raised, folded or closed. Paths are under packages/. S (origin/claude/sm-b35-s) has the same contract of `substrate/time` to the byte (99,627); in `src` it differs in `events.ts` (`letsIn`) and `proposals.ts` alone, neither touched here, so the design opens the same on it.

**In short.**

| | What | Contract items | Code | Cases |
|---|---|---|---|---|
| `nc9pcamq5` | one read more, `eventAskedAs`: by which id to ask of what was kept | 1 new, none changed | ~25 lines in `src/apart.ts` or beside it | 1 file, ~90 lines |
| `ntp0jstd3` | `splitEvent` refuses the first source that the caller sees | 1 new code, `splitEvent` changed | ~12 lines in `src/event-acts.ts` | 1 file, ~60 lines; 3 old cases turned |

Both can be settled now. **Two things differ from the notices:** the rule drawn for `ntp0jstd3` would tell of a hidden paper (2, below), and `nc9pcamq5` needs no act of Bo's to be told apart, since he can keep nothing on the lost event (1, "The walk").

## 1. `nc9pcamq5`: what was kept by an id since its event was joined

**Wrong today.** Bo withdrew all he saw of event A; somebody else's paper holds it still. A is joined into B, which Bo reads. Carol, who knows A, then records a payment of it: it is kept by A. Bo finds it on B's page, rightly (`knownBy(A, at, as B)`), but its event is then asked for by A, which to him is withdrawn. He reads "the event was withdrawn" and no day, beside others who read B's day. That is untrue, and lets him guess the joining. **Who meets it:** nobody until a screen joins events (item 1400's second half).

**The answer.** One read that a package asks first, with the id and the instant it kept:

```ts
/** Takes an id of an event that something was kept by, and when, and answers the id to ask of it by: that one; or, where
 *  that event had been joined to another by then and is one apart to the call (`eventWithdrawn`), the other's, if the call
 *  knew that one by then: what is kept since is of both. Asked before `eventOf`, `eventWithdrawn`, `knownBy` and
 *  `eventLost`. Internal: a package names the event by `eventKnownAs` of it. */
export const eventAskedAs: (time: Time, ctx: CallContext, id: Id<string>, at: Instant | null) => Id<string>
```

**How it is judged,** by what `src/apart.ts` and `src/ids-seen.ts` have already:
1. `at` is `null`, the id stands itself, or nothing was joined (`sidesOf` is `null`): the id. So nearly every call costs one look.
2. Else go up from the id's side (`sideOf`). While that side isn't the one that stands and `at` is after its joining: the next is `sideOf(joined.into)`; if `knownThrough(state, ctx, id, at, next)` has an entry, it is the answer so far. Go on from it.
3. The last answer so far, or the id.

Step 2's test is the one by which B's page finds the payment, so the two can't differ. It is needed: to a Bo who sees nothing of B, or came to see B only after the payment, the payment stays one of A, as if nothing had been joined. Without it, it would vanish for him, and that tells of B.

**The walk.**

| What was kept by A | Read by Bo | Why |
|---|---|---|
| before the joining, by anybody | of A: withdrawn, as today | `at` isn't after it |
| in the joining's own second, by a clock that keeps seconds | of A | as `isOfOtherSince` has it now |
| after it, by Carol | **of B, with B's day** | the mend |
| after it, and Bo sees nothing of B, or saw it only later | of A | step 2 |
| after it, A the id that was **kept**, B joined in | as today: the id is B's to him | `eventLost` and `knownBy` do that already |
| A into B into C, he reads C alone | of C | step 2 goes on |
| after a parting | of A again | A stands by itself |
| once he brings A back | the one event | nothing is apart any more |

**What Bo himself keeps on A after the joining: nothing, so there is nothing to tell apart.** Each act that keeps an event asks `eventOf` first, which refuses A to him (`event_unknown`):

| Package | Where |
|---|---|
| money | `src/judge.ts:234`, `src/tying.ts:42` (taking a tie back keeps the first instant, `facts.ts` `tiesHeld`) |
| norms | `src/declare-norm.ts:426, 468`, `src/relations.ts:395, 402, 583` |
| norm-binding | `isEvent`, `src/state.ts:176`; `src/facts.ts:219, 449` |
| organisations | `src/validity.ts:141` |
| obligations | `src/matching.ts:80`, `src/powers.ts:156, 197` |
| calendar | `placeInStageRun` (`seenAs`), `src/progressions.ts` |

**One exception, made and not kept by him:** a calculation or a frozen table that Bo makes after the joining over something older that goes by A. What it rests on is then named by A with a late instant, like Carol's. Whether it is **seen** comes out the same by either id. Whether it "rests on a withdrawn event" doesn't: to Bo his own should, Carol's shouldn't, and the instant doesn't tell whose sight made it. So `restsOnWithdrawn` of `analysis` doesn't ask the new read until it keeps what its maker read as withdrawn (see "Owed"). Till then Carol's calculation stays undetermined to him, which is the cautious side; it is the one place where the joining can still be guessed.

**Set aside:** (a) an instant as an argument of `eventOf` and `eventWithdrawn`: both are old items, and nearly every user of time is due. (b) `knownBy(A, at)` answering no: Carol's reader would lose what is theirs. (c) One read that answers all four questions at once, as `eventTold` of `money` does: the better form, since eight packages have copied that dance, but each would be written anew. Worth it when one of them is, not in L.

## 2. `ntp0jstd3`: the first source split off

**Wrong today.** What is split off always gets the new id. So if the event's first source goes, what was matched under the old id is told to nobody: the duty reads "Overdue". **Who meets it:** nobody; no screen splits and no AI may.

**The drawn rule leaks.** "The event's earliest paper, where the call sees it" gives Bo, who sees P2 and P3, a yes for splitting P2 off when a hidden P1 came before, and a no when there is none. So the answer tells him of P1 (8vc2p7). It also loses what was matched by P2.

**The rule here: the first that the caller sees,** by the order recorded, whatever lies hidden before it. And where a joining is told to the caller (`joiningOf`), the first they see of either side too, since each side's own id has its matches.

- The caller always has a way: split the others off, which gives the same two groups.
- Order of the refusals: `part_unknown`, `split_empty`, `events_joined`, then `first_attestation`, then the reason. So nothing that is refused today is refused otherwise.
- A withdrawn source doesn't count as the first: the caller sees it count no more.

```ts
/** The first that the call sees of the event's attestations, or of one joined into it: what was kept of the event stays
 *  with that one, so the others are split off instead. It is judged by what the call sees alone. */
export type FirstAttestation = "first_attestation";
```
and `| FirstAttestation` in `splitEvent`'s refusals. Words for `edge/words`: "That is the first source recorded of this event, and what your team kept of the event stays with it." / "Split the other sources off instead."

**What it doesn't mend,** for splitting at all: whoever sees only what was split off, P2, loses what was matched while it was one event, for that stays under the old id. No refusal can help: the caller may see both and others not. See question 1.

## 3. The contract items

"Due" is counted on this tree by `usesOf`, as low-notices.md did. Ten packages take the contract of time whole and are due on any new item: `edge/words`, `substrate/analysis`, and `ui/` action, ai, case, document, find, matter, projects, subjects.

| Item | New or changed | Packages that use it by name | Due with the ten |
|---|---|---|---|
| `eventAskedAs` | new | none yet | 10 |
| `FirstAttestation` | new | none | 10 |
| `splitEvent` | changed: one code more | `slice/action-dates`, `slice/norm-answers`, `substrate/datasets`, in tests alone | 13 |
| `knownBy`, `eventOf`, `eventWithdrawn`, `eventLost` and the rest | untouched | | 0 |

So 14 with time itself. By item 1442 only the files that reach a changed item are due; the three packages' cases that split take the last source, not the first (`history-told.cases.ts:122`, `reading.cases.ts:122, 449`, `sets.cases.ts:633`), so none turns.

**A form that leaves `splitEvent` as it is** saves those three packages and isn't to be had: none of its codes is true of this, and a refusal under a false one sends the member the wrong way.

## 4. Bytes

| | |
|---|---|
| now | 99,627 |
| `eventAskedAs` with its comment | + 690 |
| `FirstAttestation`, and in `splitEvent` | + 294 |
| together | 100,611: over by 611 |

**Recommended: shorten first, in comments alone.** 3,257 bytes are `// canon:` lines that stand twice or more; `8vc2p7` alone stands eleven times at 117. Keep it at `eventWithdrawn`, `knownBy` and the new read and take it from the other eight (some 940 bytes), then one of each pair of `72kdx3`, `5qbxm3`, `chgaaz` and `tfvt4k` (some 600). That leaves about **99,050**. Comments aren't counted in what tests rest on, so nobody is due, and `src` cites each key still. br-undo did the same.

**If it is to be split all the same,** or for the next growth: pass the plain types of "time as the whole team sees it" (`TeamEvent`, `TeamDocument`, `TeamTime`) and of what was put right (`EventBefore`, `EventPutRight`) down to `substrate/event-forms`, which has 10,943 bytes and is made for that: 5,500 bytes, no table and no code. Due then: the ten, and calendar, norms, obligations, norm-answers, register-list, watches. **Not** the proposals, though `substrate/analysis-proposals` looks like the pattern: `TIME_WORK_KIND` and `TimeStart` make 48 due, and a dated fact reads the proposals' table for whom it was drawn (`src/dated-facts.ts:145`), so both sides would work out one fact (BUILDERS 14).

## 5. Who may, who learns, what follows

| | `eventAskedAs` | `splitEvent` |
|---|---|---|
| Who | packages only; no op | any member in their session, as now; a reason, as now; rung reasoned, as now |
| Who learns what | nobody is told that it was asked, nor the id; a page names the event by `eventKnownAs` | the refusal is the same whether or not something is hidden |
| An AI | asks nothing new; what it reads through a package is B's day in place of "withdrawn" | may not split; told nothing |
| Events, duties, money | nothing is rewritten: only the reading changes | nothing moves on a refusal |
| A published case | as signed | as signed |
| A case being prepared | once its packages ask: B's day, where the whole project could see it | nothing |

## 6. Owed by the packages above, as contract notices at the merge; none is built in L

**For `eventAskedAs`** (before any screen joins events). "Ask by it, with the row's own instant, before anything else asks of the kept id."

| Package | Where | How much |
|---|---|---|
| money | `eventTold`, src/facts.ts | 1 place; `concernsTold`, `tiesOf`, `together.ts` come through it |
| organisations | `resolveValidity`, src/validity.ts | 1; `knewEvent` then goes by the same |
| norms | `seesEvent` and `isLost` have the instant; `whenOf` and `knownAs` don't (src/state.ts) | 2, and some 10 callers, whose rows have it |
| norm-binding | the same | 2, and some 8 callers |
| calendar | `placingSeen`, src/placed.ts; **and** src/placings.ts:66, which compares by `standsAs(row.item)` | 2, or the placing is read and can't be taken out |
| counsel-packets | `#owner`, src/eyes.ts; **and** `case "event"`, src/stood.ts:197 | 2, or it reads "seen" with no day |
| **obligations, not in the notice** | `matchDate`, `matchSeen` (src/occurrences.ts), `asStands` and `wasSeen` (src/event-keys.ts), `usesSeen` (src/held.ts: a power's use since is passed over) | 5 |
| **analysis** | not `restSeen`: same answer. `restsOnWithdrawn`, src/withdrawn.ts, once it keeps beside a calculation which events its maker read as withdrawn | 1 and a field |
| datasets | nothing: `restSeen` answers the same by either id | 0 |
| **filing-facts** | `isWithdrawn`, `keptEvent` (src/blanks.ts), which have the instant | 2 |

Of `slice/determinations`, `norm-answers`, `success-records`, `breach-effects`, `filings`, `action-dates` and `plans` I saw that each asks of a kept id, and didn't walk them. Their notice says "look whether what is kept since the joining is asked by the kept id". For determinations qd3qzv sets a limit: of one made since, whoever had lost the act isn't told which act it is of.

**For `splitEvent`:** `edge/words`, the two sentences, **in L itself** (its test goes through every code). Nobody else.

## 7. Cases

New, `test/workers/asked-as.cases.ts`:
1. Bo, A lost, B read: kept before, in the same second, after; `at` `null`.
2. The same after, where Bo sees nothing of B, and where he first saw B later: A.
3. Three joined; parted again; brought back.
4. Carol, and somebody who sees all: always the id given.

New, `test/workers/split-first.cases.ts`:
1. The first refused, the others split, and `knownBy` of the old id as before.
2. Bo sees P2 and P3, with and without a hidden P1: P2 refused alike, P3 split alike.
3. Two joined: the first of either side refused; all of a side still `events_joined`.

**Old cases made untrue** (each splits off the first): `ids-added.cases.ts:49`, `team.cases.ts:240`, `parted.cases.ts:299`. In the first, split the added one off and turn what is expected; in the other two hold an undated testimony first, so that what moves is the second. The other 23 uses in time's tests were read: they take a later one or are refused earlier.

## 8. Readings, for Bob to overturn

1. What was recorded of an event since it was joined counts as of the one event, also for whoever had withdrawn what they saw of it. *Tradeoff:* whoever sees the payment's own paper can see from it which happening it was for.
2. An event can't be split so that its first source goes. *Tradeoff:* the member has to choose the others, also where the first is the wrong one; the wrong one then keeps the id.
3. The first is the first that the member sees. *Tradeoff:* they may be refused where, by a hidden source, nothing would have been lost; nobody tells them why.

## 9. For Arch

1. **What was kept by who sees only the part split off is lost to them** (section 2, end). It needs "until when" beside `since` in `eventIdsSeen`, which five packages read. *Recommended:* a flaw notice on `splitEvent`, weight 2, "before a screen splits an event", and not in L. Text: "Whoever sees only what was split from an event loses what was matched to it before: that stays under the old id, which they no longer see, and the duty reads overdue to them. `splitEvent` refuses the first source, which keeps it for who sees that one alone. Should: a splitting is told by `eventIdsSeen` as a joining is, until when the two were one."
2. **Shorten or split?** *Recommended:* shorten (section 4). 
3. `ntp0jstd3`'s text is to be corrected as it closes: "the first that the call sees".

**For Bob: nothing.** 8vc2p7, 8ghvb1, qd3qzv and hwv8dh settle it.

**Canon, at the landing:** 8vc2p7, third paragraph, after "nothing that was kept of it is told as the other's": "What was kept by its id since the joining is of the event that it was joined to, for whoever knew that one by then." And at hwv8dh or beside it: "An event isn't split so that the first source that the member sees of it goes: the others are split off." Owed by the packages of section 6 for the first, nobody for the second.
