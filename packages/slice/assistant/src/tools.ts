// The tools a run's AI is given, as the composition root gave them: which of them a run has, what each counts to, and
// how an AI is told of one. The desk, the gate and whoever proposes ask here.
import type { Bound, Tool } from "@civicsmith/fleet-agent";
import { readText } from "@civicsmith/intake-text";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { describeOp, type OpDescription, type OpName } from "@civicsmith/kernel-ops";
import { browse, search } from "@civicsmith/slice-find";
import type { ToolGiven, ToolUse, WorkTaken } from "@civicsmith/slice-run-kinds";
import { searchWeb } from "@civicsmith/slice-run-web";
import { type Run, usesOf } from "./runs.ts";
import type { State } from "./state.ts";
import { isObject } from "./values.ts";

export type Proposing = Extract<ToolGiven, { readonly proposes: object }>;
const described = (op: ToolGiven["op"]): OpDescription => describeOp(op as Parameters<typeof describeOp>[0]);
export const nameOfOp = (op: ToolGiven["op"]): OpName => described(op).name;
/** The package that holds what an op of it is given. */
export const ownerOfOp = (op: ToolGiven["op"]): OpDescription["owner"] => described(op).owner;
export const SEARCHES = nameOfOp(searchWeb as unknown as ToolGiven["op"]);

/** What a use of a tool counts to. */
// canon:weerrh — A run is bounded, and its bounds are recorded as allowed and consumed
export const countsTo = (use: ToolUse): Extract<Bound, "looks" | "web" | "captures" | "proposals"> =>
  use === "read" ? "looks" : use === "web" ? "web" : use === "capture" ? "captures" : "proposals";
export const proposes = (tool: ToolGiven): tool is Proposing => tool.proposes !== null;

export const workOf = (state: State, run: Pick<Run, "workKind">): WorkTaken | null =>
  run.workKind === null ? null : (state.given.takes.find(({ kind }) => kind.name === run.workKind) ?? null);
/** Whether an op is the one that receives what a run's work brings. */
export const receives = (state: State, run: Pick<Run, "workKind">, name: string): boolean =>
  workOf(state, run)?.kind.receiver.name === name;

/** Whether a tool is offered to a part that has its use. */
export const isOffered =
  (part: Run["part"]) =>
  ({ parts }: ToolGiven): boolean =>
    parts === null || parts.includes(part);
/** The tools a run has: those of its uses that are offered to its part, or those alone that the package asking for its
 *  work allows; and in any case the op that receives that work. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export function toolsOf(
  state: State,
  run: Pick<Run, "openedBy" | "part" | "member" | "workKind">,
): readonly ToolGiven[] {
  const uses = usesOf(state, run);
  const only = workOf(state, run)?.only?.map(nameOfOp) ?? null;
  return state.given.tools.filter((tool) => {
    const name = nameOfOp(tool.op);
    if (receives(state, run, name)) return true;
    if (only !== null) return only.includes(name);
    return uses.includes(tool.use) && isOffered(run.part)(tool);
  });
}
/** What the program itself looks by, in a run that is asked as a job: these ops alone, whoever's part has them, and only while
 *  the message is made ready. No AI is told of them. */
// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
const named = (op: unknown): string => nameOfOp(op as ToolGiven["op"]);
export const DRIVEN = { search: named(search), browse: named(browse), readText: named(readText) } as const;
export const driverLooks = (state: State, { work }: Pick<Run, "work">): readonly ToolGiven[] =>
  work !== null && work.job !== null && work.stepName === "compose"
    ? state.given.tools.filter(({ op, use }) => use === "read" && Object.values(DRIVEN).includes(nameOfOp(op)))
    : [];
export const toolNamed = (tools: readonly ToolGiven[], name: string): ToolGiven | null =>
  tools.find(({ op }) => nameOfOp(op) === name) ?? null;

/** Whether every object of a shape names all its fields as required and takes no other. */
function isWhole(shape: unknown): boolean {
  if (Array.isArray(shape)) return shape.every(isWhole);
  if (!isObject(shape)) return true;
  if (shape.type === "object" && isObject(shape.properties)) {
    const required = Array.isArray(shape.required) ? shape.required : [];
    if (shape.additionalProperties !== false) return false;
    if (!Object.keys(shape.properties).every((name) => required.includes(name))) return false;
    return Object.values(shape.properties).every(isWhole);
  }
  return [shape.items, shape.anyOf].every(isWhole);
}
/** A tool as an AI is told of it, in its owner's own words, and how what it proposes by it is to be worded. */
export function toldAs({ op, proposes: by }: Pick<ToolGiven, "op" | "proposes">): Tool {
  const { name, model } = described(op);
  if (model === null) throw new TypeError(`assistant: ${name} tells a model nothing`);
  return {
    name,
    purpose: by?.worded === undefined ? model.purpose : `${model.purpose} ${by.worded}`,
    takes: model.args as unknown as JsonValue,
    whole: isWhole(model.args),
  };
}
