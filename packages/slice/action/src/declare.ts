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
    "Lists the offices that the record says keep something or answer for it today, each with the line that says so. They are suggestions: a member chooses whom an action speaks to. `removed` names a document from which something was removed that said who keeps or answers for what, and the day: say so, and that the offices are what is left.",
  args: record("What to ask about.", { about: said("The id of an entity, or of another thing in the record.") }),
});
export const actionKinds: typeof C.actionKinds = look("action_kinds", PARSE.actionKinds, {
  purpose:
    "Lists the kinds of action a member can start here, by legal risk, those whose venue is the office given first, each with its venue and the records laws that bind that office's body; where one says untold, whether it is that office's can't be told. `label` is what the place calls the kind; a law's `bases` say where and when it was read, or that it hasn't been read again. It recommends none.",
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
export const recordNoResponse: typeof C.recordNoResponse = act(
  "record_no_response",
  PARSE.recordNoResponse,
  "reversible",
);
export const recordReceipt: typeof C.recordReceipt = act("record_receipt", PARSE.recordReceipt, "reversible");
export const takeBackEntry: typeof C.takeBackEntry = act("take_back_entry", PARSE.takeBackEntry, "reasoned");
export const layOutReply: typeof C.layOutReply = act("lay_out_reply", PARSE.layOutReply, "reversible");
export const sayNotQuotable: typeof C.sayNotQuotable = act("say_not_quotable", PARSE.sayNotQuotable, "reversible");
export const linkArisen: typeof C.linkArisen = act("link_arisen", PARSE.linkArisen, "reversible");
export const askFromAction: typeof C.askFromAction = act("ask_from_action", PARSE.askFromAction, "reversible");
export const markReplyPressure: typeof C.markReplyPressure = act(
  "mark_reply_pressure",
  PARSE.markReplyPressure,
  "reversible",
);
export const recordPromise: typeof C.recordPromise = act("record_promise", PARSE.recordPromise, "reversible");
export const endPromise: typeof C.endPromise = act("end_promise", PARSE.endPromise, "reasoned");
