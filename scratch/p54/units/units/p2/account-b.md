# P2, B: whose a paper is, by the words it cites (np7aqkctv). Account
Branch claude/br-p2-b, off claude/br-p1-u7 40db08d04e. NO TEST WAS RUN. Type checks (nice, one at a time) and biome pass for slice/breach-effects, app/plane, slice/success-records, slice/case-checks, edge/words; `package-keys --check` passes.
Nobody but the writer has read any of its three commits.

## Built, by read-b.md
| Finding | Where |
|---|---|
| 1, a day alone names nobody, whoever held the office | `hasOneOf` (app/plane/src/in-text.ts) answers `day_alone`; `namesNeither` (breach-effects/src/undoing.ts) |
| 2, who held it by what is open to the whole team | `openSight` (undoing.ts) |
| 3, words of another document tell nothing | `ownTold` (undoing.ts) |
| 4, the holder only on a day of the paper's making | `MADE.has(kind)` in `namesNeither` |
| 5, a month is no shortened title | `undated`, `mayShorten` (in-text.ts) |
| 6, an edition's owners | `LEFT_OPEN` (case-checks/src/late.ts), `OPEN` (success-records/src/over.ts) |
| 7, the owners' words | edge/words: slice-breach-effects, slice-determinations, slice-case-checks |
| 8, a document cited whole isn't read | `namesReader` |
`tellsOwn` of the reading is `ownTold` since P1; the condition stands there.

## Where I went beyond or beside read-b.md
1. **Finding 3 overturns cases of P1 that read-b.md didn't list.** Seven cases had a hidden paper ("The office wrote that letter.") make the letter the office's for who sees it. By vs0tsj ("told by what it states itself") it can't. Expectations rewritten, none weaker: breach-effects joined-own (2), withdrawn-removed (2), line-told (1 of 3); success-records withdrawn-holds, withdrawn-since. In withdrawn.cases only a comment. event-withdrawn of breach-effects reads only bo, who reads as before.
   Gained: whose a letter is now reads alike to all who see it.
2. A month's name that is a holder's name: "Dated April 3, 2026" for April Jones is "can't be told", not "named"; the drawing would have answered `one`.
3. A month with its year, or a weekday beside a day in figures, is taken as a day alone.
4. "Mr.", "Dr." and the like (the language's `abbreviations`) and "P.M." shorten no title; else "Mr. Fenn" would leave every Mayor untold.
5. Names are asked for once each: an entity's label is among its aliases too (entities/src/registry.ts:212).
6. `NamesReader` is listed in edge/words test/unmet-types.ts (between packages), else bound.test.ts fails.

## What read-b.md named as not verified
- **The date matcher takes the weekday along**: `start` in found/recognisers/src/content/matchers.ts:465, for dates with the month in words; not for figures ("Tuesday 03/12/2026"), so `undated` takes weekdays out.
- **`recordLine`**: parser organisations/src/declare.ts:360 (kind, from, to, role, capacity, title, valid, basis); `judgeLine` lines.ts:169.
- **`limit`**: world/src/intake-capture.ts:130 `(w, document, projects, who)`; `limitable` of intake/withholding.

## The new cases, each act against its op
slice/breach-effects/test/workers/named-by-nothing.cases.ts:
| Act | Refusals read | Why it passes |
|---|---|---|
| `entity(person, "Juana Ruiz")` | entities/src/registry.ts:177-195 | a kind held, a name, no contact in it |
| `limit(document, [DUES])` by ann | withholding `limitable`, `projectsRefused` | uploaded by ann alone, never published, nothing cites it yet; she sees DUES (world.ts:276) |
| `recordLine` holds | organisations/src/lines.ts:186-225, line-acts.ts:52-60 | `holds` from a person (lines.ts:83), capacity `employee` (declare.ts:136), role and title `null`, days in order or the end `null` (validity.ts:118), passage of a paper in use that ann sees; no amount key |
| `judged`, `canceled` | as in undoing.cases.ts, same arguments | office and rule are those the world's list is for |
| `askForDate`, `holdEvent`, `attest`, `addParticipant` | time/src/dated-facts.ts:244, event-acts.ts:194, 336, 514 | ann sees both papers; kind `issued`, role `author`; the attestation is that event's own, as in withdrawn-removed.cases.ts |
| `linkCure` | breach-effects/src/curing.ts:78-95 | passage readable, letter of 4 or 5 August after June's act (`orderSeen` later), so `not_the_office` is the only one left |
Expected answers, by the contract's rule on what cures a breach: none with a known holder, refused; one or null, stands; none with no holder or no stated end, stands; day alone, refused; a holder by a hidden paper, stands for ann and bo, nothing withheld, and the holder's name isn't asked for.
app/plane/test/names-in-text.test.ts: 24 rows and one, each walked by hand through `dates`, `hasWords`, `mayShorten`.
slice/case-checks outcome-over.cases.ts: one more answer of the hand-filled slot. slice/success-records outcomes-over.cases.ts: `correctParticipant` (event-acts.ts:640-661; arguments as in breach-effects cures.cases.ts) to another writer and back.

## Older suites searched
- `linkCure` stands in no test of app or dist; every other world starts the package without `named`, where each passage counts as before. So no older cure by a date alone falls.
- `not_the_office` with "over" or `not_told`: none in case-checks, success-records, docket-signing or ui/case.
