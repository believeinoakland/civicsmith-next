# Two notices, one mend: `nagh8xrps` (no feed tells that a vote was taken back) and `nb0k0387x` (a hidden repeal still moves the answer)

Paper of Port B #18, 30 December 2026, on `claude/sm-b18-votes` (it stands on `claude/br-joint-39`). Read in the code; nothing was run. Paths are under `packages/`. For the blind reader, before it is built. Beside it: `contract-time.diff`, the whole change of time's contract as text.

## 1. What joint 39 has met already
**`nagh8xrps`: nothing of the feed.** Joint 39 moved the judgment into `substrate/norms` (`src/taken-back.ts`: `takenBack`, `isTakenBack`) and lets a rule's own force turn on it. So more kept answers hang on a relation between events than when the notice was written: whether a rule was in force, and what ended it, too.

**`nb0k0387x`: about half.** `versionInForce` takes `uncounted` (`substrate/norms/contract.ts:1307`), and `bindsWithout` hands its `without` on (`substrate/norm-binding/src/provisions.ts:88`). But only what *took a vote back* is left out by it. `isLeftOut` (`substrate/norms/src/inforce.ts:101`) leaves a relation or a stated end out only under `ofEnds`, which `endOn` alone sets (`:238`). `BindingTurnsOn` names `reversals` and no ends.

## 2. What is wrong today
**A vote taken back.**
- `relateEventsNow` (`substrate/time/src/event-acts.ts:890`) and `withdrawEventRelationRun` (`:924`) write the row and tell nobody. So does a merge that leaves a relation between an event and itself (`:736`).
- `slice/determinations` wakes on `norms`, `incorporations`, `bindings`, `dates` and `questions` (`src/moves.ts:46`). None tells of it, so the fall is noted only by the round that looks at everything, once in 24 hours (`src/consumer.ts:47`), and that the rule changed since a member's look is never marked: `src/grounds.ts:216` says in so many words that no feed names it.
- `slice/norm-answers` hears seven feeds (`src/consumer.ts:73-134`), none of this. A kept pair is worked out anew by the daily round alone.
- `slice/case-checks` keeps a digest of the events that a measured standard turns on (`src/measured.ts:98-107`). A new reversal adds its event to `BindingTurnsOn.events`, so the digest differs and the case is void: met. Not where the reversing vote enacted the next version (`next`): `events` then leaves it out. If that version's paper doesn't count in the project, the answer there turns "not known" and the digest stays.
- So the notice is right, but narrower than it reads: whatever is asked anew is right, and what is kept is wrong for up to a day; the mark alone is wrong for good.

**A hidden repeal.** An open law imposes a standard; a paper limited to project P says that the law was repealed. In project Q:
- `slice/case-checks/src/bound.ts:56-74` can't name the relation, since nothing gives it. `versionInForce` says "ended: yes", the imposition is "gone", the read is a benchmark on another day's ground, and `answerOf` makes it "undetermined".
- `slice/norm-answers/src/list.ts:434` (`aloneOn`) finds the end not counted and answers `null`; `isTold` (`:643`) takes the law out; `boundOn` answers `null` (`:688`): "not recorded".
- Both tell Q that something bears on the law. Item 1275, reading 9, says that Q reads what it read before.

## 3. The smallest mend
### 3.1 `substrate/time`: a feed of its own, and no cascade

A cascade would need a new cause in the closed list of canon `aef3q8`, words in two places of `edge/words`, and rows in `slice/reevaluation`; and it would flag every finding that cites either event as needing re-evaluation, also for "precedes" or "answers". `date_moved` would say something false. So: a feed, as `substrate/norms` has.

New file `src/relation-feed.ts`; new table `relation_change` (exported, append: `position` primary key, `relation`, `did`, `at`); its row in `TIME_READINGS` (`SAYS_NOTHING`). `tell` is called in the transaction of the three places above, for a relation of any kind. A relation already standing that is only answered again tells nothing. The position is worked out as in `substrate/norms/src/feed.ts:33`. Ends are read from the relation's row, by `idsOfEvent`.

New items, placed before `eventMovesGone`:

```ts
/** A place in the feed of relations between events: it only increases, with the clock, past a copy put back too. */
export type EventRelationPosition = Branded<number, "EventRelationPosition">;
/** That a relation was recorded or withdrawn; each end by every id that the event answers to now, its own first. */
export type EventRelationChanged = {
  readonly position: EventRelationPosition;
  readonly at: Instant;
  readonly relation: RelationshipId;
  readonly kind: EventRelationKind;
  readonly from: readonly EventId[];
  readonly to: readonly EventId[];
  readonly did: "recorded" | "withdrawn";
};
/** Answers these in order after a position, `null` for the start, at most 500, and `next`, where to read on. Not told: that
 *  one's document went, or that a merge gave it another end. Internal: no sight is applied, and no place shown. */
export const eventRelationsChangedAfter: (
  time: Time,
  after: EventRelationPosition | null,
  limit: number,
) => { readonly changes: readonly EventRelationChanged[]; readonly next: EventRelationPosition | null };
/** Who may be told of these (`ChangesSeen`): whoever sees both events and what the relation rests on. */
// canon:8vc2p7
export const eventRelationChangesSeen: ChangesSeen<Time, EventRelationPosition>;
```

