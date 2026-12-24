// The kinds of id a determination, a part of a consequence and a success record have, the bundle each is held as, and
// the marks drawn for what stands on one.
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
import type { ConsequenceId, DeterminationActId, DeterminationId, SuccessId } from "../contract.ts";
import { must } from "./outcome.ts";

const opaque = <P extends string>(prefix: P): IdKind<P> =>
  must(declareIdKind(prefix, "opaque", null, false), `the id kind ${prefix}`);

// canon:dcw5xt — An id carries no count and is never issued again
export const DETERMINATION_ID: IdKind<"DETR"> = opaque("DETR");
// canon:dcw5xt — An id carries no count and is never issued again
export const CONSEQUENCE_ID: IdKind<"HARM"> = opaque("HARM");
// canon:dcw5xt — An id carries no count and is never issued again
export const SUCCESS_ID: IdKind<"GAIN"> = opaque("GAIN");

const reader =
  <T>(kind: IdKind<string>) =>
  (value: unknown): T | null =>
    parseId(kind, value).ok ? (value as T) : null;
export const determinationId = reader<DeterminationId>(DETERMINATION_ID);
export const consequenceId = reader<ConsequenceId>(CONSEQUENCE_ID);
export const successId = reader<SuccessId>(SUCCESS_ID);

/** A mark no count can be read from. */
// canon:dcw5xt — An id carries no count and is never issued again
export function drawn<T extends string>(randomness: Randomness, prefix: string): T {
  const bytes = new Uint8Array(16);
  randomness.fill(bytes);
  return `${prefix}-${[...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("")}` as T;
}
export const drawnAct = (randomness: Randomness): DeterminationActId => drawn(randomness, "act");

// ---- the bundles ----

/** What a bundle here is of. */
export type RecordKind = "determination" | "consequence" | "success_record";

/** The one section each document holds: what the record states, as JSON on one line. */
export const HEADING: Heading = must(parseHeading("## Statement"), "the heading of a document");

/** The one state each is in. How one stands is worked out at each reading, and never kept as a state. */
export const STATE = "recorded";

const declared = (name: RecordKind, kind: IdKind<string>): BundleType =>
  must(
    declareBundleType(must(parseObjectTypeName(name), `the type ${name}`), kind, [
      {
        version: 1,
        headings: [HEADING],
        machine: { states: [STATE], legacyStates: [], transitions: [], retired: [], lowest: STATE },
      },
    ]),
    `the type ${name}`,
  );
export const TYPES: Readonly<Record<RecordKind, BundleType>> = Object.freeze({
  determination: declared("determination", DETERMINATION_ID),
  consequence: declared("consequence", CONSEQUENCE_ID),
  success_record: declared("success_record", SUCCESS_ID),
});
export const DETERMINATIONS_TYPES: readonly BundleType[] = Object.freeze(Object.values(TYPES));
