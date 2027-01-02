# substrate/entities in landing L: `nwswq7q4f`, somebody or something entered by mistake

For Arch #49 and Port #54, 2 January 2027. By reading alone, on /home/user/br-b2-joint 0e01f1102d; nothing was run, raised, folded or closed. Paths are under packages/. S (origin/claude/sm-b35-s) has this package as it is here, code and contract, so the design opens the same on it.

**In short.** An entry is withdrawn by any member, with a reason, and brought back by any. From then on it is offered nowhere and matched by nothing; what names it stays and reads as before. Seven new items (reader: one added), one a type and one a code; `Entity`, `createEntity` and every other old item stay as they are. Some 110 lines of code, 130 of cases, one new table. It can be settled now.

**One departure from the notice:** it asks "where nothing rests on it". The act here doesn't ask (section 3).

## 1. Wrong today

A third "Tobias Fenn", or a case "Orrin v. ...: Its court and number aren't entered yet", stays in every list for good. Who meets it: any member who chooses somebody (People, a case, a tie, an office, a bias statement, an act's participants). Two more harms, read in the code:
- **Each paper read since names both.** `recognizeReference` (src/resolve.ts) holds a resolution to every entity that goes by the name, so the third Fenn gathers documents of his own.
- The assistant finds three by `subjects_named`, and can't tell which is meant.

Taking back the name doesn't help: `withdrawAlias` leaves the label, which `subjectsNamed` and the directory go by.

**Does br-undo's way for a case entered twice serve for both?** No. `withdrawProceeding` of `substrate/judgments` needs a case whose court and number are entered, and another that stays. It keeps what it is for, and this is the way for the rest (question 2).

## 2. The contract items

Fifteen packages take this contract whole and are due on any new item: `edge/words`, `substrate/analysis`, and `ui/` action, ai, apart, case, document, entry, find, intake, matter, projects, question, settings, subjects.

| Item | New or changed | Used by |
|---|---|---|
| `withdrawEntity({ entity, reason })` -> `{ entity }` | new op, authored | nobody yet |
| `bringEntityBack({ entity })` -> `{ entity }` | new op, authored | nobody yet |
| `entitiesWithdrawn({ ids })` -> `EntityWithdrawal[]` | new op, a look; with its type | nobody yet |
| `withdrawnAmong(entities, ids)` -> `ReadonlyMap<string, Instant>` (reader: was a set) | new read for packages | nobody yet |
| `subjectsHeld(entities, ctx, ask)` (reader) -> as `subjectsNamed` | new read for packages | nobody yet; `slice/following` will |
| `IdentifiersStand` = `"identifiers_stand"` | new code | nobody yet |
| `Entity` (60 due), `createEntity` (62) | **untouched** | |
| `subjectsNamed` (17), `entityDirectory` (15), `entitiesByAlias` (17), `resolve` (23) | type untouched; each leaves a withdrawn one out. A sentence in their comments, which nobody's tests rest on | |
| `addAlias`, `addIdentifier`, `declareRelation`, `testify` | type untouched; `entity_unknown` for a withdrawn one | |
| `entityOf`, `readEntity`, `labelsOf`, `relationsOf`, `declaredReach`, `reachedFrom`, `concerns`, `namingDocuments`, `resolutionsFor`, `entitiesNamed`, `entitiesListed`, `entityByIdentifier`, `identifiersHeld`, `entitySeen` | untouched, and answer as before | |

**Due: 16 with the package itself,** the number of low-notices.md. No old case of another package can turn, as none withdraws an entity.

```ts
/** The entity holds a standing scheme identifier, which is withdrawn first (`withdrawIdentifier`). */
export type IdentifiersStand = "identifiers_stand";

/** Takes an entity entered by mistake and a reason, and withdraws it, whoever entered it and whatever names it; the
 *  withdrawal is kept with its author. From then on `subjectsNamed`, `entityDirectory` and `entitiesByAlias` leave it
 *  out, no reference is resolved to it, and no act here says anything new of it (`entity_unknown`). Everything that names
 *  it stays, and every other read answers it as before; `entitiesWithdrawn` says that it was withdrawn. Nothing tells the
 *  caller what rests on it. Undone by `bringEntityBack`. Rung: reasoned. */
export const withdrawEntity: Op<
  { readonly entity: string; readonly reason: string },
  { readonly entity: EntityId },
  ArgumentsMalformed | EntityUnknown | TextMalformed | IdentifiersStand,
  "authored"
>;

/** Takes an entity that is withdrawn, and has it stand again with every alias and relation it had, whoever withdrew it;
 *  `entity_unknown` for one that isn't withdrawn. Rung: reversible. */
export const bringEntityBack: Op<{ readonly entity: string }, { readonly entity: EntityId },
  ArgumentsMalformed | EntityUnknown, "authored">;

/** That an entity is withdrawn as entered by mistake, and when; by whom and why, for members alone, `null` to any other
 *  call. */
export type EntityWithdrawal = {
  readonly entity: EntityId;
  readonly at: Instant;
  readonly by: Actor | null;
  readonly reason: string | null;
};

/** Takes up to 500 ids of any kind, and answers those that name an entity that is withdrawn now, in the order given; any
 *  other id is passed over. */
export const entitiesWithdrawn: Op<{ readonly ids: readonly string[] }, readonly EntityWithdrawal[],
  ArgumentsMalformed | IdsOver, "look">;

/** Takes the handle and ids, and answers which of them name an entity that is withdrawn now, each with when it was. For a
 *  package that offers entities to choose from, or goes through all of them (`entitiesNamed`, `entitiesListed`), to leave
 *  these out or mark them. The registry is everybody's, so it takes no context. */
export const withdrawnAmong: (entities: Entities, ids: readonly string[]) => ReadonlyMap<string, Instant>;

/** Answers what `subjectsNamed` does for the same asking, those withdrawn among them: for a package that refuses by it,
 *  since an entry withdrawn by mistake must not let a person be searched for. It is offered to nobody to choose from. */
// canon:008bcy — There is never an unattended crawl of, or search for, a person
export const subjectsHeld: (
  entities: Entities,
  ctx: CallContext,
  ask: { readonly words: string; readonly kinds: readonly string[] | null; readonly after: string | null; readonly limit: number },
) => Outcome<Page<Entity>, ArgumentsMalformed | KindUnknown | PositionMalformed>;
```

(reader) **Why a map:** the export marks an entry as withdrawn, and a date belongs to that; `entitiesWithdrawn` is an op, which a rendering can't wait for. A set would have to change later. **Why `subjectsHeld`:** section 5, last paragraph.

**Bytes:** 58,415 now, some 3,400 for these and 600 for the sentences in old comments: 62,400 of 100,000. No split.

**`Entity` without a mark, at a price:** whoever reads an entity by its id isn't told there that it was withdrawn, and has to ask beside it. A field would make 60 packages due and most would do nothing with it.

## 3. The act

| | |
|---|---|
| Who | any member in their own session, whoever entered it. No administrator is needed, as for a name, a relation, an event. No AI, and no machine |
| Reason | required, a member's reason (`memberReason`), read by every member. The form says so, since a reason may tell of a hidden project |
| Rung | reasoned to withdraw, as `withdrawAlias`; reversible to bring back, as `bringEventBack` |
| Kinds | all eleven |
| Refused | no such entity, or withdrawn already: `entity_unknown`. A number stands on it: `identifiers_stand` |

**Why it isn't refused where something rests on it.** This package can't know: lines, events, money, rules and statements lie above it. Asked through a slot, the refusal would tell a member that something they can't see names the entry (8vc2p7). And it isn't needed: nothing that names it breaks, since its id answers as before. The form shows beforehand what the member can see of it, by the reads that the page has. *So it is the canon's way for an event (qd3qzv): what rests on it stays.*

**Why a number holds it up.** A number that a source gives is a sign that the thing exists, as a register's row is for an event (`event_from_source`). And rows of tables find their parties by it (`entityByIdentifier`): left standing, they would go on writing money to a withdrawn entry; passed over, the number could be given to another, and bringing the first back would make two holders. Every member reads an entity's numbers, so the refusal tells nothing. Withdrawing the number is one more act, with its own reason.

**Kept in** a table of its own, `entity_withdrawal`, exported, a row for each withdrawal: entity, author, when, reason, and who brought it back and when. At most one open for an entity. `entity` is append-only and stays so. The table goes into `TABLES` and `ENTITIES_READINGS`.

**The code:** a condition "not withdrawn" in `byAlias`, `byAliasExactly`, `entitiesByFold` (and **not** in `entitiesByFolds`, which `entitiesNamed` uses), `subjectsNamedRun`, and the two queries of `entityDirectoryRun`, where a position whose entity was withdrawn since still reads on, for it is read from `entity` itself. `heldEntity` stays; the four acts that add something ask a `standingEntity` in its place.

## 4. What becomes of everything that names it

| What | Becomes |
|---|---|
| lines, posts, ties, offices held | stay, with its name |
| events: participants, concerns | stay. Who took no part is withdrawn there (`withdrawParticipant`) |
| duties, rules that bind it, adoptions | stay, met and late as before. Nothing of a government changes by this act |
| money, parties, funds | stay; no total moves |
| a case of a court with its number | stays in the list of proceedings; `judgments` withdraws that itself |
| bias statements about it, and how far they reach | stay and reach as declared. So nobody gets out of a statement by withdrawing whom it is about |
| declared relations | stand, and can be withdrawn one by one |
| documents read before | go on naming it, by a name or a member's word; read again, no new reference leads to it. What was read meanwhile isn't matched to it when it is brought back, until that is read again |
| claims that two records are one person | stay; it is no candidate for a new one |
| questions, hypotheses, projects, follows | stay |
| a case being prepared, a letter, a packet | as before, its name too |
| a published case | as signed |
| an export, a team's copy | has it, with the withdrawal as a row |

Withdrawing says "there is no such entry to choose". It never says "this is that one": one person is never merged into another (32ys7n, dk21v7), so no field names the one that stays. The reason can, and for persons a claim does.

**No cascade:** nothing cited became untrue.

## 5. Who learns what

- **Every member alike,** in every project: the registry is everybody's. `entitiesWithdrawn` says when, by whom and why. Nobody gets a To-do, whoever entered it included.
- **Hidden and absent:** the act answers the same whether or not something hidden names it, and so does each refusal. An entry that only a hidden paper names is readable to all today; that doesn't change.
- **An AI** isn't offered it by `subjects_named`, `entity_directory` or `entities_by_alias`. It can still meet the id in a line or an event, and `read_entity` answers it. So `entitiesWithdrawn` is open to it, with `null` for who and why: "Find which of some entities a member withdrew as entered by mistake. Where one was, say so, and name it as no party to anything new." `read_entity`'s own purpose gets "Ask `entities_withdrawn` beside it." (`src/model-uses.ts`; no contract.) It may neither withdraw nor bring back, nor propose it.

(reader) `slice/following` guards likewise, by `subjectsNamed`: whether an address that is looked at unattended asks for a person by name (src/names.ts:60, `008bcy`). `slice/register-imports` asks the same by `entitiesNamed`, which keeps a withdrawn one. So as the design stood one guard would have opened by the withdrawal, and the other not. It asks `subjectsHeld` instead.

**Two reads keep a withdrawn one on purpose,** since guards go by them: `entitiesNamed` tells `case-checks`, `question-keeping` and `determinations` that words name a **person**, before something goes public or is asked. A record withdrawn by mistake must not open that. Whoever only offers by it leaves it out through `withdrawnAmong`.

## 6. Owed above, as notices at the merge; none is built in L

| Package | Asks | When |
|---|---|---|
| `edge/words` | the two acts' words and the code's, **in L itself** (its tests go through every code) | L |
| `ui/subjects` | the act on a person's page, and on a case's whose court and number aren't entered; "Withdrawn as entered by mistake", by whom, when, why, and "Bring it back", at the top of its page; before it, what names it as far as the member sees | the screens' job |
| `app/plane` | `entitiesWithdrawn` in the assistant's tools beside `readEntity` | the next job there |
| `slice/find` | its search of subjects goes through `entitiesListed`: leave withdrawn ones out (src/subjects-lane.ts) | before the screens offer the act |
| `substrate/interest-checks` | `everyPerson` (src/checks.ts) checks a withdrawn person still, and could notice a conflict of somebody who isn't there: leave out | the same |
| `slice/case-checks` | `officesAlike` (src/notices.ts) counts a withdrawn office as a second of that name | the same |
| `intake/interpretation` | `whomIn` (src/states.ts) and `entitiesIn` (src/titled.ts): two of one name make it undetermined whom data is of | the same |
| `slice/export` | its rendering in open standards marks one as withdrawn (src/render-source.ts) | before the first export |
| `substrate/judgments` | question 2 | |
| `ui/document`, `ui/find` (Explore) | a name that leads to a withdrawn one says so | with the screens |

`slice/following` (reader: it does owe) asks `subjectsHeld` in place of `subjectsNamed` in src/names.ts, before the screens offer the act. `organisations` needs nothing: a seeded office is keyed by its row, so the next seeding doesn't make a withdrawn one anew.

**Words:** `withdraw_entity`: "Withdraw this entry" / "It is offered nowhere any more. What names it stays. Any member can bring it back." `bring_entity_back`: "Bring it back" / "It can be chosen again, with the names it had." `identifiers_stand`: "An official number is recorded for it, so it can't be withdrawn as it is." / "Withdraw the number first, if that is wrong too." The words of `entity_unknown` ("There is no such person, body or thing in your team's record...") are met by who adds a name to a withdrawn one from an old page; they are near enough.

## 7. Cases, one new file `test/workers/withdrawn-entities.cases.ts`

1. Three of one name, one withdrawn: gone from the three reads, in both orders of the directory and across a page whose position it was; `readEntity`, `labelsOf`, `relationsOf`, `declaredReach` and `entitiesNamed` as before.
2. A reference read afterward resolves to the two alone; one read before still leads to the third.
3. With a number: refused; the number withdrawn: accepted.
4. Withdrawn twice; brought back twice; brought back, it is as before, deeply equal. Each act that adds something: `entity_unknown` meanwhile.
5. (reader) `subjectsHeld` has the withdrawn one where `subjectsNamed` hasn't; `withdrawnAmong` says since when.
6. `entitiesWithdrawn`: a member reads who and why, the assistant `null`; an id of another kind and a standing one are passed over.

Before the first run: reads.cases.ts:425-435 names tables of the package for its migration case; a new table of one step doesn't touch it.

## 8. Readings, for Bob to overturn

1. **Any member may withdraw any entry, whoever entered it and whatever names it, and any may bring it back.** *Tradeoff:* a real person or office can disappear from the lists by one member's mistake, and nobody is told but who opens its page.
2. **What names it isn't touched or flagged.** *Tradeoff:* a line to a withdrawn office reads as good as any until its page is opened, or the list marks it.
3. **One with an official number isn't withdrawn until the number is.** *Tradeoff:* two acts and two reasons.
4. **Papers read before go on naming it.** *Tradeoff:* a document's list of names can still show the third Fenn. Taking those out would reach `ties` and Explore.
5. **It doesn't say which entry stays in its place.** *Tradeoff:* whoever follows an old link has to read the reason.

## 9. For Arch

1. **`slice/find`, `interest-checks`, `case-checks` and `interpretation` first, or the screens?** Until the screens offer the act nobody can reach it, so nothing is wrong in between. **Arch: these four before or with the job of `ui/subjects`** (reader: `slice/following` with them, five).
2. **A case withdrawn as entered twice still stands in `subjectsNamed`.** Should `withdrawProceeding` withdraw the entry too, as `organisations` calls `createEntity`? **Arch: yes, by a notice to `judgments`** (reader: raised): and `correctProceeding`, which has the case stand again, brings it back. Not in L. One thing to walk there: whether the court's number is also held as a scheme identifier, which would refuse it.
3. **The assistant told of it without who and why.** **Arch: yes,** without who and why; the reason is a member's word on a person.

**For Bob: nothing.** c8rw4e, qd3qzv, p3dmzw and me5rsg settle it.

**Canon, at the landing:** a rule beside me5rsg, in Subjects: "An entry made by mistake is withdrawn by any member, with a reason, and can be brought back. It is offered nowhere any more and no reading leads to it. What names it stays, and reads its name. One with an official number isn't withdrawn until the number is. No AI does either." Owed by the packages of section 6. The screens' acts (3j471j, ss9p66) are folded with their job.
