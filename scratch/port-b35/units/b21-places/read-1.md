# Unit b21-places (n8qqnrppr step A): first reading of the code, at 00e9c4bb3. 31 December 2026
Nothing changed in the worktree, nothing run: every mend below is worked out by reading, not typed or compiled. **NOT SOUND as it stands: F1 and F2 weigh. With F1 to F4 typed in it is sound for `ref`.**
Free words no longer get into `ref` by any form I tried: the lists are closed, ASCII digits only, anchored, case held; spaces only as in the field; an envelope's `at` is read first by itself, and its part of the form is held to it. What is worked out is itself borne out, for all ten kinds. What still passes is numbers (F1), a cell that is none (F2) and a keeper that was missed (F3).

## F1. Numbers that stand in no field pass (WEIGHS). found/passages src/ref.ts
Told today: `tracked change ¶4155551234 run 5105550000`, `slide 4155551234 (notes)`, `slide N (comment M)`, `comment 4155551234 #5105550000`. It is untrue too: `tracked change ¶9` is kept for a change whose anchor is ¶4. The fields do say most of it: pptx gives `n` = M - 1 and `at` = the slide; docx's body gives `at` = the paragraph and run of its `¶N run M`.
Delete `TRACKED`, `SLIDE_NOTES`. Replace `COMMENT` and `SLIDE_COMMENT`:
```ts
/** A number that no field of the place holds, as a comment's own in a text or the slide that a comment's part hangs on:
 *  four digits at most, so that it is no telephone number. */
const FEW = String.raw`(?:0|[1-9]\d{0,3})`;
const COMMENT = new RegExp(`^comment ${FEW}$`);
/** A comment of a deck, by the slide it hangs on; the group is its own name. */
const SLIDE_COMMENT = new RegExp(`^slide ${FEW} \\((comment ${N})\\)$`);
```
`ofEnvelope`: take `n` too (`{ item, at, n }`), and in place of its last three lines (from `if (item === "tracked-change")`):
```ts
  if (item === "tracked-change") {
    if (at?.kind !== "doc-para") return false;
    const change = `tracked change ¶${at.para + 1}`;
    return ref === change || (at.run !== undefined && ref === `${change} run ${at.run + 1}`);
  }
  if (item === "speaker-note") return at?.kind === "slide-shape" && ref === `slide ${at.slide} (notes)`;
  if (item !== "comment") return false;
  return COMMENT.test(ref) || (at?.kind === "slide-shape" && ref === `slide ${at.slide} (comment ${n + 1})`);
```
`workedOut`, case `doc-part`, else `footnote 3` under another form becomes a needless "part":
```ts
      return ofElement(place.element, place) ? place.element : (cellIn(place) ?? "part");
```
Lost, to be said in pr.md: which paragraph of a note or header a tracked change stands in ("envelope: tracked change at ¶12" instead); the slide of a note or comment that hangs on several slides; a Word comment whose number is over 9,999.
Left, to be said in pr.md and on the notice: a number under 10,000 in those two forms; and any number that IS in a field but is held to no document: an element (`¶4155551234`), the page or paragraph of a flag (withholding asks no bounds) or of a source never captured. That is step B's.
**test/ref.test.ts changes with it:**
- the `NOTE` rows' worked form is the element itself: `footnote 3`; `footnote 3 (picture) #2, part 4`; `¶4 run 2`; `table 1 (description)`; `section 2 first header (drawn text)`; `slide 3 shape 2`; `slide 3, part 2`; `comment 4`. Their kept lists stay, with "part" added. `Fees!C4` stays "C4".
- `envelope("comment")`: kept `["comment 3"]` alone. New row: `[envelope("comment", { kind: "slide-shape", ref: OWN, slide: 3 }), "envelope: comment at slide 3", ["comment 3", "slide 3 (comment 1)"]]`.
- the tracked change at PARA: kept `["envelope: tracked-change at ¶4", "envelope: tracked change", "tracked change ¶4"]`. New row at `{ ...PARA, run: 1, ref: "¶4" }`: worked "envelope: tracked change at ¶4", kept `["tracked change ¶4", "tracked change ¶4 run 2"]`.
- `others`: `[NOTE, "footnote 4", "footnote 3"]`, `[{ ...NOTE, element: "comment 4" }, "slide 3 (comment 5)", "comment 4"]`; new: the same element with `"slide 4155551234 (comment 4)"` gives "comment 4"; `[envelope("comment"), "comment 4155551234", "envelope: comment"]`; `[envelope("tracked-change", { ...PARA, ref: "¶4" }), "tracked change ¶9", "envelope: tracked change at ¶4"]`; `[envelope("speaker-note", { kind: "slide-shape", ref: "slide 3", slide: 3 }), "slide 4 (notes)", "envelope: speaker note at slide 3"]`.

