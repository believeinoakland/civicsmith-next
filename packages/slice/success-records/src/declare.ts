// The ops, with the parsers their arguments enter by.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type LookNature,
  type ModelUse,
  type Op,
  type Rung,
  shapes,
} from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import { PACKAGE_NAME } from "./package.ts";
import { either, evidence, fields, ground, listOf, must, number, orNull, parser, text, wording } from "./values.ts";

type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;
const base = { owner: PACKAGE_NAME, applies: "one", target: null, dryRun: false } as const;

/** An act of a member's own session. One of the rung `terminal` can never be undone, and asks for the password. */
const act = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  rung: Extract<Rung, "reversible" | "terminal">,
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      ...base,
      name,
      classes: ["interface"],
      nature: "authored",
      weight: { rung, neverUndone: rung === "terminal", effectOutside: false },
      asksPassword: rung === "terminal" ? true : undefined,
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );
const look = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  model: ModelUse | null,
): Op<A, T, K, LookNature> => {
  const classes: readonly CallerClass[] = model === null ? ["interface"] : ["interface", "assistant"];
  const parses = parse as unknown as (input: unknown) => Outcome<A, K>;
  const spec = { ...base, name, classes, nature: "look", parse: parses, model: model ?? undefined } as const;
  return must(declareOp<A, "one", T, K, LookNature>(spec), `the op ${name}`);
};

const figure = fields({ label: wording, from: either(fields({ calculation: text }), fields({ fact: text })) });
/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  recordSuccess: parser<ArgsOf<typeof C.recordSuccess>>({
    project: text,
    matter: either(fields({ determination: text }), fields({ event: text }), fields({ question: text })),
    says: wording,
    on: text,
    shownBy: listOf(evidence),
    figures: listOf(figure),
    sequence: orNull(wording),
    cause: orNull(fields({ says: wording, shownBy: listOf(evidence) })),
    replaces: orNull(fields({ success: text, why: text })),
  }),
  successRecords: parser<ArgsOf<typeof C.successRecords>>({
    project: orNull(text),
    about: orNull(text),
    after: orNull(text),
    limit: number,
  }),
  readSuccess: parser<ArgsOf<typeof C.readSuccess>>({ success: text }),
  carryOutcome: parser<ArgsOf<typeof C.carryOutcome>>({
    what: either(
      fields({ success: text }),
      fields({ addressed: text }),
      fields({ addressed: text, statement: text }),
      fields({ cure: text }),
    ),
    case: text,
    says: wording,
  }),
  withdrawCarried: parser<ArgsOf<typeof C.withdrawCarried>>({ carried: text }),
  outcomesCarried: parser<ArgsOf<typeof C.outcomesCarried>>({ case: text }),
  rulesPublished: parser<ArgsOf<typeof C.rulesPublished>>({ things: listOf(text) }),
  expungeFromSuccessRecords: parser<ArgsOf<typeof C.expungeFromSuccessRecords>>({
    acts: listOf(text, 1),
    ground,
    reason: text,
  }),
};

const said = shapes.text;
export const recordSuccess: typeof C.recordSuccess = act("record_success", PARSE.recordSuccess, "reversible");
export const successRecords: typeof C.successRecords = look("success_records", PARSE.successRecords, {
  purpose: "Lists the team's records of what changed for the better, newest first.",
  args: shapes.record("Which records.", {
    project: shapes.orNull(said("The project's id, or null for every project.")),
    about: shapes.orNull(said("The id of the determination, event or question they are about, or null for any.")),
    after: shapes.orNull(said("The position the page before answered as `next`, or null for the first page.")),
    limit: shapes.whole("How many to answer at most.", { least: 1, most: 200 }),
  }),
});
export const readSuccess: typeof C.readSuccess = look("read_success", PARSE.readSuccess, {
  purpose:
    "Reads one record of what changed for the better, with what shows it. `removed` names a document from which something said of a figure's standing was removed, and the day: say so, and that the answer is what is left.",
  args: shapes.record("Which record.", { success: said("The record's id.") }),
});
export const carryOutcome: typeof C.carryOutcome = act("carry_outcome", PARSE.carryOutcome, "reversible");
export const withdrawCarried: typeof C.withdrawCarried = act("withdraw_carried", PARSE.withdrawCarried, "reversible");
export const outcomesCarried: typeof C.outcomesCarried = look("outcomes_carried", PARSE.outcomesCarried, {
  purpose:
    "Lists the outcomes that wait for a published case's next edition, and whether each still holds; `past` are those that wait no more, stated by the edition it names or withdrawn. `removed` names a document from which something that the judgment beneath rests on was removed, and the day: say so, and that the answer is what is left.",
  args: shapes.record("Which case.", { case: said("The case's id.") }),
});
export const rulesPublished: typeof C.rulesPublished = look("rules_published", PARSE.rulesPublished, null);
export const expungeFromSuccessRecords: typeof C.expungeFromSuccessRecords = act(
  "expunge_from_success_records",
  PARSE.expungeFromSuccessRecords,
  "terminal",
);
