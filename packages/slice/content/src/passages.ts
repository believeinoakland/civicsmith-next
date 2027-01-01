// What content answers the packages below it: whether a passage lies in its document, for the record; and whether a
// document is a member's own account, for the package that keeps commitments.
import { checkExtentBounds, type Extent, type ExtentBounds } from "@civicsmith/found-passages";
import { nameOutside } from "@civicsmith/intake-text";
import type { Id } from "@civicsmith/kernel-grammar";
import type { NotCitable, PassageReader } from "@civicsmith/kernel-passages";
import { receiptsOf } from "@civicsmith/kernel-provenance";
import type { TextOriginCheck } from "@civicsmith/substrate-policies";
import type { Contents } from "../contract.ts";
import { wordsKept } from "./content.ts";
import { accountFacts, NO_FACTS } from "./places.ts";
import { ContentState } from "./state.ts";
import { currentOf, isDocumentId, isObservationId, observedRow, Viewer } from "./viewer.ts";

const notCitable = (why: NotCitable["why"]): NotCitable => ({ citable: false, why });

// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
export function placeBounds(contents: Contents, document: Id<string>, extent: Extent): ExtentBounds | null {
  const state = ContentState.of(contents);
  if (isObservationId(document)) {
    const row = observedRow(state, document);
    if (row === null || row.withdrawn_at !== null) return null;
    return checkExtentBounds(extent, accountFacts(wordsKept(state, document, String(row.address))));
  }
  if (!isDocumentId(document)) return null;
  const current = currentOf(state, document);
  if (!current.ok) return null;
  const bounds = checkExtentBounds(extent, current.value.facts);
  return (bounds.ok ? nameOutside(state.given.text, document, extent) : null) ?? bounds;
}

// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
export function passageReader(contents: Contents): PassageReader {
  const state = ContentState.of(contents);
  return (passage, version) => {
    const extent = passage.extent as unknown as Extent;
    const { bundle } = version;
    const bounds = placeBounds(contents, bundle, extent);
    if (bounds !== null) return bounds;
    // canon:zqz560 — A member's firsthand observation is evidence, graded as testimony at D
    if (isObservationId(bundle) && observedRow(state, bundle) !== null) return notCitable("observation_withdrawn");
    // A source cited and never captured has no reading to wait for, and is cited whole.
    if (!isDocumentId(bundle) || version.capture === null) return checkExtentBounds(extent, NO_FACTS);
    return notCitable("not_citable_yet");
  };
}

// canon:a78c7q — A commitment whose only text is a member's own account of what they heard is refused
// canon:qt2g4j — A recording of an event is primary evidence, and notes are a witness account
export function memberAccounts(contents: Contents): TextOriginCheck {
  const state = ContentState.of(contents);
  return (ctx, document) => {
    const holder = new Viewer(state, ctx).holder(document);
    if (holder === null) return null;
    if (holder.is === "observation") return "member_account";
    return holder.capture !== null && isWitnessAccount(state, ctx, document, holder.capture) ? "member_account" : null;
  };
}

/** Whether every receipt of a document that the call may see says it is a member's notes of an event. */
function isWitnessAccount(
  state: ContentState,
  ctx: Parameters<TextOriginCheck>[0],
  document: Id<string>,
  capture: Parameters<typeof receiptsOf>[2],
): boolean {
  const receipts = receiptsOf(state.given.provenance, ctx, capture).filter((one) => one.document === document);
  return receipts.length > 0 && receipts.every(({ evidence }) => evidence === "witness_account");
}
