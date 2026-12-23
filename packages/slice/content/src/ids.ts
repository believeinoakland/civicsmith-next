// The one kind of id content mints, and the type of the bundles it names.
import {
  declareIdKind,
  type Heading,
  type IdKind,
  type ObjectTypeName,
  parseObjectTypeName,
} from "@civicsmith/kernel-grammar";
import { type BundleType, declareBundleType } from "@civicsmith/kernel-record";
import { must } from "./outcome.ts";

// canon:dcw5xt — An id carries no count and is never issued again
export const OBSERVATION_ID: IdKind<"OBS"> = must(
  declareIdKind("OBS", "opaque", null, false),
  "the id kind of an observation",
);

export const OBSERVATION_TYPE: ObjectTypeName = must(parseObjectTypeName("observation"), "an observation's type");

/** An observation has one state: that its author took it back is kept beside it, since what is cited is never
 *  retired. */
// canon:zqz560 — A member's firsthand observation is evidence, graded as testimony at D
// canon:1zq178 — A retired object is not citable by any path
export const OBSERVATION: BundleType = must(
  declareBundleType(OBSERVATION_TYPE, OBSERVATION_ID, [
    {
      version: 1,
      headings: [] as readonly Heading[],
      machine: { states: ["recorded"], legacyStates: [], transitions: [], retired: [], lowest: "recorded" },
    },
  ]),
  "an observation's bundle type",
);
