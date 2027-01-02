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
 *  knew that one by then: what is kept since is of both. Of what took the place of something kept before, it is given when
 *  the first was kept. Asked before `eventOf`, `eventWithdrawn`, `knownBy` and `eventLost`; whoever lists by an event
 *  leaves out what this answers as another. Internal: a package names the event by `eventKnownAs` of it. */
export const eventAskedAs: (time: Time, ctx: CallContext, id: Id<string>, at: Instant | null) => Id<string>
```

**How it is judged,** by what `src/apart.ts` and `src/ids-seen.ts` have already:
1. `at` is `null`, the id stands itself, or nothing was joined (`sidesOf` is `null`): the id. So nearly every call costs one look.
2. Else go up from the id's side (`sideOf(id)`). While that side was joined (`joinings.get(side)`) and `at` is after that joining: if `knownThrough(state, ctx, joined.into, at)` has an entry, `joined.into` is the answer so far. Go on from `sideOf(joined.into)`.
3. The last answer so far, or the id.

(reader) The first draft answered `sideOf(joined.into)`, the one that stands. That loses a payment: A into B, the payment kept by A, then B into C, and Bo, who lost A, reads B's paper. C would be answered; `knownBy(C, at)`, asked next, goes by the second joining, which is later than the payment, and lists nothing. So the payment is withheld from him, though B's page has it. By B, the id next above, `knownBy(B, at)` lists B's paper, and `eventOf(B)` reads the one that stands. An id that he never knew is named to nobody, since each package names by `eventKnownAs`.

Step 2's test answers as the one by which B's page finds the payment (`knownBy(A, at, as B)`): for an instant after the joining the two are the same, worked out from `idsSeenBy`, so they can't differ. It is needed: to a Bo who sees nothing of B, or came to see B only after the payment, the payment stays one of A, as if nothing had been joined. Without it, it would vanish for him, and that tells of B.

**The walk.**

| What was kept by A | Read by Bo | Why |
|---|---|---|
| before the joining, by anybody | of A: withdrawn, as today | `at` isn't after it |
| in the joining's own second, by a clock that keeps seconds | of A | as `isOfOtherSince` has it now |
| after it, by Carol | **of B, with B's day** | the mend |
| after it, and Bo sees nothing of B, or saw it only later | of A | step 2 |
| after it, A the id that was **kept**, B joined in | as today: the id is B's to him | `eventLost` and `knownBy` do that already |
| A into B into C, he reads C alone | of C | step 2 goes on |
| A into B, kept, then B into C; he reads B's paper (reader) | of B, which reads as C | step 2 answers the id next above |
| after it, by Carol, in place of one kept before it: a later determination of a line, a success that replaces one (reader) | of A, all of the line | the instant given is the first one's. Else Bo reads in one line that the older is of a withdrawn event and the newer of B, and knows that A was joined into B |
| Bo looks at A's own page, where he brings it back (reader) | Carol's payment isn't listed there | it reads as of B now, and there it would show B's day under A. `knownBy(A, at)` still says yes, so the list has to ask this read |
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

**What it doesn't mend,** for splitting at all: whoever sees only what was split off, P2, loses what was matched while it was one event, for that stays under the old id. (reader) And so does one who sees P2 and P3 where P1 is hidden from them: Ann, who sees all three, may split P2 off; the other reads the old id by P3 alone from then on, and is told nothing of what was matched between P2 and P3. No refusal can help: the caller may see what others don't. See question 1.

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
| together | 100,611: over by 611; some 200 more with the reader's two sentences in `eventAskedAs` |

**Recommended: shorten first, in comments alone.** 3,257 bytes are `// canon:` lines that stand twice or more; `8vc2p7` alone stands eleven times at 117. Keep it at `eventWithdrawn`, `knownBy` and the new read and take it from the other eight (some 940 bytes), then one of each pair of `72kdx3`, `5qbxm3`, `chgaaz` and `tfvt4k` (some 600). That leaves about **99,250**. Comments aren't counted in what tests rest on, so nobody is due, and `src` cites each key still. br-undo did the same.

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
| money | `eventTold`, src/facts.ts; **and** `factsNamedTo` there, asked of a withdrawn event (reader); `datesRemoved` (src/removed.ts) | 3; `concernsTold`, `tiesOf`, `together.ts` come through the first |
| organisations | `resolveValidity`, src/validity.ts | 1; `knewEvent` then goes by the same |
| norms | `seesEvent` and `isLost` have the instant; `whenOf` and `knownAs` don't (src/state.ts) | 2, and some 10 callers, whose rows have it |
| norm-binding | the same | 2, and some 8 callers |
| calendar | `placingSeen`, src/placed.ts; **and** src/placings.ts:66, which compares by `standsAs(row.item)` | 2, or the placing is read and can't be taken out |
| counsel-packets | `#owner`, src/eyes.ts; **and** `case "event"`, src/stood.ts:197 | 2, or it reads "seen" with no day |
| **obligations, not in the notice** | `matchDate`, `matchSeen` (src/occurrences.ts), `asStands` and `wasSeen` (src/event-keys.ts), `usesSeen` (src/held.ts: a power's use since is passed over) | 5 |
| **analysis** | not `restSeen`: same answer. `restsOnWithdrawn`, src/withdrawn.ts, once it keeps beside a calculation which events its maker read as withdrawn | 1 and a field |
| datasets | nothing: `restSeen` answers the same by either id | 0 |
| **filing-facts** | `isWithdrawn`, `keptEvent` (src/blanks.ts), which have the instant | 2 |
| **people** (reader) | `eventSeen`, src/sight.ts: a link kept since is withheld from him, not told wrongly | 1 |

**The seven slices, walked (reader).** In each case: Bo lost A, A was joined into B, he reads B, and Carol kept something by A since. The one read does for all seven; none needs another item of time.

| Package | Today | Owes |
|---|---|---|
| determinations | `actToCall` says "withdrawn" of the act, and B's determination isn't told as B's | everything that takes an act's event with `madeAt`: `isActSeen`, `isActSeenAs`, `isActOfAll`, `actToCall`, `isActLost`, `actUntil` (src/standing.ts), and the reads by `kept.event` in src/reading.ts, acting.ts, saying.ts, removed.ts, comparisons.ts. **By the instant of the line's first determination,** not its own: qd3qzv says that one made since in a line that he knew doesn't tell him which act it is of, and `lineTold` keeps it apart. By its own instant it would stand in one line with the first, one withdrawn and one of B. One function beside `eventNow` (src/spelling.ts) that gives a determination's event to a call, and all go through it |
| norm-answers | right: a page is of the act asked for, and what was kept since is found by `knownBy(its, at, as)` and told as of that one; A's own page is refused | nothing |
| success-records | the success reads `withheld`, with no matter | `successShown` and the list's `eventKnown(about.id)` (src/successes.ts), 2; of one that replaces another, the first's instant. `eventIs` goes by determinations |
| breach-effects | right: a cure's document is told to be the office's by the papers of an event, before any joining, whenever the cure was linked; a later act goes by determinations | nothing. `eventWithdrawnAt` takes the id that a caller worked out |
| filings | what filled a blank is called withheld | `sourceSeen` and `sourceKnown` (src/outgoing.ts), with the version's instant, 2 |
| action-dates | the date reads as by an event out of sight, and has no day | the basis as a call reads it: `hidesEvent` (src/eyes.ts), `dueSeen`, `isUnfound`, `goneOf` (src/stands.ts), `basisKnown`, and `knewEvent` of a proposal (src/proposals.ts). Best once, where a date is taken up for a call, with `date.at` |
| plans | the option's date is withheld | `sawThen` and `knew` (src/sight.ts), `counted` and `asKnown` (src/option-dates.ts), src/removed.ts, all with `statedAt`, which is already when the basis was last given |

`slice/projects` `measurements` (src/readers.ts) asks the same with an instant: 1 place.

**For `splitEvent`:** `edge/words`, the two sentences, **in L itself** (its test goes through every code). Nobody else.

## 7. Cases

New, `test/workers/asked-as.cases.ts`:
1. Bo, A lost, B read: kept before, in the same second, after; `at` `null`.
2. The same after, where Bo sees nothing of B, and where he first saw B later: A.
3. Three joined; parted again; brought back. (reader) Among them: kept between the two joinings, with Bo reading the middle one's paper: the id answered is the middle one's, and `knownBy` of it has his paper.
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

1. **What was kept by who sees only the part split off is lost to them** (section 2, end). It needs "until when" beside `since` in `eventIdsSeen`, which five packages read. **Arch: yes, a notice of weight 2** (reader: raised, wider than drawn here, onto `ngmcxzp3d` of `eventIdsSeen`, where the mend lies; the canon adds a flaw to the open notice of its item, and on `splitEvent` that is `ntp0jstd3`, which L closes).
2. **Shorten or split?** **Arch: shorten** (section 4).
3. `ntp0jstd3`'s text is corrected as it closes: "the first that the call sees". **Arch: yes.**

**For Bob: nothing.** 8vc2p7, 8ghvb1, qd3qzv and hwv8dh settle it.

**Canon, at the landing:** 8vc2p7, third paragraph, after "nothing that was kept of it is told as the other's": "What was kept by its id since the joining is of the event that it was joined to, for whoever knew that one by then." And at hwv8dh or beside it: "An event isn't split so that the first source that the member sees of it goes: the others are split off." Owed by the packages of section 6 for the first, nobody for the second.
