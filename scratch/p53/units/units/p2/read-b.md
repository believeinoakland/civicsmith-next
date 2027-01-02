# P2, unit B (`np7aqkctv`, whose a paper is): blind reading of Port B's paper
Read, not run: nothing was tested or type-checked, no code changed. Code: `origin/claude/br-p1-u1` a5371aa000; `app/plane/src/in-text.ts` is the same in `/home/user/br-p1-u7`. Paper: `origin/claude/port-b33-scratch:scratch/port-b33/units/b33-whose/paper.md`. My table was drawn before the paper was opened (`read-b.blind.md`, beside this).

**Verdict: the place is right, the paper isn't ready to build as it stands.** Right: nothing of `substrate/time` is needed; the answer belongs in `slice/breach-effects`, the text in `app/plane`, worked out at each read, kept nowhere. Five findings change its code (1 to 5), one changes `slice/case-checks` and `slice/success-records` (6), two are words (7, 8). Weight: 3 is the gravest.

## 1. My table
"Counts" = the paper is taken as the office's own. One function judges it, `tellsOwn`, reached by `ownBy` (`linkCure`, by the member's sight) and `undoneNot` (by the whole record, less what was withdrawn for the call).

| The words that the participant's attestation cites | Today | By the paper | Should be |
|---|---|---|---|
| name the office, or its holder by a line open to all | counts | counts | counts |
| a day and nothing else, holder known by a line with a stated end | **counts, wrong** | no | no |
| a day and nothing else, holder unknown, or **in office still, no end stated** | **counts, wrong** | **counts, wrong** | no: nobody's name stands there, whoever held it |
| other words, none of the office's or the holder's, holder known | **counts, wrong** | no | no |
| the same, holder not known | counts | counts | counts (not known) |
| name a holder known only from a paper hidden from the reader, no open line | counts | counts | counts, for everybody alike |
| name nobody of theirs; the holder is known only from a hidden paper | counts | **no: tells that there is such a paper** | counts, for everybody alike |
| stand in ANOTHER document than the one judged (`by.passage`) | **counts, wrong** | **counts if that other paper names the office, wrong** | no |
| the day in them is no day of the paper's making (`meeting`, `effective`) | counts | holder asked as of that other day, so **it can wrongly say no** | holder not known |
| scan, hidden text, picture, other script, initials, shortened | counts | counts | counts |
| "May 12" for the Mayor, "Mar. 12" for a City Manager | counts | **counts: the month passes for a shortened "Mayor", "Manager"** | no |
| the whole document cited | counts | read whole | counts, unread, as on the event's page |
| testimony, a source's row, reported, stale | tells nothing | the same | the same |

| Who reads it | What they read once such a cure falls | Right? |
|---|---|---|
| The act's page | `stands: false`, `not_the_office`; within a day the breach gets `cure_moved` | yes |
| Owners of an edition that says so | `outcomesOver` → `cureEnded` → `not_the_office` → To-do "Your team doesn't stand by that any more" | told, but **said too strongly**: finding 6 |
| A case being prepared, a cure carried | `outcomeStands` false: `nothing_to_carry`; `why-out.ts` gives `not_the_office` with the way to mend it | yes |
| A letter or packet not yet sent | `curesBeside`: the cure leaves `stand`, goes to `apart` (`isLeftOpen`). An approved letter reads `moved`, `statement_not_current`; `isCuredApart` warns whoever sees the cure | yes |
| A letter already sent | nobody is told, as with any cure that falls today | as today |
| A plan | the matter is no longer `fixed`, nor is recognition offered (`done.ts` `standing`) | yes |
| A letter of thanks | `isUntold` is true of it: what it thanks for reads as not known | yes |
| An escalation still open | may no longer end as `restored` | yes |
| An escalation that ended by it | keeps that ending; the page of the act alone tells of the fall | as today |

## 2. Findings
**1. Weight 3. The hole stays open for nearly every office.** The paper counts a date-only passage wherever `holderOf` gives no holder. A line with no stated end never gives one: `holderFor` (`organisations/src/structure.ts`) answers `end_unstated`, which is how whoever is in office today is mostly recorded. So the notice's own case, "a passage that gives only the letter's date", still makes the paper the office's. Its ruling 3 names only offices without a line. **Mend:** where nothing but a day stands in the words, no name does, whoever held the office. The reader answers that apart (`day_alone`), and it needs no holder. *Left:* "Date: March 12, 2026" has a word beside the day, so it is judged by the holder.

