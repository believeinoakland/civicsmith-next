// Which places in public carry a file, as the package that removes documents names them, of what the package that keeps
// the published files says.
import type { PublishedPlace } from "@civicsmith/intake-withholding";
import type { FilePlace } from "@civicsmith/slice-publication";

/** The place a published file stands at, or none: neither an edition's archive, whose documents are each told of by
 *  themselves, nor an entry's own text, nor where only the fingerprint stands or what carried it was deleted. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export function placeNamed(place: FilePlace): readonly PublishedPlace[] {
  if ("deletedBy" in place) return [];
  if ("docket" in place)
    return place.as === "captured_copy" ? [{ case: place.docket.case, entry: place.docket.entry }] : [];
  return "path" in place ? [{ case: place.at.case, edition: place.at.edition, path: place.path }] : [];
}
