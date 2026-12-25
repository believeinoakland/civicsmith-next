// Declaring an op: the fences a declaration is held to, and the handle that carries its description and its parser.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type {
  AnswerFor,
  Applies,
  AsksPassword,
  AssistantCannotAuthor,
  AttestedNeedsSession,
  CallerClass,
  ClassesEmpty,
  ModelUse,
  Nature,
  Op,
  OpDescription,
  OpName,
  OpNameMalformed,
  OpSpec,
  TargetKind,
  TargetKindMalformed,
  Weight,
} from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { modelUseOf } from "./shapes.ts";

/** Lower-case words of `[a-z0-9]` joined by underscores: an op's name, a target kind and
 *  the name of a refusal's fact are all written so. */
export const WORDS = /^[a-z0-9]+(?:_[a-z0-9]+)*$/;

type Parser = (input: unknown) => Outcome<unknown, string>;

// A declaration as read whatever its type parameters: an authored op carries its weight, any other none.
type AnySpec = {
  readonly owner: OpDescription["owner"];
  readonly name: string;
  readonly classes: readonly CallerClass[];
  readonly nature: Nature;
  readonly weight?: Weight;
  readonly asksPassword?: boolean | ((args: unknown) => boolean) | undefined;
  readonly applies: Applies;
  readonly target: string | null;
  readonly dryRun: boolean;
  readonly parse: Parser;
  readonly model?: ModelUse | undefined;
};

// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
function askingOf(weight: Weight | null, stated: AnySpec["asksPassword"]): AsksPassword {
  if (weight === null) return "never";
  if (typeof stated === "function") return "by_arguments";
  return stated === true ? "always" : "never";
}

/** An op's handle at run time: its description, published as is, and its parser and which of its arguments ask for the
 *  password, which only the door reads. */
export class DeclaredOp {
  readonly description: OpDescription;
  readonly #parse: Parser;
  readonly #asks: AnySpec["asksPassword"];

  constructor(description: OpDescription, parse: Parser, asks: AnySpec["asksPassword"]) {
    this.description = description;
    this.#parse = parse;
    this.#asks = asks;
    Object.freeze(this);
  }

  /** Returns the parser the op's arguments enter by from outside. */
  static parserOf(op: DeclaredOp): Parser {
    return op.#parse;
  }

  /** Whether the op, called with these arguments as parsed, asks for the member's password. */
  static asksPassword(op: DeclaredOp, args: unknown): boolean {
    const { asksPassword } = op.description;
    return asksPassword === "by_arguments" && typeof op.#asks === "function"
      ? op.#asks(args)
      : asksPassword === "always";
  }

  /** Returns the value as a declared op, or throws: a handle not made by `declareOp` is a defect. */
  static of(value: unknown): DeclaredOp {
    if (value instanceof DeclaredOp) return value;
    throw new TypeError("ops: an op's handle is made only by declareOp");
  }
}

type DeclareRefusal =
  OpNameMalformed | TargetKindMalformed | ClassesEmpty | AssistantCannotAuthor | AttestedNeedsSession;

function copyWeight(weight: Weight): Weight {
  const flags = { neverUndone: weight.neverUndone, effectOutside: weight.effectOutside };
  return Object.freeze(
    weight.rung === null ? { rung: null, ground: weight.ground, ...flags } : { rung: weight.rung, ...flags },
  );
}

export function declareOp<A, M extends Applies, T extends AnswerFor<M>, C extends string, N extends Nature>(
  spec: OpSpec<A, C, N, M>,
): Outcome<Op<A, T, C, N>, DeclareRefusal> {
  const read = spec as AnySpec;
  if (!WORDS.test(read.name)) return refuse("op_name_malformed");
  if (read.target !== null && !WORDS.test(read.target)) return refuse("target_kind_malformed");
  const classes = Object.freeze([...new Set(read.classes)]);
  if (classes.length === 0) return refuse("classes_empty");
  // canon:15d877 — Every act that changes the record carries a rung, or states the ground on which it has none
  if (read.nature === "authored" && read.weight === undefined)
    throw new TypeError("ops: an authored op declares its weight");
  const weight = read.nature === "authored" && read.weight !== undefined ? copyWeight(read.weight) : null;
  // canon:1jm62j — The assistant never accepts; every write it makes is a proposal
  if (read.nature === "authored" && classes.includes("assistant")) return refuse("assistant_cannot_author");
  // canon:9exrp4 — An attested act is delivered only by a person's own signed-in session
  if (weight?.rung === "attested" && classes.some((c) => c !== "interface")) return refuse("attested_needs_session");
  if (weight !== null && read.asksPassword === undefined && (weight.neverUndone || weight.rung === "irreversible"))
    throw new TypeError(
      `ops: the op ${read.name} can never be undone and doesn't say whether it asks for the password`,
    );
  const model = modelUseOf(read.name, read.model);
  if (model === null && classes.includes("assistant"))
    throw new TypeError(`ops: the op ${read.name} admits the assistant and tells it neither purpose nor arguments`);
  const description: OpDescription = Object.freeze({
    name: read.name as OpName,
    owner: read.owner,
    classes,
    nature: read.nature,
    weight,
    asksPassword: askingOf(weight, read.asksPassword),
    applies: read.applies,
    target: read.target as TargetKind | null,
    dryRun: read.dryRun,
    model,
  });
  return accept(new DeclaredOp(description, read.parse, read.asksPassword) as unknown as Op<A, T, C, N>);
}

export function describeOp<A, T extends JsonValue, C extends string, N extends Nature>(
  op: Op<A, T, C, N>,
): OpDescription {
  return DeclaredOp.of(op).description;
}