**2. Weight 3. The holder read by `whole` tells of a hidden paper (8vc2p7), and the paper's mend doesn't heal it.** Reader A doesn't see the line of holder Ruiz. Without it: not known, the cure stands. With it: `not_the_office`. The paper would compare both in `isDateWithheld`, which sets `withheld`: then A reads that something is withheld, which they wouldn't if it didn't exist. Nor does judging by each call's own sight do: the page would say that the cure stands while `outcomeStands`, by the whole record, refuses to carry it. **Mend:** everybody is judged by the lines open to the whole team: `{ ...whole(), sight: { projects: [], skeleton: [], administers: false } }`, the form of `ownSight`. One answer for all, nothing to compare, `isDateWithheld` and `linkCure` untouched. *Tradeoff:* who held the office, known only from a limited paper, helps nobody, not even those who see it; then it counts as today, or, where an open line names another holder, the member cites words that name the office.

**3. Weight 2. Another document's words.** `AttestedBy.passage` may lie in another document than the dated fact (`givenAttestation` asks only that it is captured). The paper reads `by.passage ?? fact.passage` unasked, so a newspaper's "the City Clerk wrote" makes letter A the clerk's own, though vs0tsj wants what the document states itself. If that other paper is hidden, the answer tells of it too. **Mend:** the passage must lie in the document judged, else the attestation tells nothing.

**4. Weight 2, untrue of an office. The holder on the wrong day.** The paper asks who held it on `fact.value`, whatever kind of day that is. A letter of March that cites "effective 1 July" is held against July's holder, and March's signature reads as lacking. **Mend:** holder known only where `MADE.has(fact.kind)`.

**5. Weight 2. A month passes for a shortened title.** `mayShorten`, as drawn, takes "its first three letters or more" and anything ending in a dot: "May" for "Mayor"; "Mar." for "Manager" (m, a, r in order); "Apr." for "Appraiser"; "Jan." for "Juana". Then the flaw stands for a mayor every May. **Mend:** `mayShorten` and the initials are asked of the text without the dates found in it.

