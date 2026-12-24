// The kinds of id this package mints, and the bundle types its members' work is held as.
import { INFORMATION_ID } from "@civicsmith/intake-capture";
import { declareIdKind, type IdKind, parseHeading, parseId, parseObjectTypeName } from "@civicsmith/kernel-grammar";
import { type BundleType, declareBundleType } from "@civicsmith/kernel-record";
import { must } from "./outcome.ts";

// canon:dcw5xt — An id carries no count and is never issued again
const opaque = <P extends string>(prefix: P): IdKind<P> =>
  must(declareIdKind(prefix, "opaque", null, false), `the id kind ${prefix}`) as IdKind<P>;

export const PROJECT_WORK_ID = opaque("PWORK");
export const PROJECT_SELECTION_ID = opaque("PSEL");
export const STANCE_ID = opaque("STANCE");
export const ACCOUNT_ID = opaque("PACCT");

/** The kinds of bundle, as rows here name them. */
export type BookKind = "work" | "selection" | "stance" | "account";
const KINDS: Readonly<Record<BookKind, IdKind<string>>> = {
  work: PROJECT_WORK_ID,
  selection: PROJECT_SELECTION_ID,
  stance: STANCE_ID,
  account: ACCOUNT_ID,
};

/** Whether an id is a held document's. */
export const isDocument = (id: string): boolean => parseId(INFORMATION_ID, id).ok;

/** The one section a document holds, which says where what was done stands. */
export const HEADING = must(parseHeading("## Acts"), "the heading of a project's documents");

type Machine = Parameters<typeof declareBundleType>[2][number]["machine"];
const typeOf = (
  name: string,
  kind: BookKind,
  states: Machine["states"],
  moves: readonly (readonly [string, string])[],
) =>
  must(
    declareBundleType(must(parseObjectTypeName(name), `the type ${name}`), KINDS[kind], [
      {
        version: 1,
        headings: [HEADING],
        machine: {
          states,
          legacyStates: [],
          transitions: moves.map(([from, to]) => ({ from, to, binds: true })),
          retired: [],
          lowest: states[0] as string,
        },
      },
    ]),
    `the type of a ${name}`,
  );

// canon:c9dcdt — State and its transitions are legal for the type
// canon:97q32s — A member authors every transition that binds
export const TYPES: Readonly<Record<BookKind, BundleType>> = Object.freeze({
  work: typeOf(
    "project_work",
    "work",
    ["open", "closed"],
    [
      ["open", "closed"],
      ["closed", "open"],
    ],
  ),
  selection: typeOf("project_selection", "selection", ["held"], []),
  stance: typeOf(
    "project_stance",
    "stance",
    ["open", "concluded", "deferred", "dismissed", "left"],
    [
      ["open", "concluded"],
      ["open", "deferred"],
      ["open", "dismissed"],
      ["open", "left"],
      ["concluded", "open"],
      ["deferred", "open"],
      ["deferred", "left"],
      ["deferred", "dismissed"],
      ["dismissed", "open"],
      ["dismissed", "left"],
      ["dismissed", "deferred"],
      ["left", "open"],
    ],
  ),
  account: typeOf("project_account", "account", ["kept", "withdrawn"], [["kept", "withdrawn"]]),
});
export const PROJECTS_TYPES: readonly BundleType[] = Object.freeze(Object.values(TYPES));
