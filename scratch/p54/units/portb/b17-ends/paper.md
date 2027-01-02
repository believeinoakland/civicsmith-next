# When an adoption ends, and whether the section that imposes still stood (1275, 1276)

By reading, on `claude/sm-b17-portions` at 7da207067; nothing was run. NB = `substrate/norm-binding`, N = `substrate/norms`. The rules are a session's readings, under Arch's rule of 30 December; none of it is Bob's words. "Falsely" below means that an act could be told as "not followed" by a rule that no longer bound the office.

## 1. The two causes, and one rule for each

**1276, a section.** A fact names a law and perhaps its portion; `binds` asks the whole law.
- Imposition: NB `src/binding.ts:89-96` asks `versionOn(row.by_norm)`, which is `versionInForce` of the whole (`:129-136`). `by_path` is never read.
- Incorporation: `incorporating` (`:111`) and `workedOut` (`:172`) never read `from.path`.
- `bindingTurnsOn` asks `inForceTurns` with `path: null` (`:384`), and `laws` holds ids alone (`:420`).
- Pages record `path: null` always (ui/subjects `src/standard-forms.ts:218`, `:262`, `:269`), so reading the path alone would mend next to nothing. The passage cited is always there.

> **Rule A, the provision.** An imposition holds by the section of the law that imposes, an incorporation by the section that takes the norm in, an adoption by the section of its act: the portion that the fact or relation names, or, where it names none, each held portion in whose passage the passage cited lies. On a day on which that section isn't in force, an imposition or incorporation doesn't hold. Where it is overridden, or it can't be told, that can't be told either.

**1275, an adoption.** `startedBy` (NB `src/standing.ts:47-56`) asks only whether the start has come. Both readers go by it: `src/binding.ts:82`, and for the parts of a body `src/from-above.ts:55`. The adopting act (`act_norm`) is read for sight alone.

> **Rule B, the end.** An adoption made by a held norm ends on the day on which that norm, or that section of it, was repealed, or after its stated last day. What was done before is held to the adopted norm as before. That no end is stated changes nothing. After a sign of an end that isn't certain, whether it still holds can't be told: never "binds", so never "met" nor "broken".

## 2. How the making act is known, and what is a sign of its end

`Adoption.act` is a held norm with its text (`act_norm`; the passage cited lies in it, `src/facts.ts:184`), or a dated event. So Rule A finds the section of an act that is a norm; adoptions have no path of their own, and need none.

| What the record holds | From when | The adoption |
|---|---|---|
| a repeal of the act, or of the section (a relation `repeals`); a government's withdrawal of a policy is recorded so, or as a stated end | the repeal's day | ended |
| a last day stated in the act's own period | the day after | ended |
| a repeal by a norm that adopts another edition or standard | the repeal's day | ended; the new one begins by its own adoption, on its own day: two facts |
| a repeal or a stated end known to a month or a year | the first day that it may be | not known; ended after the last |
| a repeal by an event with no day (put off) | the first day on which the repealing norm may have begun, every day where that isn't known | not known |
| a stated end that is an event with no day | every day | not known |
| the act amended, moved, or changed in a part that the section holds or may hold | that day | not known: the new text or place may still adopt it, and doesn't say here |
| a later version of the act (one key, or superseding it), which starts later | the first day on which it may have begun | not known |
| the act's declaration corrected, the two differing on the end (a disputed end) | the days on which they differ | not known; where they agree, that |
| the section overridden by another norm | those days | not known |
| **later edition:** the same body adopted another version (one instrument key) or edition (one designation) by an adoption that may have started later | the first day on which that one may have started | not known, also where the later one has itself ended |
| two ends that differ, both of one declaration | the earlier | ended, as N reads every norm (`endingOf`) |
| a repeal that a member withdrew, or that is only proposed | | no sign |
| none of these, or nothing states an end | | holds as today |

