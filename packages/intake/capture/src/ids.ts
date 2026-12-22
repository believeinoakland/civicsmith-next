// The kinds of id capture mints, and the type of bundle a document is held as.
import { declareIdKind, type IdKind, parseObjectTypeName } from "@civicsmith/kernel-grammar";
import { type BundleType, declareBundleType } from "@civicsmith/kernel-record";
import type * as C from "../contract.ts";
import { must } from "./outcome.ts";

// canon:dcw5xt — An id carries no count and is never issued again
// canon:y3v11t — A canonical id is assigned at creation and never changes
export const INFORMATION_ID: IdKind<"INFO"> = must(
  declareIdKind("INFO", "opaque", "sequential", false, true),
  "the kind of a document's id",
);

// canon:dcw5xt — An id carries no count and is never issued again
export const CAPTURE_REQUEST_ID: IdKind<"CREQ"> = must(
  declareIdKind("CREQ", "opaque", null, false),
  "the kind of a request's id",
);

const TYPE = must(parseObjectTypeName("information"), "the type of a document");

// canon:d44hbf — An information item's states
// canon:p8n46s — Verifying a captured item is a named member's act
export const INFORMATION: BundleType & typeof C.INFORMATION = must(
  declareBundleType(TYPE, INFORMATION_ID, [
    {
      version: 1,
      headings: [],
      machine: {
        states: ["collected", "verified", "retired"],
        legacyStates: [],
        transitions: [
          { from: "collected", to: "verified", binds: true },
          { from: "verified", to: "retired", binds: true },
        ],
        retired: ["retired"],
        lowest: "collected",
      },
    },
  ]),
  "the type of a document",
) as BundleType & typeof C.INFORMATION;
