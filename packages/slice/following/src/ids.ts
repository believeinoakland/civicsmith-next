// What is followed here: the two kinds of its ids, and the type of bundle a follow is held as.
import {
  declareIdKind,
  type Heading,
  type IdKind,
  parseHeading,
  parseId,
  parseObjectTypeName,
} from "@civicsmith/kernel-grammar";
import { type BundleType, declareBundleType } from "@civicsmith/kernel-record";
import { must } from "./outcome.ts";

// canon:dcw5xt — An id carries no count and is never issued again
export const FOLLOW_ID: IdKind<"FOLLOW"> = must(
  declareIdKind("FOLLOW", "opaque", null, false),
  "the kind of a follow's id",
);
// canon:dcw5xt — An id carries no count and is never issued again
export const POLICY_WATCH_ID: IdKind<"PWATCH"> = must(
  declareIdKind("PWATCH", "opaque", null, false),
  "the kind of a policy's watch's id",
);

/** Whether an id is, by its form, that of a follow or of a policy's watch, or `null` for neither. */
export const formOf = (id: string): "follow" | "policy" | null =>
  parseId(FOLLOW_ID, id).ok ? "follow" : parseId(POLICY_WATCH_ID, id).ok ? "policy" : null;

/** The one section a follow's document holds: what it says, as JSON on one line. */
export const FOLLOW_HEADING: Heading = must(parseHeading("## Follow"), "the heading of a follow's document");

// canon:c7fqcp — Standing intent takes two forms, both recorded state written by a member
// canon:97q32s — A member authors every transition that binds
export const FOLLOW_BUNDLE: BundleType = must(
  declareBundleType(must(parseObjectTypeName("follow"), "the type of a follow"), FOLLOW_ID, [
    {
      version: 1,
      headings: [FOLLOW_HEADING],
      machine: {
        states: ["standing", "stopped"],
        legacyStates: [],
        transitions: [
          { from: "stopped", to: "standing", binds: true },
          { from: "standing", to: "stopped", binds: false },
        ],
        retired: [],
        lowest: "stopped",
      },
    },
  ]),
  "the type of a follow",
);
