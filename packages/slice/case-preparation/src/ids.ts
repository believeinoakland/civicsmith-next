// The kinds of id this package mints.
import { declareIdKind, type IdKind } from "@civicsmith/kernel-grammar";
import { must } from "./outcome.ts";

// canon:dcw5xt — An id carries no count and is never issued again
export const PREPARATION_ID: IdKind<"PREP"> = must(
  declareIdKind("PREP", "opaque", null, false),
  "the kind of a prepared case's id",
);
