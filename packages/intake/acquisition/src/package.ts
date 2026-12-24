// The package's name, what its writes are attributed to, and the kinds of id it mints. Apart from `declare.ts`, so that
// the tables, the state and the ops can name them without a cycle.
import { declareIdKind, type IdKind } from "@civicsmith/kernel-grammar";
import { type Actor, type PackageName, parseActor, parsePackageName } from "@civicsmith/kernel-store";
import { must } from "./values.ts";

export const packageNamed = (words: string): PackageName => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = packageNamed("intake-acquisition");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;
/** Who a write is attributed to that no member's own act makes. */
export const ITSELF: Actor = must(parseActor("acquisition"), "the package's own name as an actor");

/** Opaque, both: an id tells nothing, not even how many there are. */
export const PART_ASK_ID: IdKind<"PART"> = must(declareIdKind("PART", "opaque", null, false), "the id of a part asked");
export const CALIBRATION_ID: IdKind<"CAL"> = must(declareIdKind("CAL", "opaque", null, false), "a calibration's id");