**The contract's size.** 99,974 bytes now, 99,950 after, measured on the text (the line of the generator included; a reflow by biome may move it by a few bytes). Shortened, with nothing promised less: `CascadeReach` (what is said twice of other scopes, and four canon citations that stand elsewhere in the same contract), `CascadeLimit`, `eventMovesSeen`, `ChangesSeen` (one clause), `importEvents` (its first point and `mark`), `TeamEvent.putOffFrom`. The full wording is in `contract-time.diff`. The next item of time has no room: the package has to be split first (BUILDERS rule 1).

### 3.2 `substrate/norms`: `uncounted` means one thing everywhere
`ofEnds` goes (`src/portions.ts:10`, `src/inforce.ts:101, 238`): `isLeftOut` asks `uncounted` alone. So `inForce`, `versionInForce`, `overridesAt` and `endOn` leave the same out. One line more: in `undatedMayHaveCome` (`:476`) a relation whose event is `uncounted` may have come on any day, as `endOn` has it, since the first day of the acting norm may be told by the very paper that is left out.

- `InForceAsk`, last sentence, in full: "`uncounted` counts for nothing: of what took a vote back, as `isTakenBack` says; and of an end, each relation is as not recorded, each event gives no day, so what goes by it may have come on any, and the document of a stated end is as none."
- `endOn`, the sentence on `uncounted`: "`uncounted` is as `InForceAsk` has it. `eventUndated`: nothing dates it."
- `normsChangedAfter`: "That a stated end came, or an event's date moved, isn't told: `inForce` is asked on the day; that a vote was taken back, by `eventRelationsChangedAfter` of time."

By these the norms contract stands at 99,994 bytes (99,967 now).

### 3.3 `substrate/norm-binding`: `BindingTurnsOn` names the ends
One field more (`src/binding.ts:435-530`), worked out for the lead's norm and each of `laws` from `relationsAt(…, "temporal")` with `to` that norm, and from its stated end:

```ts
  readonly ends: readonly {
    readonly end: Id<string> | null;
    readonly event: EventId | null;
    readonly documents: readonly Id<string>[];
  }[];
```

- In the comment of the type, before "How a norm, a law": "`ends`, each by which the norm or one of `laws` ends, is changed or moves: a relation by its id, with the documents that it cites and those of the norm that does it; or its stated end, by the document that states it; `null` for one that states an event alone; and the `event` that gives its day: a sign for whoever leaves none of these out;"
- `bindsWithout`, after "one of `reversals`": "one of `ends`, by its `end`, which is then as not recorded; or its event, by which it may then have come on any day;"

Nothing changes in how `bindsWithout` works: `without` is handed on already.