## F2. A name and a telephone number pass as a cell (WEIGHS). ref.ts `cellIn`
A cell is up to three letters in any case and seven digits. So the element `x!Bob5551234` is told as `Bob5551234`, both kept and worked out, though no element is ever held to a document. Import `cellAt` in place of `isCell` from ./a1.ts, and:
```ts
  const cell = element.slice(element.lastIndexOf("!") + 1).trim();
  const at = element.includes("!") ? cellAt(cell) : null;
  // The largest sheet there is ends at XFD1048576: past it, it is no cell.
  return at !== null && at.row <= 1_048_576 && at.col <= 16_384 ? cell : null;
```
Case: add `assert.equal(refOf({ ...NOTE, element: "Jane!Bob5551234" }, "Bob5551234"), "part");`. Left: `Elm12`. The same text as `cell` of a sheet-cell in a source never captured passes also (step B).

## F3. A keeper both papers missed: the redaction itself (medium). intake/withholding src/redacting.ts
`redactRun` keeps `args.removals` as sent (`INSERT INTO ${REDACTION}`), and `redactionsOf` tells them to all who see the document (`redactionSeen`). The redactor reads the place but its reading isn't what is kept, and of a copy `by_member` it is never asked: any JSON is kept as an extent. Members only, by a request made by hand; `reason` is held to `WORDS_MAX` and cut for an address, this isn't. pr.md tells of flags alone.
**And a regression beside it:** candidates are ended as "taken" by comparing the whole JSON (`placeOf`). A flag is now kept as read, a copy's removal as sent. Where the reading's name is one of the lost ones (`word/header1.xml` is now "part", `Fees!C4` "C4"), a member who covers that very place from the page leaves the flag open, though it was taken. Also, a machine can bring a passed-over place up again under another borne-out spelling ("p. 3").
Mend, replacing `placeOf` and `flagsRead` (add `canonicalExtent, type Extent` to the import):
```ts
/** A place as it is compared with another: a passage by its canonical form, whatever name it is told by. */
const placeOf = ({ place }: C.Removal): string =>
  canonicalJson(
    (place.at === "extent"
      ? { ...place, extent: canonicalExtent(place.extent as unknown as Extent) }
      : place) as unknown as JsonValue,
  );
/** A removal, a passage at its place as `found/passages` reads it; `null` where that is no place. (the old comment's reason, and ca9j12) */
const removalRead = (one: C.Removal): C.Removal | null => {
  const { place } = one;
  if (place.at !== "extent") return one;
  const at = readExtent(place.extent);
  return at.ok ? { ...one, place: { ...place, extent: at.extent as unknown as JsonValue } } : null;
};
export function flagsRead(sent: readonly C.Removal[]): readonly C.Removal[] | null {
  const read = sent.flatMap((one) => removalRead(one) ?? []);
  return read.length === sent.length ? read : null;
}
```
`redactRun(state, ctx, sent: Redacting)`, first lines:
```ts
  // Of a copy made here the redactor refuses what is no place; of one that a member brings nobody else would.
  const read = flagsRead(sent.removals);
  if (sent.copy.made === "by_member" && read === null) return refuse("arguments_malformed");
  const args = { ...sent, removals: sent.removals.map((one) => removalRead(one) ?? one) };
  if (!fits(args.removals)) return refuse("arguments_malformed");
```
`arguments_malformed` is in the op's codes already. The old cases with `{}` (cutting:101) and `{ part: "whole" }` (confiding:397) are both made "here", so they stand. Contract, `redactDocument`: "An `extent` of a removal is held as `readExtent` of `found/passages` reads it; of a copy that the member brings, one that it can't read is refused." Owed page: a line for `redactDocument` -> none. Case, in places.test.ts or one small world file: a copy `by_member` with an invented `ref` doesn't hold it, and it ends a flag of that place told by another name.

