// Every read of what the record holds of a document, for a call and, with no sight, for the packages that index them.
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import type { Run, Standing, State } from "./state.ts";
import type { DocRow } from "./tables.ts";
import { notWritten } from "./unwritten.ts";

export const heldDocumentRun: Run<typeof C.heldDocument> = () => notWritten("heldDocumentRun");
export const heldDocumentStanding: Standing<typeof C.heldDocument> = () => notWritten("heldDocumentStanding");
export const heldAtRun: Run<typeof C.heldAt> = () => notWritten("heldAtRun");
export const observationsOfRun: Run<typeof C.observationsOf> = () => notWritten("observationsOfRun");
export const observationsOfStanding: Standing<typeof C.observationsOf> = () => notWritten("observationsOfStanding");
export const heldCapturesRun: Run<typeof C.heldCaptures> = () => notWritten("heldCapturesRun");

export const heldDocuments: typeof C.heldDocuments = () => notWritten("heldDocuments");
export const documentFacts: typeof C.documentFacts = () => notWritten("documentFacts");
export const documentsAt: typeof C.documentsAt = () => notWritten("documentsAt");
export const factsChanged: typeof C.factsChanged = () => notWritten("factsChanged");
export const stillWaiting: typeof C.stillWaiting = () => notWritten("stillWaiting");
export const broughtByMember: typeof C.broughtByMember = () => notWritten("broughtByMember");
export const newerDocuments: typeof C.newerDocuments = () => () => notWritten("newerDocuments");
export const transportOf: typeof C.transportOf = () => notWritten("transportOf");
export const arrivalsOf: typeof C.arrivalsOf = () => notWritten("arrivalsOf");

/** A document the call sees, as `heldDocument` answers it, from its row. */
export const heldFrom = (_state: State, _ctx: CallContext, _row: DocRow): C.HeldDocument => notWritten("heldFrom");
/** The state of a held document, with no sight applied; `null` for one that is not held. */
export const stateOf = (_state: State, _document: C.InformationId): C.InformationState | null => notWritten("stateOf");
/** Every document that holds these bytes, and as what: its own capture, a file inside it, or a part of its page. No
 *  sight is applied. */
export const holdersOfBytes = (
  _state: State,
  _digest: Sha256Hex,
): readonly { readonly document: C.InformationId; readonly as: "capture" | "entry" | "part" }[] =>
  notWritten("holdersOfBytes");
