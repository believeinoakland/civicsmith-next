// What is kept here under an id of its own, and the three types of bundle: a register a member named, an import and an
// alert.
import {
  declareIdKind,
  type Heading,
  type IdKind,
  parseHeading,
  parseId,
  parseObjectTypeName,
} from "@civicsmith/kernel-grammar";
import { type BundleType, declareBundleType } from "@civicsmith/kernel-record";
import type { RowId } from "../contract.ts";
import { must } from "./outcome.ts";

// canon:dcw5xt — An id carries no count and is never issued again
const kind = <P extends string>(prefix: P): IdKind<P> =>
  must(declareIdKind(prefix, "opaque", null, false), `the kind of the ids ${prefix}`);
export const NAMED_REGISTER_ID: IdKind<"NREG"> = kind("NREG");
export const IMPORT_ID: IdKind<"RIMP"> = kind("RIMP");
export const ALERT_ID: IdKind<"RALERT"> = kind("RALERT");

export const isImport = (id: string): boolean => parseId(IMPORT_ID, id).ok;
export const isAlert = (id: string): boolean => parseId(ALERT_ID, id).ok;
export const isNamedRegister = (id: string): boolean => parseId(NAMED_REGISTER_ID, id).ok;

export type Kind = "register" | "import" | "alert";
type Shape = {
  readonly type: string;
  readonly id: IdKind<string>;
  readonly heading: string;
  /** The state it is made in, and what it moves between; the second binds. */
  readonly states: readonly [string, ...string[]];
  readonly moves: readonly (readonly [from: string, to: string, binds: boolean])[];
};
const SHAPES: Readonly<Record<Kind, Shape>> = {
  register: { type: "named_register", id: NAMED_REGISTER_ID, heading: "## Register", states: ["named"], moves: [] },
  // canon:97q32s — A member authors every transition that binds
  import: {
    type: "register_import",
    id: IMPORT_ID,
    heading: "## Import",
    states: ["kept", "watched"],
    moves: [
      ["kept", "watched", true],
      ["watched", "kept", false],
    ],
  },
  alert: {
    type: "register_alert",
    id: ALERT_ID,
    heading: "## Alert",
    states: ["stopped", "standing"],
    moves: [
      ["stopped", "standing", true],
      ["standing", "stopped", false],
    ],
  },
};

/** The one section each document holds: what it says, as JSON on one line. */
export const HEADINGS: Readonly<Record<Kind, Heading>> = {
  register: must(parseHeading(SHAPES.register.heading), "a heading"),
  import: must(parseHeading(SHAPES.import.heading), "a heading"),
  alert: must(parseHeading(SHAPES.alert.heading), "a heading"),
};

const typeOf = (of: Kind): BundleType => {
  const { type, id, states, moves } = SHAPES[of];
  const transitions = moves.map(([from, to, binds]) => ({ from, to, binds }));
  return must(
    declareBundleType(must(parseObjectTypeName(type), "a type"), id, [
      {
        version: 1,
        headings: [HEADINGS[of]],
        machine: { states, legacyStates: [], transitions, retired: [], lowest: states[0] },
      },
    ]),
    `the type ${type}`,
  );
};
// canon:c7fqcp — Standing intent takes two forms, both recorded state written by a member
export const BUNDLES: Readonly<Record<Kind, BundleType>> = {
  register: typeOf("register"),
  import: typeOf("import"),
  alert: typeOf("alert"),
};
export const REGISTERS_BUNDLES: readonly [BundleType, BundleType, BundleType] = Object.freeze([
  BUNDLES.register,
  BUNDLES.import,
  BUNDLES.alert,
]);

// ---- rows ----

/** A row's place in a kept file: the number the file is kept under, and its own there, from 0. */
export type Place = { readonly seg: number; readonly n: number };

/** The id of the row whose first version stands at a place, by the token of the file it is in. */
export const rowIdOf = (token: string, n: number): RowId => `ROW-${token}-${n.toString(36)}` as RowId;
export function placeIn(id: string): { readonly token: string; readonly n: number } | null {
  const [, token, n] = /^ROW-([0-9a-f]{32})-([0-9a-z]{1,6})$/.exec(id) ?? [];
  if (token === undefined || n === undefined || Number.parseInt(n, 36).toString(36) !== n) return null;
  return { token, n: Number.parseInt(n, 36) };
}