### 3.4 Who asks with something left out
- `slice/case-checks/src/bound.ts` (also Port's), in `restingElse`: `...ends.flatMap(({ end, event, documents }) => [...(end !== null && isLost(documents) ? [end] : []), ...(event !== null && isLost(ofEvent(event)) ? [event] : [])])`.
- `slice/norm-answers/src/list.ts` (Port's): section 5.

## 4. Every reader, and what each does with it
| Reader | Today | With the mend |
|---|---|---|
| `slice/determinations` consumer | daily round | wakes; the fall is noted at once |
| `slice/determinations`, change since a look | never marked | marked, for whoever may hear of it |
| `slice/norm-answers` consumer | daily round | a round is owed |
| `slice/case-checks`, measured digest | void, but where `next` is given | void there too |
| `slice/success-records` | goes by `determinationsChangedAfter` | nothing to change: the determination tells |
| `slice/reevaluation` | cascades; of norms, only "superseded" | nothing: no finding is flagged by this |
| `slice/following` | asks each policy's force anew in its run | nothing |
| `slice/contradiction` | asks no norm's force | nothing |
| `substrate/like-cases` | counts anew at each read, for the caller | nothing |
| `substrate/obligations`, `substrate/calendar` | read no feed of norms; ask anew | nothing here; not changed |
| `substrate/analysis` | a kept reading of a target isn't told of any later change | open as `nveefq1r3`; this feed is what that mend can read |

## 5. What needs Port's agreement, line by line
**`slice/determinations`** (about 45 lines)
1. `src/moves.ts:44, 46`: a feed `"reversals"`, in `Feed` and in `WAKING` (so `FEEDS` and the consumer's `BEARING` have it). `:151`: its reader, over `eventRelationsChangedAfter`; `things` are the ids of `to` for the kinds `reverses` and `amends` of `eventKinds`, nothing for any other kind. `:33`: its line in the comment.
2. `src/norms.ts`: `votesOf(state, norm)`, the events by which a norm was enacted or at which it starts (about 8 lines). `:74` and `:86`: `Lead` leaves out `ends` too, as `days` and `reversals`; else every pin kept before would differ, and would hold ids of papers.
3. `src/forces.ts:127-129, 200-205`: beside `inDates`, `inReversals` over the same events, and `votesOf` of the norm, of each norm that acts on it, and of each later version. Worked out as it asks, so `Own`, which is pinned, keeps its shape.
4. `src/reading.ts:331`: the same feed asked of the leads' events.
5. `src/changed.ts:44, 98-120, 140-147, 194-235`: the feed in `FEEDS`; `votes` = `events` and `votesOf` of every norm in the grounds' `known` and `seen`; found by `feeds.reversals.entries(votes)`; heard by `eventRelationChangesSeen`. No pinned shape changes.
6. `src/grounds.ts:216`: the comment, which would be untrue.

**`slice/norm-answers`** (about 20 lines, 10 of them moved)
1. `src/list.ts:310` (`uncountedOf`): takes in what `endHere` builds for itself at `:407-418` (each relation whose papers don't count, each event of an end likewise, the paper of a stated end), and counts a relation by the documents of `from.norm` too. `endHere` then asks with `uncountedOf` alone. By this `aloneOn`, `forceOn`, `saysHere`, `isTold`, `standingOver` and `boundOn` leave out the same things, and `without` in `boundOn` (`:683`) holds them already.
2. `src/consumer.ts`, after `bindings`: a hearing `reversals`; it bears where a change is of the kinds `reverses` or `amends`.
3. `contract.ts:161-165`, one sentence: "An end, an amendment or a move that only such a paper tells of is as none; where such a paper gives its day alone, that isn't known."

**`slice/case-checks`** (about 9 lines): `src/bound.ts` as in 3.4; and `src/measured.ts:107`: the relation and `next` of each of `reversals` go into the digest, only where there are any, so that no other case prepared before falls.

**`slice/success-records`**: nothing. `src/rests.ts:141-165` names each acting relation, its norm and event, and each reversal already.

## 6. For each thing told, who may learn it
| Told | To whom | By what sight |
|---|---|---|
| that a relation was recorded or withdrawn | packages alone, with no sight | nothing of it is shown or counted; `eventRelationChangesSeen` first |
| that the rule changed since a look | whoever sees **both** events **and** every document that the relation rests on | as things stand now; a document deleted or expunged since, by who could see it as it went (`bundleHistory`); an event whose papers went, by `eventAttestedOnce`; one purged, nobody |
| who sees the letter and not the later vote | nobody | that there is a later vote is itself the leak; `takenBack` answers such a call nothing either |
| a relation that rests on a member's own word | whoever sees both events | as every relation is read |
| a withdrawal | whoever could hear of the recording | judged by the same row |
| `ends`, `reversals`, `days` of `BindingTurnsOn` | the asking package | never kept or shown; determinations leaves them out of its pins |
| that a law was repealed by a hidden paper | nobody outside its projects | they read what they read before |

That the consumer of determinations wakes for a hidden vote adds nothing new: what it writes, the daily round writes today. The reader should test this: `noteStanding` (`src/consumer.ts:182`) goes by `standingOf(state, kept)`, which takes no caller, so the note is made by the whole record, as for a moved day today; who is then shown it I have not followed to its end.

## 7. An entry kept from before
- Relations recorded before the table is there are not told, and are not filled in. Filling them in would have each look at a determination see them as new since, since what is gathered counts by its place (`since` in `src/moves.ts`). The daily round finds them. No team's site is installed while a flaw is open (BUILDERS rule 6), so there should be none.
- A copy put back: the feed goes on past its last place, as that of norms does; the table is exported.
- Pins of determinations and prepared cases keep their shape; only cases whose standard has a reversal fall once, rightly.

## 8. What is never falsely firm
- A repeal whose *relation* counts and whose *day* only a hidden paper gives: not known on any day, never "in force", never "ended".
- Several ends: each is left out by itself. One that counts still ends the law.
- What may be published: `boundOver` asks once by what counts and once by what may go, and answers "undetermined" where the two differ. So a repeal that counts in the project and may not be published never lets a case say "binds".
- **One thing gets firmer, and is meant to:** in a project where the repealing paper doesn't count, the law binds again, and "not followed" may be said, also in a published case, though another project of the team holds the repeal. `countsIn` and item 1275 (reading 9) decide it so; the other way tells of the paper.

## 9. Rows elsewhere
- `edge/words/test/unmet-types.ts:1777`: `EventRelationChanged` beside `ChangesSeen`, `between_packages`. No words: no code is met by a person.
- `app/plane`, `dist/bundler`: none; no new package, operation or slot.
- The pages `CLAUDE.md` of time, norms, norm-binding, determinations and norm-answers: a line each. A page under `docs/engineering/slices/port/owed/` says who must act on the comments that change.

## 10. Old cases made untrue
None found. In `norms/test/workers/taken-back.cases.ts` no event left out is one by which an end goes; `end-on.cases.ts` asks `endOn` alone, which stays. In `norm-answers`, `between.cases.ts:172, 201, 223, 241` and `provisions.cases.ts:122` are walked: the relation counts there and its day alone is hidden, and the answers stay (`boundNotStated`, `noVersionDecides`, `adoption_undetermined`, `not_recorded`). To be brought up to date where they list a type whole: cases that compare all of `bindingTurnsOn`'s answer (`norm-binding`: `ends`, `feed`, `open`, `outside`), which get `ends`.

## 11. New cases, each in a small file of its own
*time* — 1. Recording, withdrawing and a merge that joins both ends tell once each, in order, by every id; the same relation given again tells nothing. 2. Whoever sees the letter and not the later vote, or both votes and not the letter, is told nothing; once the letter is deleted, whoever could see it is told still.
*norms* — 3. A repeal left out is as not recorded for `versionInForce`, `inForce` and `overridesAt`; one whose event is left out may have come on any day; another repeal still ends it.
*norm-binding* — 4. `ends` names a repeal with its papers, those of the repealing norm among them, and a stated end; `bindsWithout` then binds as before.
*determinations* — 5. A vote that takes the adoption back wakes it: noted, and marked for whoever sees the vote; for another nothing is marked. 6. The same of the vote that enacted the rule.
*norm-answers* — 7. A repeal in another project's paper leaves the law binding here. 8. A round is owed once a vote is taken back, and none for "precedes".
*case-checks* — 9. The same as 7 for a leg; and where the repeal counts and may not go, undetermined.

## 12. Decided, worded as a ruling
**That a vote was taken back is told at once, to whoever may see both votes and the letter that says so; and a repeal that only another project's paper tells of changes nothing in a project** (technical, by a session of Port B, under Bob's delegation, items 208 and 243; none of it Bob's words).
1. *Time tells it by a feed of its own, and flags nothing.* Tradeoff: a finding that cites the vote isn't marked for a new look; only what turns on the rule is.
2. *What is left out for how a rule ended is left out in every answer alike.* Tradeoff: a project may go on holding an office to a law that another project of the team knows to be repealed, until that paper is opened to it.
3. *A repeal counts by the papers of the law that repeals too.* Tradeoff: one whose law is held in a limited paper counts for nothing, though the letter cited is open.
4. *Relations recorded before are not told again.* Tradeoff: found by the daily round, and never marked as a change.

To undo it: the feed's readers are taken out, and `uncounted` again means only what took a vote back.

## 13. Left alone, since neither notice asks it: each needs a notice of its own when this is built
- A **later version**, or an **override**, of the imposing law that only a hidden paper tells of still makes the answer "not known" (`endedAt`, `src/inforce.ts:502, 510`; `provisions.cases.ts:173` holds it so). The same kind of leak as `nb0k0387x`; it needs a list of a norm's versions, which no read gives.
- A **merge of two events on one day** can bring a reversal to an adoption, and nothing tells it. The daily round finds it.
- That a relation's **document was expunged** is told by the record's feed of documents alone; until the round a kept answer stays "not known", which is never falsely firm.

## 14. Order of commits, and size
1. norms: `uncounted` for all (about 8 lines changed, case 3). 2. norm-binding: `ends` (about 25, case 4). 3. time: table, feed, sight, contract (about 95, cases 1, 2), with `edge/words`. 4. norm-answers (about 20, cases 7, 8). 5. case-checks (about 9, case 9). 6. determinations (about 45, cases 5, 6). 7. pages and the owed page.

About 200 lines of code and 220 of cases. 1, 2 and 5 mend `nb0k0387x` with the first half of 4; 3, 6 and the rest mend `nagh8xrps`; either half can go alone.

## The coordinator's word (Port B #18), to be held against section 8
Item 1286 (after Bob's words in item 1089, "The case must say so", and w6sevv) goes before section 8's last point: where only a paper not open to all the project shows that a rule's law had ended, a case may not say "not followed" with nothing beside it. It states the conflict with a record not shown, and its owners are warned, as for a duty (1286, 1288). A mend that takes today's "undetermined" away and puts a bare "not followed" in its place isn't built. The reader works out the smallest way: the same statement for a rule, or the case's part left as it is until that stands.
