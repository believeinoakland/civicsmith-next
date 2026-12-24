// The kinds of id action has, the marks drawn for what stands on one, its bundle type, and the kinds of link.
import {
  declareIdKind,
  type Heading,
  type IdKind,
  parseHeading,
  parseId,
  parseObjectTypeName,
} from "@civicsmith/kernel-grammar";
import { type BundleType, declareBundleType } from "@civicsmith/kernel-record";
import type { Randomness } from "@civicsmith/kernel-store";
import type { ActionId, ClockId, EntryId, LitigationHoldId, PressureId } from "../contract.ts";
import { must } from "./outcome.ts";

const opaque = <P extends string>(prefix: P): IdKind<P> =>
  must(declareIdKind(prefix, "opaque", null, false), `the id kind ${prefix}`);

// canon:dcw5xt — An id carries no count and is never issued again
export const ACTION_ID: IdKind<"ACTN"> = opaque("ACTN");
export const ENTRY_ID: IdKind<"CORR"> = opaque("CORR");
export const CLOCK_ID: IdKind<"CLOCK"> = opaque("CLOCK");
export const PRESSURE_ID: IdKind<"PRSR"> = opaque("PRSR");
export const HOLD_ID: IdKind<"LHOLD"> = opaque("LHOLD");

const reads =
  <T extends string>(kind: IdKind<string>) =>
  (value: unknown): T | null => {
    const read = parseId(kind, value);
    return read.ok ? (read.value as string as T) : null;
  };
export const actionId = reads<ActionId>(ACTION_ID);
export const entryId = reads<EntryId>(ENTRY_ID);
export const clockId = reads<ClockId>(CLOCK_ID);
export const pressureId = reads<PressureId>(PRESSURE_ID);
export const holdId = reads<LitigationHoldId>(HOLD_ID);

/** A mark no count can be read from. */
// canon:dcw5xt — An id carries no count and is never issued again
export function drawn<T extends string>(randomness: Randomness, prefix: string): T {
  const bytes = new Uint8Array(16);
  randomness.fill(bytes);
  return `${prefix}-${[...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("")}` as T;
}

export const ACTION_TYPE = must(parseObjectTypeName("action"), "the name of an action's type");
/** The heading of the one section an action's document has. */
export const ACTION_HEADING: Heading = must(parseHeading("## Action"), "the heading of an action's document");

const [PLANNED, OPEN, ENDS] = ["planned", ["active", "awaiting"], ["resolved", "abandoned"]] as const;
const edge = (from: string, to: string, binds = false) => ({ from, to, binds });
/** The moves an action makes. An end is a member's own act, as is the way back from one. */
// canon:59z3wa — An action's states
// canon:6yerxn — A member takes every act that commits the team
export const MOVES = Object.freeze([
  ...OPEN.flatMap((to) => [edge(PLANNED, to), edge(to, PLANNED)]),
  edge("active", "awaiting"),
  edge("awaiting", "active"),
  ...[PLANNED, ...OPEN].flatMap((from) => ENDS.map((to) => edge(from, to, true))),
  ...ENDS.map((from) => edge(from, "active", true)),
]);
export const ACTION_TYPES: readonly BundleType[] = Object.freeze([
  must(
    declareBundleType(ACTION_TYPE, ACTION_ID, [
      {
        version: 1,
        headings: [ACTION_HEADING],
        machine: {
          states: [PLANNED, ...OPEN, ...ENDS],
          legacyStates: [],
          transitions: MOVES,
          retired: [],
          lowest: PLANNED,
        },
      },
    ]),
    "the type of an action",
  ),
]);

/** The kinds of link action keeps, with what each means. What arose from a reply, and what a reply or a silence is of,
 *  are held as rows, since an entry is no bundle. */
// canon:gvzb94 — An action uses five kinds of link, from a closed list
export const LINKS = Object.freeze({
  action_basis: "the action rests on the target, or advances it",
  responds_to: "the reply answers the action",
  references: "the record of a silence is of the action",
  arose_from: "the matter or project arose from the reply",
});
