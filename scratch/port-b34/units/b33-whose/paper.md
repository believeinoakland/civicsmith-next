# np7aqkctv: whose a paper is, by the words that it cites
Read in /home/user/sm-b32-joint (cd1b5ce08). Nothing was run. No code was changed.
## Answer
**It can't be told from what `substrate/time` holds, so its contract gets nothing. Landing B1 can close without it.**
- Time has neither the office's holder nor its corrections. Both are in `substrate/organisations` (`holderOf`, `officesReadAlike`), which imports time. Time itself reads only `substrate/entities`.
- Time needn't say more than it does: `Event.attestations[].by` and `datedFactOf` already give the passage cited and the paper's day.
- The one user, `slice/breach-effects`, already holds `time`, `entities`, `organisations` and `whole` in its start. It lacks only the text, which `app/plane` reads for `slice/action-dates` in the same way (`DayGiven`, at once, asked anew).
- So it belongs in unit B of Port's P2: `slice/breach-effects` and `app/plane/src/in-text.ts`, about 75 lines of code and 75 of cases (estimated). `breach-effects/contract.ts` holds 38,534 of 100,000 bytes.
## The code in short
**app/plane/src/in-text.ts** (about 40 lines), beside `hasStated`; uses `textAt`, `hasWords`, `WAYS`, `mayWriteOtherwise` as they are:
```ts
export const namesReader = (text: TextKeeping): NamesReader =>
  (ctx, passage, names) => hasOneOf(textAt(text, ctx, [passage]), names);
export function hasOneOf(read: Read, names: readonly string[]): boolean | null {
  let isUntold = !read.isWhole || names.length === 0;
  for (const name of names) {
    const all = name.normalize("NFC").split(/[^\p{L}\p{M}\p{N}]+/u).filter((word) => word !== "");
    // "of", "the", "van" beside capitals tell nobody
    const words = all.filter((word) => !(/\p{Lu}/u.test(name) && /^\p{Ll}{1,3}$/u.test(word)));
    const tells = (word: string) => !/\p{N}/u.test(word) && (word.length > 3 || !LATIN.test(word));
    isUntold ||= !words.some(tells) || mayWriteOtherwise(read, name) || mayShorten(read, all, words);
    for (const word of words) {
      const has = WAYS.map((way) => hasWords({ ...read, pieces: read.pieces.map(way) }, way(word)));
      if (tells(word) && has.includes(true)) return true;
      isUntold ||= has.some((one) => one !== false);   // a short word or a number that stands there, or one within another
    }
  }
  return isUntold ? null : false;
}
```
`mayShorten` is true where the text has initials: a run of capitals, with dots and spaces between or without, that equals the first letters of `all` or of `words`; or a shortened word: shorter than a telling word, with its first letter and its letters in their order, which also ends in a dot, has an apostrophe, ends in the same letter, or is its first three letters or more.
**slice/breach-effects/src/undoing.ts** (about 30 lines). In `tellsOwn`, `isOf` gets a last condition, so that text is read only for a participant who passes all the others:
```ts
return fact?.passage.document === document && !lacksBoth(state, by.passage ?? fact.passage, fact.value, office);
function lacksBoth(state: State, cited: CitedPassage, on: DatedFact["value"], office: string): boolean {
  const { named, entities, organisations, whole } = state.given;
  if (named === undefined) return false;
  const alike = officesReadAlike(organisations, office as EntityId);
  const held = alike.map((one) => holderOf(organisations, whole(), one, on));
  const holders = held.flatMap((one) => (one.ok && one.value.holder !== null ? [one.value.holder] : []));
  const isKnown = holders.length > 0 && held.every((one) =>
    one.ok && (one.value.holder !== null || one.value.undetermined === "no_line_covers"));
  if (!isKnown) return false;                                   // who held it isn't known: counts as today
  const names = [...alike, ...holders].flatMap((id) => {
    const one = entityOf(entities, whole(), id);
    return one.ok ? [one.value.label, ...one.value.aliases] : [];
  });
  return named(whole(), cited, names) === false;
}
```
**app/plane/src/compose.ts**, in `startBreachEffects({…})`: `named: namesReader(text),` (`text` is made earlier). It is a field of the start and not a slot, since `State.during` makes a new `State` from `given` and would lose a slot.
## The contract's text (slice/breach-effects, about 1,000 bytes)
Before `BreachEffectsStart`:
```ts
/** Whether the words at a passage have one of some names: `true` by one word that tells whose a name is; `false` only where
 *  they were read whole, by no machine, and no word of any name stands there, shortened or in another script either; `null`
 *  where that can't be told. It answers at once. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type NamesReader = (ctx: CallContext, passage: CitedPassage, names: readonly string[]) => boolean | null;
```
In the start: `readonly named?: NamesReader;`. Added to its comment: "Without `named`, it can be told of no passage whether it names anybody."
In the rule on cures, after "its author, sender or signatory;": "an event tells it by no participant whose cited words were found to have no word of the office's names, nor of those of whoever held it on the paper's day, and where that can't be told it counts;". The codes don't change (`not_the_office`). `CitedPassage` is imported from `substrate/entities`.
## What was to be settled
| Question | Answer |
|---|---|
| Which words | `by.passage`, or the dated fact's own passage where that is `null`: `AttestedBy` says that it then states the happening |
| The office's names | Its label and standing aliases, and those of every office read as the same. An alias has no day, so each former name still held counts |
| The holder | Whoever held it on the day that the paper gives. None, two, or a line with no stated end: not known |
| An acting holder | As any holder, where the record has the line; where two lines overlap, not known |
| A member of a body | Doesn't arise: a determination judges an entity of kind `office` alone (`not_an_office`) |
| A title alone, "the Clerk" | Found: one word of "City Clerk" is enough |
| Another title for the office, "the Recorder" | Found to lack it, until a member adds that alias |
| Kept or worked out | Worked out at each read. s9p9w3 says so of whoever took part: "is asked each time the event's page is read, and isn't kept" |
| Recorded before this | Read in the same way, so nothing has to be filled in |
| Who can't see the paper | Nothing: `cureSeen` gives them no cure of a document that they don't see |
| Which reads | All that pass through `tellsOwn`: `linkCure`, `undoneNot`, `ownBy`, and so `cureStands`, `curesLinked`, `outcomeStands` |
| None, one, several participants | None: as today, no event tells it. Of several, one that isn't found lacking is enough |

