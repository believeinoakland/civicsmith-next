// What `slice/content` is asked for by the parts of `content:`, and how a piece it gives stands to them.
import type { ExtentKind } from "@civicsmith/found-passages";
import type { Stands } from "@civicsmith/found-query";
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

const LETTERS = ["A", "B", "C"];

/** One part as `contentWhere` takes it. A letter is not asked of it: it would leave out the pieces whose cap is
 *  undetermined, which are given marked. */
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
      return LETTERS.includes(value) ? {} : { cap: { is: value as "undetermined" } };
    case "how":
      return { how: value as ContentSought["how"] };
    case "cited":
      return { cited: value === "yes" };
    default:
      return {};
  }
}

/** What is asked for by all of several parts; `null` where no piece can meet them, as two that contradict each
 *  other. */
// canon:w5j55g — Search at content grain
// canon:pbn3q9 — A bare string of several words means all of them
export function soughtOf(parts: readonly FieldAsked[]): ContentSought | null {
  const sought = { ...ANY };
  for (const part of parts)
    for (const [name, value] of Object.entries(one(part))) {
      const held = Reflect.get(sought, name) as unknown;
      if (held !== null && JSON.stringify(held) !== JSON.stringify(value)) return null;
      Reflect.set(sought, name, value);
    }
  return sought;
}

/** How a piece `contentWhere` gave stands to a part by what it shows. What it does not show, whether anything cites it,
 *  it was asked for. */
function pieceStands(piece: ContentShown, { on }: FieldAsked): Stands {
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
      if (cap.cap === "undetermined" && on.value !== "undetermined")
        return on.value === "does_not_apply" ? false : cap.cap;
      return (cap.cap === "letter" ? cap.letter : cap.cap) === on.value;
    case "cap_under":
      if (cap.cap === "undetermined") return cap.cap;
      return cap.cap === "letter" && LETTERS.indexOf(cap.letter) > LETTERS.indexOf(String(on.value));
    case "how":
      return piece.how === on.value;
    default:
      return true;
  }
}

/** What of several parts is undetermined of a piece, by their names; `false` where it fails one. */
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
export function pieceVerdict(piece: ContentShown, parts: readonly FieldAsked[]): readonly string[] | false {
  const names: string[] = [];
  for (const part of parts) {
    const stands = pieceStands(piece, part);
    if (stands === false) return false;
    if (stands === "undetermined") names.push(part.name);
  }
  return names;
}
