// The ids this package gives, and the type of bundle a captured document is held as.
import { declareIdKind, type IdKind, parseId, parseObjectTypeName } from "@civicsmith/kernel-grammar";
import { declareBundleType } from "@civicsmith/kernel-record";
import type * as C from "../contract.ts";
import { must } from "./values.ts";

// canon:y3v11t — A canonical id is assigned at creation and never changes
// canon:dcw5xt — An id carries no count and is never issued again
export const INFORMATION_ID: IdKind<"INFO"> = must(
  declareIdKind("INFO", "opaque", "sequential", false, true),
  "the id kind of an information document",
);
// canon:dcw5xt — An id carries no count and is never issued again
export const CAPTURE_REQUEST_ID: IdKind<"CREQ"> = must(
  declareIdKind("CREQ", "opaque", null, false),
  "the id kind of a capture request",
);

// canon:y3v11t — A canonical id is assigned at creation and never changes
// canon:dcw5xt — An id carries no count and is never issued again
export const ARRIVAL_ID: IdKind<"ARRV"> = must(
  declareIdKind("ARRV", "opaque", null, false),
  "the id kind of an arrival",
);

const states = ["collected", "verified", "retired"] as const satisfies readonly C.InformationState[];
const type = must(
  declareBundleType(must(parseObjectTypeName("information"), "the type's name"), INFORMATION_ID, [
    {
      // A schema once merged is never changed: another shape is another version.
      version: 1,
      headings: [],
      machine: {
        states,
        legacyStates: [],
        // One way, and each move a member's own act: no machine releases a document or retires one.
        transitions: [
          { from: "collected", to: "verified", binds: true },
          { from: "verified", to: "retired", binds: true },
        ],
        retired: ["retired"],
        lowest: "collected",
      },
    },
  ]),
  "the type of an information document",
);
// canon:91feyk — Capture
// canon:d44hbf — An information item's states
export const INFORMATION = type as typeof type & { readonly kind: IdKind<"INFO"> };

/** A value from outside as a document's id, or `null`. It says nothing of whether the document is held. */
export function documentId(value: unknown): C.InformationId | null {
  const id = parseId(INFORMATION_ID, value);
  return id.ok ? id.value : null;
}
/** A value from outside as an arrival's id, or `null`. */
export function arrivalId(value: unknown): C.ArrivalId | null {
  const id = parseId(ARRIVAL_ID, value);
  return id.ok ? id.value : null;
}
/** A value from outside as a capture request's id, or `null`. */
export function requestId(value: unknown): C.CaptureRequestId | null {
  const id = parseId(CAPTURE_REQUEST_ID, value);
  return id.ok ? id.value : null;
}