- **An act that is an event** has only the sign "later edition". Otherwise it stands. No new op is built to state its end: a member who holds the repeal can hold the motion's text as a norm, record the adoption by it and withdraw the first.
- An adoption by an event that was put off or canceled is no sign (`adoptionStart`'s `unadopted`). One that starts at an event with no day is one from its beginning on.
- Two adoptions that both start on one same known day are no sign of each other: both bind, as now.
- "Later edition" goes by the body itself (rule: one body), never by an adoption of a body above or below.
- The notice npv72r13j proposed "not known" after a firm repeal. Arch's rule governs: ended.

## 3. One place, and no second way

**The end is N's to tell.** `InForceAnswer` can't: `boundNotStated: "end"` stands both for "nothing states an end" (no sign) and for "within the month of the end" (a sign). So `versionInForce` takes a `path` and answers `ended` beside its answer, worked out in `src/inforce.ts` from the one `endingOf` (`:153`), `reaching` and `revisionsOf` (`:491`). `versionAt` (`:256`) takes a portion already.
- `ended: "yes"` needs the last day by a stated end or a repeal alone: `endingOf` keeps that beside `last`, which an amendment gives too. A repeal on the day of a move stays not known, as `isOfMove` has it.
- A successor that starts when this version does (`laterThan` says `no`) is its correction and is asked the same; where it doesn't hold the portion, its whole, `asRule`.
- `inForceTurns` takes in the days of that correction, and the first day on which a repealing norm whose event has no day may have begun. The rest it has: both ends of every band, doubts, later versions' starts.

**The section is NB's to find**, in one new file, `src/provisions.ts`, for all three (imposition, incorporation, adoption). Of a norm, a path or `null`, and the passage cited:
1. A named path that is held: that one. `portionRelation` is asked by N, so a repeal of what lies around it, or in it, is reckoned there and nowhere else.
2. No path, or one that the call is told isn't held: every portion of `portionsOf` set against the passage by `extentRelation` of `found/passages`. In its passage (`same`, `narrower`): asked, instead of the whole. Within the cited passage, `unreadable`, or in another document of the text: it may bear, so where it isn't in force (or shows a sign of an end) and the whole is (or shows none), it can't be told. `disjoint`: not asked, as an imposition by a section is refused today where its passage isn't in the section's.
3. No portion holds it: the whole.
4. Several hold it: undetermined where one is, else not in force where one isn't, else in force. An answer `overridden` counts as undetermined, since whether the overriding norm binds this body isn't asked here (as Port B's rule for duties has it).

**In `binding.ts`:**
- `versionOn(norm)` stays for the norm itself. An imposition asks its provision.
- An incorporation carries only while its section stood; where that can't be told and the incorporating norm binds or may, it is `adoption_undetermined`. `basisOf` still names every relation, but stops only at one that holds (`:215`), or an answer would rest on a repealed section.
- `startedBy` becomes `holdsOn`: its start as today, then its end. Ended gives neither ground nor doubt; not known gives `unsure`, so `date_undetermined`, a code that exists. Both callers take it unchanged in form.
- An adopting act named in `without` makes the adoption count for nothing, as an imposing law named there does.
- `removed` takes in what each provision's answer says went.

**`BindingTurnsOn`:**
- `laws` becomes the provisions: of each imposition, adoption and relation that takes the norm in, `{ norm, path }` for each portion asked and `path: null` for the whole beside them. Reading `null` too keeps every reader of today right.
- `days`: `inForceTurns` of each of these, and the first day on which a later edition's adoption may have started; `withDayBefore` as it is. Its ground ("an adoption only ever begins", `:361-366`) now reads: between two of these days it only begins, so what comes of it shows at the stretch's end. That still holds, since every end and every sign is one of the days.
- `events`: those of the later editions' adoptions too. The events by which a law or act ends are its owner's to tell, as now.
- `daysToAsk` is unchanged.

**Keepers of answers** hear of a repeal by N's feed, since the act is in `laws`. Of a later edition they would hear nothing: its entry names another norm. So the entry of an adoption, recorded or withdrawn, names last, among `norms`, each other version or edition that the same body adopted, worked out in the act that tells it.

**Editions.** NB can't read a designation: a detail is its layer's. The slot `registerEditionsReader` is filled by `startStandards` through the handle it has already, with a pure comparison of two norms. It is asked only of norms that one body adopted.

**`substrate/standards`:** `adoptionsFor` leaves out what had ended and marks what may have (`ended`). `inForceOf` (`src/reads.ts:175`) lets the adoption that started last decide as before; where that one may have ended, `end_undetermined`. An older edition doesn't come back once a later one was repealed: it is itself not known by the sign "later edition".

## 4. Stored rows from before

- NB's and N's rows don't change, and nothing is migrated. From the first read, an old imposition or relation with `path: null` goes by its passage, and an old adoption by `act_norm` and its passage. Some answers so become less firm, or name nothing that binds; none becomes firmer. One can turn from "undetermined" or "binds" to "benchmark" only where a member declared it one, which settles no outcome.
- A fact whose passage was taken out is seen by nobody already (`rowSeen`).
- Entries of the feed from before name no other edition. They are only of the past.
- `slice/determinations` keeps `bound.by[].laws` in its pins as ids: an id there reads as `{ norm, path: null }`. Its old pins, and case-checks' `MeasuredPin.norms`, lack the adopting acts (7).

## 5. Sight

- Every read is by the call's own sight: `relationSeen`, `portionSeen`, `rowSeen`. A member who may not see the paper that repeals (or the later edition's adoption, or the passage of the portion) gets the answer as if it weren't held: the adoption binds, with the same `restsOn`, no note and no doubt. No field, count or reason differs from a record without that paper. That is the head's rule of the contract (`8vc2p7`), and as with 1234 nobody is told that there is one more they may not see.
- Two members can so read "binds" and "can't be told" of one act. That is so today for a law's repeal.
- `days` and `laws` may tell of it to the whole sight. `days` is never kept or shown (it says so), and a count of either isn't told.
- A portion hidden from the call is read as none named (3, step 2), so "not held" isn't an answer that gives it away.
- What went with a file or document: `removed` tells whoever could see it, as for an imposing law.
- Not mended here, the same as for an imposing law today: slices that ask by the whole record and leave out what doesn't count in a project (`bindsWithout`) can't leave out a repeal alone. See 10.

## 6. The contract forms

**N, 99,670 bytes now, 99,921 after: 79 left.** (Trims of the same comment are in that count; another agent is in the file, so it is counted again before the edit.)
```ts
export type VersionInForce = {
  readonly answer: InForceAnswer;
  readonly ended: "yes" | "not_known" | "no";   // new
  readonly knownThrough: readonly KnownThrough[];
  readonly laterVersions: readonly Norm[];
};
export const versionInForce: (norms: Norms, ctx: CallContext,
  ask: { readonly norm: NormId; readonly path?: PortionPath | null; readonly date: string },
) => Outcome<VersionInForce, NormUnknown | PortionUnknown | DateMalformed>;
```
Comment added: "`ended`: `yes` past its stated last day or a repeal; else `not_known` where by then it may have ended, was amended, moved or changed in part, or a later version may have begun; else `no`, though no end is stated. A correction of it is read too: where the two differ, `not_known`."

**NB, 72,878 now, about 76,070 after: about 23,900 left.**
```ts
export type BindingTurnsOn = { /* norm, facts, lines, days, events as they are */
  readonly laws: readonly { readonly norm: NormId; readonly path: PortionPath | null }[];
};
export const adoptionsFor: /* as it is, but each item: */
  AdoptionHeld & { readonly through: BodyAbove | null; readonly ended: "no" | "not_known" };
export type EditionsReader = (one: Norm, other: Norm) => boolean;
export const registerEditionsReader: (bindings: NormBindings, reader: EditionsReader) => Outcome<true, SlotClosed>;
```
Unchanged in form, with a new sentence each: `Imposition`, `BindingUndetermined`, `BindingRead`, `BindingChanged.norms`. Rules A and B stand in the head, before "reliance", with the signs of (2) in one paragraph.

**standards, 17,013 now, 82,870 left after:** `EditionInForce`'s `why` gains `"end_undetermined"`. **edge/words:** one line, "because it can't be told whether the adoption had ended". `obligations`: no change of its contract.

## 7. What changes, lowest first, and the order

| Package | Work | About, lines of code |
|---|---|---|
| `substrate/norms` | `ended`, `path`, two more turns | 50 |
| `substrate/norm-binding` | `provisions.ts` (new, 110), `standing.ts`, `binding.ts`, `from-above.ts`, `start.ts`, `facts.ts` with `expunged.ts` for the feed | 260 |
| `substrate/standards` | the slot filled; `end_undetermined` | 25 |
| `substrate/obligations` | `src/displaced.ts`: `one.laws` gives `.norm` | 1 |
| `edge/words` | one line | 1 |

Cases: about 350 lines in small files of their own. `found/passages`, `organisations`, `app/plane`: nothing.

**The changed `laws` stops four of Port's packages from compiling.** In this unit's pull request each gets the smallest mend, `laws.map(({ norm }) => norm)`, and answers as it does today: success-records `src/rests.ts` (`bindingRests`), determinations `src/norms.ts` (`boundBy`), norm-answers `src/list.ts` (`uncounted`, `ruleDocuments`), case-checks `src/bound.ts` (`restingElse`) and `src/measured.ts` (`measuredPin`).

**What Port must take up** (what is to come of it; how is theirs):
- **norm-answers** `ruleDocuments`: the papers of each provision at its portion, relations on what lies around it or in it among them; those of adopting acts now come in by themselves, and so does leaving out an adoption whose act doesn't count (`uncounted`). Its answers on a day need nothing: `binds` gives them.
- **determinations** `boundBy`/`ownOf`: what bounds each provision at its path, compared by norm and path (`boundSince` finds by `norm` alone). `groundsOf`: for an adoption, what bounds its act, its later versions and its correction, as for an imposing law; an incorporation by its `from.path`. `moves.ts` takes `norms[0]` alone of an adoption's entry (`:116`): each named last must stir too. A pin from before is read with today's grounds beside it, or a repeal of an adopting act stirs nothing there.
- **success-records** `bindingRests`: `versionRests` of each provision with its path in place of `null`.
- **case-checks**: a held check from before lacks the adopting acts in `MeasuredPin.norms`: it is void once, or read anew. `bearsOnMeasured` hears of a later edition with no change.
- **ui/subjects** (`path: null`): nothing is needed. **ui/published** and **slice/public-read** show an edition's `why`: the new word comes by itself.

**Order:** (1) `claude/sm-b17-portions`; (2) `claude/br-every-day`, which changes the very lines above and compares relations by `portionRelation` already; (3) this unit, with the four mends; (4) Port's take-up. From (3) on, whatever is asked anew is right. Until (4), what is kept isn't told that an adopting act was repealed. Both before the walk.

## 8. The cases to prove

N (one file):
1. `ended` of: nothing stated; a stated end; a repeal; a repeal in a month (before, within, after); an amendment; a move; a move and a repeal on one day; a repeal by an event with no day, before and after the repealing norm's start; a later version; a correction that adds an end.
2. A portion: its own repeal, the repeal of the section around it, the repeal of a part of it. On every day of a year, `ended` turns only on a day that `inForceTurns` gives.

NB, sections:
3. An imposition with no path, its passage in 5(a): 5 repealed; 6 repealed (still binds); 5(b) repealed with the passage all of 5 (undetermined); 5 overridden (undetermined); the day before the repeal (binds).
4. The same with the path named; and a portion in another document of the text.
5. An incorporation by a repealed section: not carried, and by a second section that stands it is, `restsOn` ending at that one; a circle.

NB, adoptions:
6. Each row of the table in (2), on the day before, the day of, and after; by the body and by a department of it.
7. A repeal with a new edition on one day: the old binds to the day before, the new from that day. With a gap between: neither.
8. An act done "in 2024" with the repeal in June: undetermined, though the two ends of the year are asked alike; and an adoption that begins in May and ends in September.
9. An event's vote, then another edition adopted: not known from that start; the same edition adopted again: no sign; both on one day: both bind.
10. An office outside all that the body adopts, after the adoption ended: nothing is told by it.

Sight and keepers:
11. A member who may not see the repeal, the later adoption or the portion's passage: `binds` equal, field by field, to that of a record without it; `removed` empty.
12. `bindsWithout` the adopting act; `laws` names act, law and incorporating section; the feed names the other edition, recorded and withdrawn, and when its document is expunged.

standards: 13. A repealed edition gives `none_decides`; one that may have ended `end_undetermined`; the old edition doesn't come back; a later one decides over it.

Old cases to look at first: the exact `laws` in `held-to.cases.ts`, exact answers of `versionInForce` in N's `inforce.cases.ts`, exact `norms` of the feed, and standards' two editions adopted one after the other, of which `binds` now calls the older not known.

## 9. Texts for the canon (to Arch)

- **New, under `5zrp9d`: "An adoption ends with the act that made it".** An adoption made by a held norm ends on the day on which that norm, or the section of it that adopts, was repealed, or after its last day where one is stated. What was done before that day is held to the adopted norm as before. A repeal that puts another edition or standard in its place ends the one adoption, and the other begins on its own day. Where a sign of an end doesn't settle it, whether the adoption still holds is undetermined from that sign on: the act was amended, moved, displaced or replaced by a later version; its end has no certain day; or the body adopted another edition later. That no end is stated is no sign.
- **To `m1nrdd`:** it binds by the section that imposes, on the days on which that section was in force, and not after its repeal though the law stands. Where the section isn't recorded, it is found by the passage cited. Where that section was displaced by another law, or it can't be told whether it stood, that is undetermined. An incorporation holds by its section in the same way.
- **To `ajxk3v`:** also where it can't be told whether an adoption had ended.
- **To `qseccr`:** an adoption that had ended decides nothing, and where it can't be told whether the one that started last had ended, the edition is undetermined.

## 10. Open points for the reader

1. **A later edition as a sign** ("later edition" in 2) is the one part that Arch's rule doesn't name word for word; the notice does ("replaced by one that adopts another edition"). I keep it: an adoption by a council's vote has no other sign, and without it `binds` calls an edition binding that `editionInForce` says was replaced. It costs the slot, the feed's names and about 60 lines. Without it, the rest stands.
2. **A moved act** leaves the adoption not known, as `pegwa2` has the act itself. It is safe and asks the member for one more record. The other reading (it goes on) could miss a repeal at the new place.
3. **An amended act** likewise: "not known", not "ended".
4. **`disjoint` holds for passages that overlap in part** (two regions of a page). I take them as apart, as the refusals of today do. Is there a case in which a member's passage runs over a section's edge? To call it "can't be told", `found/passages` would have to tell overlapping from apart.
5. **A section that began later than its law** (ntzp06hcb's "other way") can't be told: N holds no start of a portion. Such a section comes in with a new version, which has its own start.
6. **A repeal that counts in another project alone** (5): for laws it is so now. I would raise a notice on `bindsWithout`, not widen this unit.
7. **Pages relate laws whole alone** (`standard-forms.ts:262`), so a member who records the repeal of a section there ends the whole law. That makes answers less firm, never falsely firm, but it needs its own notice.
8. **An incorporation's `to.path` isn't read either:** a law that takes in one chapter of a standard makes all of it bind, by which an act can be told as "not followed" falsely. Neither notice has it. I would raise it as a flaw before the walk, not build it here.
9. **`whomItBinds` still lists an ended adoption**, as it lists one that hasn't begun, and with no day asked it can't say more. The page may be read as "still adopted".
10. **79 bytes are left in N's contract.** Whatever comes next there splits it.