## F4. Pages take `ref` for a place's identity, and lost names now collide (light to medium)
pr.md and paper-read ("the four equalities hold") are untrue for lost names: two Word headers are both "part", the notes of two sheets both "C4".
- ui/subjects src/standard.ts:475 `isSamePlace`: a second passage in another header is taken for the first and named once, so its words fall away.
- ui/subjects src/parts.ts:598 `placed`: "couldn't be checked" is put on the wrong passage. parts.ts:630 and ui/matter src/things.ts:491 `isWhole`: the unit says `word/header1.xml`, the citation "part", so "the words begin so" is said of a whole passage.
- Only as keys: ui/subjects due-limits.ts:430, ui/find find-browse.ts:303 (keys could be alike before too: every shape of a slide is `slide 2`). Leave.
Mend: in ui/subjects/src/parts.ts, used at the first three, and the same expression in ui/matter:
```ts
type PlaceNamed = { readonly kind: string; readonly ref: string; readonly part?: unknown; readonly element?: unknown };
/** Whether two places are one. A part outside the body is known by its element: several are told by one name. */
export const isOnePlace = (one: PlaceNamed, other: PlaceNamed): boolean =>
  one.kind === other.kind &&
  (one.kind === "doc-part" ? one.part === other.part && one.element === other.element : one.ref === other.ref);
```
Types not compiled. It adds the suites of ui/subjects and ui/matter to "To run". If that cost isn't wanted now, raise it as a flaw on ui/subjects and correct pr.md; it doesn't put words anywhere.

## The questions asked
1. **Agenda link's item number: no page loses anything.** ui/document (`connectionRow`) shows a membership's other end, grade, kind and basis, never the place it cites; nothing else reads it. It is lost from the answers of `asserted` and the like alone (the assistant, a caller). Of an agenda whose items are paragraphs the place is still the item's own line; of a PDF only the link's rectangle is left. No own field now: `Connection`'s contract (ties, before the type) says that a membership's place "is no words of a text", told also to callers from whom a kept text is withheld; the number was such words, so taking it out makes the contract true. Should a page ever show it: an optional `itemKey: string | null` on `FileMembership` and `Connection`, held to the kept-text rule, as its own unit. Small: the comment on `basisOf` begins "The place that says of which item a file is"; for a page it no longer does. Put "The place that a file is an item's by:".
2. **Old rows by whole JSON: right to leave**, as nothing is installed. What a member would meet with such rows: ties: the same passage placed twice in a theme, and an old one that can't be withdrawn by the place told (it is read anew, and not found); entities: the reference twice, an old one can't be disputed or marked stale; time: the dated fact twice, the old one never freed of its stale mark. No words told, nothing lost. pr.md ruling 7 should add that rows with a reader's lost name (`word/header1.xml`) are so as well, not odd ones alone.
3. **Interpretation: right.** Both sides are read before `standsBehind`: `sent` at the head of `acceptRun`, the content in `contentTaken`, `as_proposed` too. The form is judged before `placesRead` maps, so nothing throws. substrate/analysis and its proposals are untouched; no type in a contract changed; `isAsked`, `isWordsMoved` and the marks go by the canonical form.
4. **Hidden field's name: a real flaw, raised: `nnyvf4vgz`** (flaw, intake/withholding `flagForRedaction`; text in notice-metadata.md). Any text up to 500,000 bytes, from an AI too, told to all who see the document; and `forgetFlagWords` leaves it.
5. **Other keepers:** F3; and `slice/case-evidence` `checkRun` (src/look.ts), which keeps the places marked in a case's document as sent (`marked`, `covers`) and tells their `ref` on the case's page: a member's hand-made request alone, no AI. It is Port #40's package, so raised and not mended: `nq8hwq8z2` (text in notice-marked.md). Name it in pr.md. Followed and sound: plans and action-dates' own acts (through `judgeClockBasis`'s answer, an edited option too), time and ties proposals (`passage()`), register-imports (its proposals hold no place), watches (the reading's own), renditions' covers (compared by `canonicalExtent`; it keeps none of its own), contradiction-acts (through content), acquisition (keeps the reading's picture, not the asked one). slice/looks and steps: `nvm8dm6fc`, known.

## pr.md to correct
Names lost: add a deck's slide without a number, and F1's. "What changed": the copy itself (F3). The pages that compare (F4). Ruling 7 as above.
## To run, beside left.md's list
Nothing else for F1 to F3; ui/subjects and ui/matter for F4.
