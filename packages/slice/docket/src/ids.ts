import { declareIdKind, type IdKind } from "@civicsmith/kernel-grammar";
import { must } from "./values.ts";

export const FILING_ID: IdKind<"DFIL"> = must(declareIdKind("DFIL", "opaque", null, false), "the id kind of a filing");