**A word may be there and not be found:**

| How | Answer |
|---|---|
| A scan, hidden text, a page not read, a signature or letterhead as a picture that nobody read (`read` is `in_part`) | not known |
| A hyphen at a line's end, a word parted by a page's foot | found, or not known (`hasWords`) |
| "DPW", "J. R.", "Dept.", "Comm'r", "Supt" | not known |
| "Müller" as "Mueller" | found |
| Another script | not known |
| A name of short words alone ("Ann Lee"), or a number ("District 5") that stands there | not known by that word |

## Cases, walked by hand
**app/plane/test/names-in-text.test.ts** (new; no worker needed). `N = ["City Clerk", "Juana Ruiz"]`, `isWhole: true` but where said. Telling words: City, Clerk, Juana, Ruiz.

| Pieces | Steps | Value |
|---|---|---|
| "12 March 2026" | none of the four stands; no run of capitals; "March" begins as no word of N | `false` |
| "Signed, the Clerk, 12 March 2026" | "clerk" stands | `true` |
| "J. Ruiz" | "ruiz" stands | `true` |
| "Signed J. R., 12 March" | no word; "JR" is the initials of Juana Ruiz | `null` |
| "12 March 2026", `isWhole: false` | `hasWords` gives `null` | `null` |
| "the 12th of March", names `["Department of Works"]` | "of" is left out; the others are lacking; no shortened word | `false` |
| "Works Dept., 12 March", names `["Department of Parks"]` | "parks" lacking; "Dept." shortens "Department" | `null` |

**slice/breach-effects/test/workers/named-by-nothing.cases.ts** (new). The made-up reader goes by a table from the passage's text to an answer, so the case is about the joining and not the text. Base: `begun`, `judged(… "noncompliant")`, `canceled(w, { on: "2026-08-04", by: office })`, as in undoing.cases.ts. The writer adds a person and a `holds` line from 2026-01-01 to 2026-12-31.
1. Reader `false`, holder known: `linkCure` is refused `not_a_cure`, reason `not_the_office`.
2. Reader `true`, and then `null`: linked, and it stands.
3. Reader `false`, no `holds` line: linked, and it stands, since the holder isn't known.
4. Linked while the reader gives `true`, then `false`: the cure reads `not_the_office`; then `true` again: it stands.
Not checked: how `canceled` cites its day, which helper makes a `holds` line, and whether suites that start the whole plane link a cure by a passage of a day alone. The writer reads these before the first run. Package worlds without `named` read as before.
## Rulings, each with its tradeoff
1. **The answer is worked out in `slice/breach-effects` and not told by `substrate/time`.** *Tradeoff:* another package that wants it must ask in the same way; today none does.
2. **Only the words cited are judged, not the rest of the paper**, as on the event's page. *Tradeoff:* a true letter of the office cited by its date alone stops counting until a member cites its letterhead or signature for the participant. Cures that stand today can fall by this.
3. **Where the holder isn't known, it counts as today.** *Tradeoff:* this is the flaw's larger rest. For an office with no `holds` line that covers the day, a passage that gives only the date still makes the paper the office's. To close that too, the office's names alone would have to decide, and a letter signed only with its holder's name would then be told as not the office's. My recommendation is to keep it, since unknown never reads as lacking.
4. **One word is enough.** *Tradeoff:* "City of Oakland" counts for "City Clerk".
5. **The holder serves the comparison alone; no participant is made from it** (j67j3p). *Tradeoff:* none.
## For Port to settle or know
- **A hidden `holds` line.** The holder is read by `whole`, as all of `standsNot` is. If a paper that the caller can't see tells who held the office, `not_the_office` may hint at it. `isDateWithheld` (cures.ts:86) handles the same for days. I recommend comparing the answer by `whole` and by `ctx` there too, about 5 lines, and giving `linkCure` the same look.
- **Nobody is told at once** when a cure falls because a name, a holder or the text changed: `tellCures` runs only when something on the line moves. Every read is right meanwhile.
- **The event's page differs in one place.** `namedBy` of `ui/subjects` says "can't be told" where `by.passage` is `null`; this goes on to the dated fact's passage. It also knows no initials or shortened words, and so can say "not found" where this says "not known".
