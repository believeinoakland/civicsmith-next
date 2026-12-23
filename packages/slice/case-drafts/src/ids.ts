// The kinds of id this package mints.
import { declareIdKind, type IdKind } from "@civicsmith/kernel-grammar";
import { must } from "./outcome.ts";

// canon:dcw5xt — An id carries no count and is never issued again
export const CASE_DRAFT_ID: IdKind<"DRAFT"> = must(
  declareIdKind("DRAFT", "opaque", null, false),
  "the kind of a draft's id",
);
// canon:dcw5xt — An id carries no count and is never issued again
export const GRANT_ID: IdKind<"RVG"> = must(declareIdKind("RVG", "opaque", null, false), "the kind of a grant's id");
