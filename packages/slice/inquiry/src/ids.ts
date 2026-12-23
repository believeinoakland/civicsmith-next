// The kind of id a question has, the bundle types its documents are held as, and the words of its states.
import {
  declareIdKind,
  type IdKind,
  type ObjectTypeName,
  parseId,
  parseObjectTypeName,
} from "@civicsmith/kernel-grammar";
import { type BundleType, declareBundleType } from "@civicsmith/kernel-record";
import type { QuestionId, QuestionState } from "../contract.ts";
import { must } from "./outcome.ts";

// canon:a7ncz0 — The id grammar
// canon:dcw5xt — An id carries no count and is never issued again
export const INQUIRY_ID: IdKind<"INQ"> = must(
  declareIdKind("INQ", "opaque", "sequential", false, true),
  "the id kind of a question",
);

export const questionId = (value: unknown): QuestionId | null => {
  const read = parseId(INQUIRY_ID, value);
  return read.ok ? read.value : null;
};

const named = (name: string): ObjectTypeName => must(parseObjectTypeName(name), `the type ${name}`);
export const INQUIRY_TYPE = named("inquiry");

/** The moves among a question's states, `open` standing for whatever the type calls it. */
// canon:8tt2jx — An inquiry's states
const MOVES: Readonly<Record<QuestionState, readonly QuestionState[]>> = {
  surfaced: ["open", "deferred", "dismissed", "concluded", "divided"],
  open: ["deferred", "dismissed", "concluded", "divided"],
  deferred: ["open", "dismissed"],
  dismissed: ["open", "deferred"],
  concluded: ["open", "divided"],
  divided: [],
};
const STATES = Object.keys(MOVES) as readonly QuestionState[];
/** The states a question leaves to be cited by nothing new. */
// canon:1zq178 — A retired object is not citable by any path
export const RETIRED: readonly QuestionState[] = ["dismissed", "divided"];

/** A type's machine: its word for `open`, and the states an earlier vocabulary held, which a question leaves and no move
 *  enters. The record lets no move begin at a state it knows as a legacy one, so each is listed among the rest. */
// canon:c9dcdt — State and its transitions are legal for the type
// canon:97q32s — A member authors every transition that binds
function typeOf(name: ObjectTypeName, open: string, legacy: Readonly<Record<string, readonly QuestionState[]>>) {
  const word = (state: QuestionState): string => (state === "open" ? open : state);
  const moves: [string, readonly QuestionState[]][] = [
    ...STATES.map((from): [string, readonly QuestionState[]] => [word(from), MOVES[from]]),
    ...Object.entries(legacy),
  ];
  return must(
    declareBundleType(name, INQUIRY_ID, [
      {
        version: 1,
        headings: [],
        machine: {
          states: [...STATES.map(word), ...Object.keys(legacy)],
          legacyStates: [],
          transitions: moves.flatMap(([from, to]) =>
            to.map((one) => ({ from, to: word(one), binds: !(from === "surfaced" && one === "deferred") })),
          ),
          retired: RETIRED,
          lowest: "surfaced",
        },
      },
    ]),
    `the bundle type ${name}`,
  );
}

// canon:5w4jtp — A legacy `focus` document's states
export const INQUIRY_TYPES: readonly BundleType[] = Object.freeze([
  typeOf(INQUIRY_TYPE, "open", { published: ["open", "divided"] }),
  typeOf(named("focus"), "elevated", {}),
  typeOf(named("problem"), "elevated", {}),
]);

/** A state as a document writes it, in the words every reader here has. */
export function stateRead(written: string): QuestionState {
  if (written === "elevated") return "open";
  if (written === "published") return "concluded";
  return written as QuestionState;
}
/** A state in the vocabulary of the document's own type. */
export const stateWritten = (type: ObjectTypeName, state: QuestionState): string =>
  state === "open" && type !== INQUIRY_TYPE ? "elevated" : state;
