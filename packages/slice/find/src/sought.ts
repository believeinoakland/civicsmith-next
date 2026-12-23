// What `slice/content` is asked for by the parts of `content:`.
import type { ExtentKind } from "@civicsmith/found-passages";
import type { ContentShown, ContentSought } from "@civicsmith/slice-content";
import type { FieldAsked } from "./plan.ts";

const ANY: ContentSought = {
  place: null,
  stale: null,
  madeBy: null,
  cap: null,
  how: null,
  cited: null,
  document: null,
  words: null,
};

/** One part as `contentWhere` takes it. */
function one({ on }: FieldAsked): Partial<ContentSought> {
  if (on === null || on.is !== "=") return {};
  const value = String(on.value);
  switch (on.field) {
    case "place":
      return { place: value as ExtentKind };
    case "stale":
      return { stale: value === "yes" };
    case "made_by":
      return { madeBy: value as ContentSought["madeBy"] };
    case "cap":
      return { cap: { is: value as "A" } };
    case "cap_under":
      return { cap: { below: value as "A" } };
    case "how":
      return { how: value as ContentSought["how"] };
    case "cited":
      return { cited: value === "yes" };
    default:
      return {};
  }
}

// canon:w5j55g — Search at content grain
export const soughtOf = (parts: readonly FieldAsked[]): ContentSought =>
  parts.reduce((sought, part) => ({ ...sought, ...one(part) }), ANY);

const LETTERS = ["A", "B", "C"];

/** Whether a piece meets a part by what it shows: two parts may ask the same of it, of which `contentWhere` is given
 *  the last. */
export function pieceMeets(piece: ContentShown, { on }: FieldAsked): boolean {
  if (on === null || on.is !== "=") return true;
  const { cap } = piece.standing;
  switch (on.field) {
    case "place":
      return piece.place.kind === on.value;
    case "stale":
      return piece.stale === (on.value === "yes");
    case "made_by":
      return piece.madeBy === on.value;
    case "cap":
      return (cap.cap === "letter" ? cap.letter : cap.cap) === on.value;
    case "cap_under":
      return cap.cap === "letter" && LETTERS.indexOf(cap.letter) > LETTERS.indexOf(String(on.value));
    case "how":
      return piece.how === on.value;
    default:
      return true;
  }
}
