// What each handle offers the packages above: every item is read from the state behind it, and one that writes joins the
// caller's transaction.
import type * as C from "../contract.ts";
import { editionOf, isGone } from "./editions.ts";
import { putMarked, readHeld } from "./files.ts";
import { casesRead, editionRead, findingsRead, gapsRead, inHand, pageOf, wantedBy, wantedOf } from "./hand.ts";
import { addFiles, keepNew, placed } from "./keeping.ts";
import { keepMarks, letGo } from "./marks.ts";
import { accept, refuse } from "./outcome.ts";
import { readingOf, writingOf } from "./state.ts";

export const casesInHand: typeof C.casesInHand = (held, of) => casesRead(readingOf(held), of);
export const editionInHand: typeof C.editionInHand = (held, of) => editionRead(readingOf(held), of);
export const findingsInHand: typeof C.findingsInHand = (held, edition) => findingsRead(readingOf(held), edition);
export const gapsInHand: typeof C.gapsInHand = (held, edition, finding) => gapsRead(readingOf(held), edition, finding);
export const editionPage: typeof C.editionPage = (held, edition) => pageOf(readingOf(held), edition);

export const putCaseFile: typeof C.putCaseFile = (writing, act, sha256, bytes, resuming) =>
  putMarked(writingOf(writing), act, sha256, bytes, resuming);
export const keepCaseFiles: typeof C.keepCaseFiles = (writing, tx, act, files) => {
  const state = writingOf(writing);
  return keepMarks(state, state.joined(tx), act, files);
};
export const letGoCaseFiles: typeof C.letGoCaseFiles = (writing, tx, act, digests) => {
  const state = writingOf(writing);
  letGo(state, state.joined(tx), act, digests);
};
export const readCaseFile: typeof C.readCaseFile = (writing, sha256, offset, length) =>
  readHeld(writingOf(writing), sha256, offset, length);

export const placeOfEdition: typeof C.placeOfEdition = (held, coming, into, again) => {
  const state = readingOf(held);
  const place = placed(state, coming, into, again);
  if (!place.ok) return place;
  return accept(place.value.place === "held" ? inHand(state, place.value.edition) : null);
};
export const wantedFiles: typeof C.wantedFiles = (held, of) =>
  typeof of === "string" ? wantedOf(readingOf(held), of) : wantedBy(readingOf(held), of);
export const keepEdition: typeof C.keepEdition = (writing, tx, ctx, edition) => {
  const state = writingOf(writing);
  return keepNew(state, state.joined(tx), ctx, edition);
};
export const addToEdition: typeof C.addToEdition = (writing, tx, added) => {
  const state = writingOf(writing);
  const edition = editionOf(state, added.edition);
  if (edition !== null) return accept(addFiles(state, state.joined(tx), edition, added));
  if (isGone(state, added.edition)) return refuse("edition_expunged");
  throw new TypeError("import-keeping: files for an edition that was never held");
};
