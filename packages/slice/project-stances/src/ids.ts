// The package's name and its id kinds.
import { declareIdKind, type IdKind } from "@civicsmith/kernel-grammar";
import { parsePackageName } from "@civicsmith/kernel-store";
import { must } from "./values.ts";

export const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("slice-project-stances");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

export const PROJECT_BAR_ID: IdKind<"PBAR"> = must(declareIdKind("PBAR", "opaque", null, false), "the bar's id kind");
export const STANCE_ID: IdKind<"STANCE"> = must(declareIdKind("STANCE", "opaque", null, false), "a stance's id kind");
