// The three kinds of act: their ids, and the types of bundle they are held as.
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
export const WATCH_ID: IdKind<"WATCH"> = must(
  declareIdKind("WATCH", "opaque", null, false),
  "the kind of a watch's id",
);
// canon:dcw5xt — An id carries no count and is never issued again
export const NAMED_REQUEST_ID: IdKind<"NREQ"> = must(
  declareIdKind("NREQ", "opaque", null, false),
  "the kind of a named request's id",
);
// canon:dcw5xt — An id carries no count and is never issued again
export const SWEEP_ID: IdKind<"SWEEP"> = must(
  declareIdKind("SWEEP", "opaque", null, false),
  "the kind of a sweep's id",
);

/** The kinds of act, as rows and the record name them. */
export type ActKind = "watch" | "request" | "sweep";

const KINDS: Readonly<Record<ActKind, IdKind<string>>> = {
  watch: WATCH_ID,
  request: NAMED_REQUEST_ID,
  sweep: SWEEP_ID,
};

/** The kind of act an id is of by its form, or `null` for one of no act. */
export const kindOf = (act: string): ActKind | null =>
  (Object.keys(KINDS) as ActKind[]).find((kind) => parseId(KINDS[kind], act).ok) ?? null;

/** The one section an act's document holds: what the act says, as JSON on one line. */
export const ACT_HEADING: Heading = must(parseHeading("## Act"), "the heading of an act's document");

const typeOf = (
  name: string,
  kind: IdKind<string>,
  machine: Parameters<typeof declareBundleType>[2][number]["machine"],
) =>
  must(
    declareBundleType(must(parseObjectTypeName(name), `the type ${name}`), kind, [
      { version: 1, headings: [ACT_HEADING], machine },
    ]),
    `the type of a ${name}`,
  );

/** A watch or a request stands or is stopped. */
// canon:97q32s — A member authors every transition that binds
const STANDS = {
  states: ["standing", "stopped"],
  legacyStates: [],
  transitions: [
    { from: "stopped", to: "standing", binds: true },
    { from: "standing", to: "stopped", binds: false },
  ],
  retired: [],
  lowest: "stopped",
} as const;

// canon:c7fqcp — Standing intent takes two forms, both recorded state written by a member
// canon:c68ta4 — A sweep is a team-scoped record that names a project as its focus
export const TYPES: Readonly<Record<ActKind, BundleType>> = Object.freeze({
  watch: typeOf("watch", WATCH_ID, STANDS),
  request: typeOf("named_request", NAMED_REQUEST_ID, STANDS),
  // canon:0fbxqg — Anyone, the instance included, may take a sweep out of force, and stopping breadth is never refused
  sweep: typeOf("sweep", SWEEP_ID, {
    states: ["unratified", "in_force", "out_of_force"],
    legacyStates: [],
    transitions: [
      { from: "unratified", to: "in_force", binds: true },
      { from: "in_force", to: "out_of_force", binds: false },
      { from: "out_of_force", to: "in_force", binds: true },
    ],
    retired: [],
    lowest: "unratified",
  }),
});

export const OPERATIONS_BUNDLES = Object.freeze([TYPES.watch, TYPES.request, TYPES.sweep] as const);
