import { declareIdKind, type IdKind } from "@civicsmith/kernel-grammar";
import { must } from "./values.ts";

export const PLACING_ID: IdKind<"DPLC"> = must(
  declareIdKind("DPLC", "opaque", null, false),
  "the id kind of a placing",
);