**6. Weight 2, public, of an office. An edition's owners are asked to say too much.** They are told (`over.ts`, `late.ts`), but `not_the_office` isn't in `LEFT_OPEN`, so the To-do reads "Your team doesn't stand by that any more. Say so on the docket." This unit makes cures fall for no more than a missing citation, and the team would take back in public that the office undid its act, where the truth is undetermined (the notice's own word). **Mend, two lines:**
- `slice/case-checks/src/late.ts`, `LEFT_OPEN`: `not_the_office: "undetermined",` The To-do then reads "Your team's record leaves that undetermined now", with the reason as it stands.
- `slice/success-records/src/over.ts`, `OPEN`: add `"not_the_office"`. Else an owner from whom something is withheld gets `not_told`, whose key differs from the other owners', and one outcome owes two entries.

**7. Weight 2. The refusal says something untrue and leads nowhere.** "Nothing recorded shows that the document is the office's own" is read by a member whose event does name the office as author. There is a way: "add a source" on the event's page with the same date and a passage that names the office (`attest`; another passage is another attestation), then name the office anew by that source (`addParticipant`). **Words**, `edge/words/src/words/codes/`:
- `slice-breach-effects.ts`: `not_the_office: "Nothing recorded shows that the document is the office's own. Record with its event that the office wrote, sent or signed it, by words of the document that name the office or whoever held it then.",`
- `slice-determinations.ts`: `not_the_office: "Nothing recorded shows now that the document is the office's own, by words of it that name the office or whoever held it then.",`
- The `not_the_office` of `slice-case-checks.ts:64` already gives the way; its "from the document's own words" becomes "from words of the document that name the office or whoever held it then".

**8. Weight 1. The paper's page is wrong in three small things.**
- "Nobody is told at once … only when something on the line moves": the daily whole round of `slice/determinations` asks `lineMoved` of every standing determination (`lookAt`), so a fall, those of the landing too, is told within a day. Nothing to build.
- `breach-effects/contract.ts` has 39,470 bytes now, not 38,534. With 1,300 more it is far under 100,000. `determinations` (99,981) isn't touched.
- The whole document cited: answer `null` unread, as `namedBy` of `ui/subjects` does; it also spares reading a long paper at each look.

**What the paper leaves out of design.md's unit B:** (a) its case "a passage that names the office" and the rest run only against a made-up reader: kept, since the text's own cases run in `app/plane`; (b) the second look, whether `readUnder` and `outcomeStands` still differ by a hidden paper on an act's page. Looked at here: the page goes by `readUnderFor`, and `actsBecame` answers before `breachReads` and `followedNot` read the whole line, so I found no difference left on the page. `outcomeStands` still reads the whole record, for `success-records` alone, which asks `outcomeGone` and `outcomeLost` beside it. Nothing to build; I traced only what `cures.ts` and `eyes.ts` hold.

## 3. The code to start from
**app/plane/src/in-text.ts**, beside `hasStated` (the paper's `hasOneOf` with findings 1, 5, 8):
```ts
export const namesReader =
  (text: TextKeeping, view: () => View): NamesReader =>
  (ctx, passage, names) =>
    passage.extent.kind === "document" ? null : hasOneOf(textAt(text, ctx, [passage]), names, view());

/** A text without the dates found in it, by which a month is no shortened name; `null` where none can be looked for. */
function undated({ pieces }: Read, view: View): string | null {
  const made = matchersOf(view);
  if (!made.ok) return null;
  return pieces
    .map((piece) => {
      let [rest, from] = ["", 0];
      for (const { start, end } of made.matchers.dates(piece)) {
        rest += `${piece.slice(from, start)} `;
        from = end;
      }
      return rest + piece.slice(from);
    })
    .join("\n");
}
// canon:8ghvb1 — Undetermined is a first-class answer
export function hasOneOf(read: Read, names: readonly string[], view: View): ReturnType<NamesReader> {
  const rest = undated(read, view);
  // Letters that are no part of a day may be somebody's name; where there are none, nobody is named.
  if (read.isWhole && rest !== null && rest !== read.pieces.join("\n") && !/\p{L}/u.test(rest)) return "day_alone";
  let isUntold = !read.isWhole || names.length === 0 || rest === null;
  // … the loop of the paper, with `mayShorten(rest ?? "", all, words)`, and `return "one"` for its `true` …
  return isUntold ? null : "none";
}
```
To look at first: whether `dates` takes the weekday along ("Tuesday, March 12"). If not, take out the `weekdays` of `languageWords` too, as `namesMonth` reads them.

**slice/breach-effects/src/undoing.ts:**
```ts
/** What is open to the whole team: who held an office is asked by this alone, so that whose a paper is reads the same to
 *  everybody, and tells nobody that a paper out of their sight says who held it. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
const openSight = (state: State): CallContext =>
  ({ ...state.given.whole(), sight: { projects: [], skeleton: [], administers: false } }) as unknown as CallContext;
/** Whether the words cited were found to name neither an office nor whoever held it on the paper's day. */
// canon:8ghvb1 — Undetermined is a first-class answer
function namesNeither(state: State, cited: CitedPassage, fact: DatedFact, office: string): boolean {
  const { named, entities, organisations, whole } = state.given;
  if (named === undefined) return false;
  const open = openSight(state);
  const alike = officesReadAlike(organisations, office as EntityId);
  const held = MADE.has(fact.kind) ? alike.map((one) => holderOf(organisations, open, one, fact.value)) : [];
  const holders = held.flatMap((one) => (one.ok && one.value.holder !== null ? [one.value.holder] : []));
  const isKnown =
    holders.length > 0 &&
    held.every((one) => one.ok && (one.value.holder !== null || one.value.undetermined === "no_line_covers"));
  const names = [...alike, ...holders].flatMap((id) => {
    const one = entityOf(entities, open, id);
    return one.ok ? [one.value.label, ...one.value.aliases] : [];
  });
  const has = named(whole(), cited, names);
  return has === "day_alone" || (has === "none" && isKnown);
}
```
In `tellsOwn`, `isOf` ends so (`MADE` moves above it):
```ts
    if (!("datedFact" in by)) return false;
    const fact = datedFactOf(state.given.time, ctx, by.datedFact);
    if (fact?.passage.document !== document) return false;
    const cited = by.passage ?? fact.passage;
    return cited.document === document && !namesNeither(state, cited, fact, office);
```
The head of the file says that the record tells whose a document is "in one way"; add: "and the words cited for that name the office or whoever held it then, as far as it can be told."

**slice/breach-effects/contract.ts** (`CitedPassage` from `substrate/entities`):
```ts
/** What the words at a passage have of some names: `one`, by a word that tells whose it is; `none`, only where they were
 *  read whole, by no machine, and no word of any stands there, shortened or in another script either; `day_alone`, where
 *  nothing but a day stands there, so that nobody is named, whoever is asked of; `null` where that can't be told. It answers
 *  at once. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type NamesReader = (
  ctx: CallContext, passage: CitedPassage, names: readonly string[],
) => "one" | "none" | "day_alone" | null;
```
In the start: `readonly named?: NamesReader;` with "Without `named`, it can be told of no passage whom it names, and each counts." Optional, since `slice/success-records` and `tools/world-actions` start the package too, and read as before without it.
In the rule on cures, after "its author, sender or signatory": ", by words of that document itself. Words found to hold nothing but a day tell it of nobody, nor do any found to have no word of the office's names or of those of whoever held it on the day that the document was made, as far as papers open to the whole team tell who did; where that can't be told, they count".

**app/plane/src/compose.ts**, in `startBreachEffects({…})`: `named: namesReader(text, common.view),`.

## 4. Cases, held against the ops by reading
**app/plane/test/names-in-text.test.ts.** The paper's seven rows hold by hand, with `"one"`/`"none"` for `true`/`false`, but the first: "12 March 2026" is now `day_alone`. Add: `["Mayor"]`, "Dated 12 May 2026" → `none`; `["City Manager"]`, "Dated Mar. 12, 2026" → `none`; the same by the paper's code → `null`, which is what the case is for.

**slice/breach-effects/test/workers/named-by-nothing.cases.ts.** `canceled` (`tools/world-determinations/src/cases.ts:179`) gives one attestation, direct, day kind `issued` (in `MADE`), `by.passage` and the fact's passage both paragraph 0 of one paper: past every condition of `tellsOwn` but the new one. `linkCure`'s refusals in order: the breach seen and its project joined; the norm read as broken (`judged … "noncompliant"`); the passage readable; `orderSeen` `later` (4 August after June's act); then `ownBy`. So `not_the_office` is the first that can refuse, as the paper's case 1 wants.
`test/workers/world.ts` starts the package with no `named`: give the world a reader that a case sets, `null` until then, so that older cases read as before.

| # | Reader | Who held the office | Expected |
|---|---|---|---|
| 1 | `none` | open line, 1 January to 31 December 2026 | refused `not_a_cure`, `not_the_office` |
| 2 | `one`; `null` | the same | linked, stands |
| 3 | `none` | no line; then a line with no stated end | linked, stands |
| 4 | `day_alone` | no line | refused `not_the_office` (finding 1) |
| 5 | `none` | the only line from a paper limited to DUES (`limit`), read by one in DUES and one who isn't | linked; both read that it stands, `withheld` false (finding 2) |
| 6 | linked by `one`, then `none`, then `one` | open line | stands; `not_the_office`; stands |

Case 5 tells only what it should if the made-up reader keeps the names it was given: assert that the holder's name isn't among them. The lines are made by `recordLine`; its arguments are in `slice/action/test/workers/changing.cases.ts:152`. I haven't held `recordLine` or `limit` against their parsers: the writer does that before the first run.
Finding 6: one row in the case of `slice/case-checks` that reads `late.ts`, and one in `outcomes-over.cases.ts`; the writer first searches both suites for `not_the_office` with `"over"` or `not_told`.

## 5. For the coordinator
- **More becomes due than design.md counts.** `breach-effects`' contract changes, and these use it: `app/plane`, `edge/words`, `escalation`, `filing-facts`, `filing-templates`, `filings`, `plan-replies`, `plans`, `success-records`, `ui/matter`, `world-actions`. Finding 6 adds `case-checks`, in `src` alone. So B belongs in P2's one list and not on its own.
- **Rulings with their tradeoff, for the record:** the paper's 1, 2, 4, 5; its 3 becomes "where the holder isn't known, words other than a day count as today"; and finding 2's: who held an office is asked by what is open to the whole team.
- **Cures fall at the landing**, each told within a day as `cure_moved`; by findings 1 and 5 more of them than the paper expects: every one linked by a date alone.
- s9p9w3 and vs0tsj need a sentence each, by Arch's fold.
- No question for Bob.

**Not verified:** whether `dates` takes a weekday along; whether an older case of a suite that starts the whole plane links a cure by a date alone (I found no `linkCure` in the tests of `app` and `dist`).
