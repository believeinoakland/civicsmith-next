// The ops: each with its weight, and for a look what a model is told of it.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  declareOp,
  type LookNature,
  type ModelUse,
  type Op,
  type Rung,
  shapes,
} from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import { PACKAGE_NAME } from "./name.ts";
import { ACTION_PARSE as PARSE } from "./parsing.ts";
import { must } from "./values.ts";

type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;
const base = { owner: PACKAGE_NAME, applies: "one", target: null, dryRun: false } as const;

/** An act of a member's own session. */
// canon:6yerxn — A member takes every act that commits the team
const act = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  rung: Rung,
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      ...base,
      name,
      classes: ["interface"],
      nature: "authored",
      weight: { rung, neverUndone: false, effectOutside: false },
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );
/** A read, for a member's session and the assistant. */
const look = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  model: ModelUse,
): Op<A, T, K, LookNature> =>
  must(
    declareOp<A, "one", T, K, LookNature>({
      ...base,
      name,
      classes: ["interface", "assistant"],
      nature: "look",
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
      model,
    }),
    `the op ${name}`,
  );

const { orNull, record, text: said } = shapes;
export const suggestOffices: typeof C.suggestOffices = look("suggest_offices", PARSE.suggestOffices, {
  purpose:
    "Lists the offices that the record says keep something or answer for it today, each with the line that says so. They are suggestions: a member chooses whom an action speaks to.",
  args: record("What to ask about.", { about: said("The id of an entity, or of another thing in the record.") }),
});
export const actionKinds: typeof C.actionKinds = look("action_kinds", PARSE.actionKinds, {
  purpose:
    "Lists the kinds of action a member can start here, by legal risk, those whose venue is the office given first. It recommends none.",
  args: record("For whom.", { office: orNull(said("The office's id, or null for none in particular.")) }),
});
export const createAction: typeof C.createAction = act("create_action", PARSE.createAction, "reversible");
export const changeAction: typeof C.changeAction = act("change_action", PARSE.changeAction, "reversible");
export const changeWithReason: typeof C.changeWithReason = act(
  "change_with_reason",
  PARSE.changeWithReason,
  "reasoned",
);
export const moveAction: typeof C.moveAction = act("move_action", PARSE.moveAction, "reasoned");
