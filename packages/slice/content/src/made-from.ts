// What whatever is made from a document, such as a picture or a copy, asks of content: where a place lies in it, and what
// is known of the material a case would carry.
import type { Extent } from "@civicsmith/found-passages";
import type { DocumentNotInUse, DocumentUnknown, NothingCaptured } from "@civicsmith/intake-capture";
import type { Id, JsonValue, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Contents, MaterialHeld, PlaceFinding, PlaceMalformed, PlaceOutside } from "../contract.ts";
import { accept } from "./outcome.ts";
import { ContentState } from "./state.ts";
import { documentInUse, placeOf } from "./typing.ts";
import { isObservationId, observedRow, Viewer } from "./viewer.ts";

// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export function placeInDocument(
  contents: Contents,
  ctx: CallContext,
  document: Id<string>,
  place: JsonValue,
): Outcome<
  { readonly capture: Sha256Hex; readonly place: Extent },
  DocumentUnknown | DocumentNotInUse | NothingCaptured | PlaceMalformed | PlaceOutside,
  PlaceFinding
> {
  const viewer = new Viewer(ContentState.of(contents), ctx);
  const opened = documentInUse(viewer, document);
  if (!opened.ok) return opened;
  const found = placeOf(viewer, document, place);
  return found.ok ? accept({ capture: opened.value.capture, place: found.value.place }) : found;
}

// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
export function materialHeld(contents: Contents, material: Id<string>): MaterialHeld | null {
  const state = ContentState.of(contents);
  if (isObservationId(material)) return observedRow(state, material) === null ? null : { is: "observation" };
  const { rows } = state.slots;
  return {
    is: rows?.holds(material) === true ? "register_file" : "document",
    useLimit: rows?.limitOn(material) ?? null,
  };
}
