// An escalation as the record holds it: the type, its creation, and its changes of state, which follow the table of
// `effects.ts`. The record's history keeps a reason of its own that nothing here could cut, so it is given a fixed one.
import {
  type Heading,
  type Id,
  type ObjectTypeName,
  parseObjectTypeName,
  writeDocument,
} from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type BundleType,
  CITES,
  changeState,
  declareBundleType,
  promote,
  readBundle,
  type StateName,
} from "@civicsmith/kernel-record";
import type { Transaction } from "@civicsmith/kernel-store";
import type { EscalationId, EscalationState } from "../contract.ts";
import { ESCALATION_ID, PRODUCED_BY } from "./declare.ts";
import { type Moving, PURSUIT } from "./effects.ts";
import type { State } from "./state.ts";
import { must } from "./values.ts";

const NAME: ObjectTypeName = must(parseObjectTypeName("escalation"), "the type's name");
const HEADINGS: readonly Heading[] = [];
const STATES: readonly EscalationState[] = ["open", "suspended", "stopped", "ended"];
// canon:c9dcdt — State and its transitions are legal for the type
export const ESCALATION_TYPES: readonly BundleType[] = Object.freeze([
  must(
    declareBundleType(
      NAME,
      ESCALATION_ID,
      [
        {
          version: 1,
          headings: HEADINGS,
          machine: {
            states: STATES,
            legacyStates: [],
            transitions: Object.values(PURSUIT).flatMap(({ from, to }) =>
              from.map((state) => ({ from: state, to, binds: to === "ended" })),
            ),
            retired: [],
            lowest: "open",
          },
        },
      ],
      "own_work",
    ),
    "the type of an escalation",
  ),
]);

/** Creates the bundle of an escalation, seen by who sees the project, citing the determination it is opened on. */
export function createBundle(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  project: Id<string>,
  determination: Id<string>,
): EscalationId {
  const at = state.instant();
  const text = writeDocument(
    {
      id: "",
      object_type: NAME,
      schema: `${NAME}@1`,
      title: "An escalation",
      current_state: "open",
      prior_state: null,
      created: at,
      last_updated: at,
      produced_by: PRODUCED_BY.component,
      group: "team",
      references: [{ kind: CITES, target: determination, status: "confirmed", note: "The breach it pursues" }],
      state_history: [],
      annotations_open: 0,
      reeval_pending: null,
      visuals: [],
    },
    "\n",
  );
  const made = must(
    promote(state.given.record, tx, ctx, {
      target: { create: NAME, year: Number(at.slice(0, 4)), slug: null, restrictedTo: [project] },
      writer: { writer: "authored" },
      files: [{ held: "inline", path: "bundle.md", text, sha256: null }],
      resolves: [],
    }),
    "the bundle of an escalation",
  );
  return made.bundle as EscalationId;
}

const SAYS: Readonly<Record<Exclude<Moving, "opened">, string>> = {
  suspend: "A member suspended it.",
  resume: "A member resumed it.",
  stop: "A member stopped pursuing it.",
  reopen: "A member reopened it.",
  ended: "A member ended it.",
};
export function moveBundle(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  bundle: EscalationId,
  by: Exclude<Moving, "opened">,
): void {
  const { record } = state.given;
  const base = must(readBundle(record, ctx, bundle), "the bundle of an escalation").version;
  must(
    changeState(record, tx, ctx, { bundle, base, to: PURSUIT[by].to as string as StateName, reason: SAYS[by] }),
    "a change of its state",
  );
}
