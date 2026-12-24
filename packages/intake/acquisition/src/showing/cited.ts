// What a citation is judged by, the text of a passage, and whether a document's text holds a value.
import { citedAs, type Extent } from "@civicsmith/found-passages";
import { arrivalsOf } from "@civicsmith/intake-capture";
import type { CallContext } from "@civicsmith/kernel-ops";
import type * as C from "../../contract.ts";
import { coverageAt } from "../coverage.ts";
import { chainOf, documentRow } from "../documents.ts";
import { roomOf } from "../pages.ts";
import { pictureAt, picturesRead } from "../pictures.ts";
import { capAt, factsHeld, type Piece, placeIn, textAt, WHOLE, wordsStand } from "../places.ts";
import { firstEnded, type HeldText, textHeld, textInUse } from "../standing.ts";
import { State } from "../state.ts";
import { accept, bytesIn, refuse } from "../values.ts";

export const citedFacts: typeof C.citedFacts = (acquiring, document) => {
  const state = State.of(acquiring);
  const held = textHeld(state, document);
  if (!held.ok) return refuse(isUncaptured(state, document) ? "nothing_captured" : held.code);
  if (!firstEnded(state, document)) return refuse("reading_under_way");
  const { row, reading } = held.value;
  return accept({
    capture: row.capture,
    reading,
    facts: factsHeld(state, held.value),
    chain: chainOf(state, document, reading),
    pictures: picturesRead(state, held.value).flatMap(({ place, words }) =>
      words === null ? [] : [{ place, chain: words.chain }],
    ),
  });
};
/** Whether a document is a source that was cited and never captured, where there is no call to ask it for. */
function isUncaptured(state: State, document: Parameters<typeof C.citedFacts>[1]): boolean {
  if (documentRow(state, document) !== null) return false;
  const arrivals = arrivalsOf(state.given.capturing, document);
  return arrivals.length > 0 && arrivals.every(({ came }) => came === "cited");
}

/** The text a passage is read from, and its place; or why none is given. */
function passageIn(state: State, ctx: CallContext, document: string, given: Extent) {
  const text = textInUse(state, ctx, document);
  if (!text.ok) return text;
  const held: HeldText = text.value;
  const place = placeIn(state, held, given);
  if (!place.ok) {
    if (place.code === "place_malformed") throw new TypeError("acquisition: a passage's place is no extent");
    return refuse("place_outside", { bounds: place.bounds });
  }
  // An item of the envelope is the file's bytes too: what it says is told by `besideText`, as no unit.
  return citedAs(place.value) === "text" ? accept({ held, place: place.value }) : refuse("place_not_text");
}
const partOf = ({ unit, place, text }: Piece): C.PassageText["parts"][number] => ({
  kind: unit.kind,
  says: unit.says,
  place,
  text,
  machineRead: unit.machineRead,
});

export const passageText: typeof C.passageText = (acquiring, ctx, document, given) => {
  const state = State.of(acquiring);
  const passage = passageIn(state, ctx, document, given);
  if (!passage.ok) return passage;
  const { held, place } = passage.value;
  if (place.kind === "image" && !pictureAt(state, held, place)?.words) return refuse("place_not_text");
  const room = roomOf(ctx);
  const parts: C.PassageText["parts"][number][] = [];
  let characters = 0;
  let bytes = 0;
  const isOver = () => characters > (room.characters ?? characters) || bytes > (room.bytes ?? bytes);
  for (const piece of textAt(state, held, place)) {
    for (const _ of piece.text) characters += 1;
    bytes += bytesIn(piece.text);
    // Past what one answer carries the passage is only counted, and none of it is kept.
    if (isOver()) parts.length = 0;
    else parts.push(partOf(piece));
  }
  if (isOver()) return refuse("passage_over", { characters });
  return accept({
    reading: held.reading,
    parts,
    read: coverageAt(state, held, place).read,
    cap: capAt(state, held, place),
    machineRead: parts.some(({ machineRead }) => machineRead),
  });
};

export const passageParts: typeof C.passageParts = (acquiring, ctx, document, given) => {
  const state = State.of(acquiring);
  const passage = passageIn(state, ctx, document, given);
  if (!passage.ok) return passage;
  const { held, place } = passage.value;
  return accept({
    read: coverageAt(state, held, place).read,
    *[Symbol.iterator]() {
      for (const piece of textAt(state, held, place)) yield { ...partOf(piece), hidden: piece.unit.hidden };
    },
  });
};

/** `false` is said only of a text read to its end with none of it missing. */
export const textReader: typeof C.textReader = (acquiring) => async (ctx, document, value) => {
  const state = State.of(acquiring);
  const held = textInUse(state, ctx, document);
  if (!held.ok || !/[^\s\p{Cc}\p{Cf}]/u.test(value)) return null;
  if (wordsStand(state, held.value, WHOLE, value, true) !== null) return true;
  return coverageAt(state, held.value, WHOLE).read === "whole" ? false : null;
};
