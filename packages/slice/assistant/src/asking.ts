// What a member asks for, judged before anything is opened or sent: what kind of run it is, how much it may do, whether
// it can be done over that, and which turns of the conversation given back may be told. The quote, the start and what
// is handed over all judge it here, so that none lets through what another refuses.
import { BOUNDS, type Bounds, EXCHANGE_BOUNDS, nextStep, PART_BOUNDS, type Place } from "@civicsmith/fleet-agent";
import type { AiPart } from "@civicsmith/found-ai-gate";
import type { JobName } from "@civicsmith/found-ai-jobs";
import type { RunContext } from "@civicsmith/kernel-credentials";
import { frontMatterCarries, type Id } from "@civicsmith/kernel-grammar";
import { type CallContext, describeOp, type RefusalFact } from "@civicsmith/kernel-ops";
import { judgeRemake } from "@civicsmith/slice-bias";
import { questionOf } from "@civicsmith/slice-inquiry";
import { gate, thingsSeen } from "@civicsmith/slice-project-stances";
import {
  ASKED_PARTS,
  type AskedFor,
  type RunOpenedBy,
  type SaidBefore,
  type ToolUse,
} from "@civicsmith/slice-run-kinds";
import { stepOf } from "@civicsmith/slice-steps";
import type * as C from "../contract.ts";
import { rowsOf } from "./carried.ts";
import { ASSISTANT_LIMITS, RUN_KIND } from "./declare.ts";
import { goesAlong, jobFor } from "./jobs.ts";
import { aiMayHave, factsOf, isOldRow, mayStillHave, wordsOfRows } from "./read.ts";
import { answersOf, kindOf, type Run, runKept, usesOf } from "./runs.ts";
import type { State } from "./state.ts";

/** Why something is not started, with what was wrong. */
export type Refused = { readonly code: C.StartCode; readonly facts?: readonly RefusalFact[] };
/** What is asked for, as it is judged. */
export type Judged = {
  readonly openedBy: RunOpenedBy;
  readonly part: AiPart;
  readonly uses: readonly ToolUse[];
  readonly over: RunContext;
  readonly bounds: Bounds;
  /** What is asked, with only those turns of what was said before that may be told. */
  readonly asked: AskedFor;
  /** What it is asked as through the exchange, or `null`. */
  readonly job: JobName | null;
  readonly leavesOut: number;
  readonly step: Id<string> | null;
  readonly refused: Refused | null;
};

const size = (words: string) => [...words].length;
const fact = (name: string, value: string | number): RefusalFact => ({ name, value });

/** The words of what is asked, each with its field and whether it may be blank. */
function wordsIn(asked: AskedFor): readonly { field: string; words: string; mayBeBlank: boolean }[] {
  switch (asked.is) {
    case "ask":
    case "explain":
      return [{ field: "words", words: asked.words, mayBeBlank: false }];
    case "pursue":
      return asked.words === null ? [] : [{ field: "words", words: asked.words, mayBeBlank: false }];
    case "draft":
      return [
        { field: "typed", words: asked.typed, mayBeBlank: asked.wants !== null },
        ...(asked.wants === null ? [] : [{ field: "wants", words: asked.wants, mayBeBlank: false }]),
      ];
    default:
      return [];
  }
}
function wordsWrong(asked: AskedFor): Refused | null {
  const before = "before" in asked ? asked.before : [];
  for (const { field, words, mayBeBlank } of wordsIn(asked)) {
    const wrong =
      size(words) > ASSISTANT_LIMITS.words
        ? [fact("size", size(words)), fact("bound", ASSISTANT_LIMITS.words)]
        : (mayBeBlank || /[^\s\p{Cc}\p{Cf}]/u.test(words)) && frontMatterCarries(words)
          ? null
          : [];
    if (wrong !== null) return { code: "words_malformed", facts: [fact("field", field), ...wrong] };
  }
  const many = Math.max(0, ...before.map(({ quotes = [] }) => quotes.length));
  if (many > ASSISTANT_LIMITS.quotes)
    return {
      code: "words_malformed",
      facts: [fact("field", "before"), fact("size", many), fact("bound", ASSISTANT_LIMITS.quotes)],
    };
  const told = before.flatMap(({ words, quotes = [] }) => [
    words,
    ...quotes.flatMap(({ document, quote }) => [document, quote]),
  ]);
  const said = told.reduce((sum, words) => sum + size(words), 0);
  if (said > ASSISTANT_LIMITS.before)
    return {
      code: "words_malformed",
      facts: [fact("field", "before"), fact("size", said), fact("bound", ASSISTANT_LIMITS.before)],
    };
  // What was said before has the line breaks of a page that it quotes, or of a draft in parts. It stands in no record, so only half a
  // sign, which can't be kept as it is, is refused.
  return told.every((words) => !/\p{Surrogate}/u.test(words))
    ? null
    : { code: "words_malformed", facts: [fact("field", "before")] };
}

/** What a run of a part may do of each thing: as asked, and else as is usual. */
// canon:weerrh — A run is bounded, and its bounds are recorded as allowed and consumed
export function boundsOf(
  part: AiPart,
  asked: Partial<Bounds> | null,
  job: JobName | null = null,
): { bounds: Bounds; refused: Refused | null } {
  const { usual, most } = job === null ? PART_BOUNDS[part] : EXCHANGE_BOUNDS;
  const bounds = { ...usual, ...asked };
  const wrong = BOUNDS.find(
    (bound) => !Number.isSafeInteger(bounds[bound]) || bounds[bound] < 0 || bounds[bound] > most[bound],
  );
  if (wrong === undefined) return { bounds, refused: null };
  return {
    bounds: usual,
    refused: { code: "bounds_malformed", facts: [{ name: "bound_of", code: wrong }, fact("most", most[wrong])] },
  };
}
/** How many of a run's steps ask its AI, where every pass it is allowed is made. */
export function stepsOf(part: AiPart, { passes }: Pick<Bounds, "passes">): number {
  let steps = 0;
  let at: Place = { did: null, pass: 1 };
  for (;;) {
    const next = nextStep(part, at, at.did === null ? null : "done");
    if ("end" in next || next.pass > passes) return steps;
    if (next.step !== "send") steps += 1;
    at = { did: next.step, pass: next.pass };
  }
}

/** The turns that may be told to a run's AI: of a run of the same member's, over the same thing or over no project,
 *  whose project is not kept from AI, and of which this one may have all that it is recorded to have read, or to be over.
 *  Judged as things stand, so each step asks it anew. */
// canon:hjk254 — The assistant never reads material under a keep-away limit
// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
export function tellable(
  state: State,
  ctx: CallContext,
  run: Pick<Run, "member" | "project" | "over">,
  before: readonly SaidBefore[],
): readonly SaidBefore[] {
  const may = new Map<string, boolean>();
  const judge = (id: string): boolean => {
    const said = runKept(state, id);
    if (said === null || said.member === null || said.member !== run.member) return false;
    if (said.project !== null && said.project !== run.project) return false;
    if (said.project !== null && !state.given.materialForAi([said.project]).ok) return false;
    // Of one that came with a team's copy put back nobody can say what it read, and none of its answers came along.
    if (answersOf(state, said).length === 0) return false;
    const rows = rowsOf(state, run, said, null);
    if (rows.some(isOldRow(state))) return false;
    const of = wordsOfRows(rows);
    return mayStillHave(state, ctx, run, [of])(of);
  };
  return before.filter(({ run: id }) => {
    const known = may.get(id) ?? judge(id);
    may.set(id, known);
    return known;
  });
}

/** Whether the call may ask for a run over that: it sees it, and has joined it where it is a project; and a question is
 *  one that a run over it could read. */
// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
export function overWrong(state: State, ctx: CallContext, over: RunContext): Refused | null {
  if (over.kind === "record") return null;
  if (over.kind === "question") {
    const question = questionOf(state.given.inquiries, ctx, over.item);
    if (!question.ok) return { code: "subject_absent" };
    return question.value.limitedTo === null ? null : { code: "context_absent" };
  }
  const position = state.given.position(ctx, over.item);
  if (position === "joined" || position === "owner") return null;
  return { code: position === null ? "subject_absent" : "not_joined_participant" };
}

/** Whether a run over that could read a thing its member sees: a document by what may be told an AI; a question or a
 *  project's work by whose it is; and anything by the projects it, or what it is about, is limited to. */
// canon:hjk254 — The assistant never reads material under a keep-away limit
export function runMayRead(state: State, ctx: CallContext, over: RunContext, thing: Id<string>): boolean {
  if (over.kind !== "record" && thing === over.item) return true;
  const project = over.kind === "project" ? over.item : null;
  const { given } = state;
  if (factsOf(state, [thing])[0] != null) return aiMayHave(state, { project }, [thing]).has(thing);
  const within = (limitedTo: readonly Id<string>[]) =>
    (limitedTo.length === 0 || (project !== null && limitedTo.includes(project))) && given.materialForAi(limitedTo).ok;
  const question = questionOf(given.inquiries, ctx, thing);
  if (question.ok) return within(question.value.limitedTo ?? []);
  const letIn = gate(given.stances, ctx, thing);
  const concerned = letIn.ok ? { project: letIn.value.project, limitedTo: [] } : given.concerns(ctx, thing);
  if (concerned === null) return true;
  return concerned.project === null ? within(concerned.limitedTo) : within([concerned.project]);
}

/** Whether what is asked about is held, seen by the call, and what a run over that could read. */
function aboutWrong(state: State, ctx: CallContext, over: RunContext, asked: AskedFor): Refused | null {
  const ABSENT = { code: "subject_absent" } as const;
  const seen = (thing: string) => thingsSeen(state.given.stances, ctx, [thing as Id<string>])[0] === "seen";
  const readable = (thing: string) => seen(thing) && runMayRead(state, ctx, over, thing as Id<string>);
  switch (asked.is) {
    case "explain":
      return readable(asked.what) ? null : ABSENT;
    case "read":
    case "note": {
      if (asked.is === "note" && (over.kind !== "question" || asked.question !== over.item))
        return { code: "asked_elsewhere" };
      const document = asked.document as Id<string>;
      return factsOf(state, [document])[0] != null && readable(document) ? null : ABSENT;
    }
    case "suggest":
      return (over.kind !== "record" && asked.about === over.item) || readable(asked.about) ? null : ABSENT;
    case "step": {
      const step = stepOf(state.given.steps, ctx, asked.step);
      if (!step.ok) return ABSENT;
      const { place, state: stands } = step.value;
      const serves =
        place.on !== "project" && over.kind === "question" && place.questions.some((one) => one === over.item);
      if (!serves) return { code: "asked_elsewhere" };
      if (stands === "under_way") return { code: "step_under_way" };
      return state.given.contribute(ctx) ? null : { code: "capability_missing" };
    }
    default:
      return null;
  }
}

/** The part that something asked for is, but for a request, whose run is opened as it is handed over. */
// canon:dfk3b4 — Whether a draft is a justification is decided by the field it is for, not by the kind of draft
// canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
function partOf(state: State, asked: Exclude<AskedFor, { readonly is: "request" }>): AiPart | null {
  if (asked.is !== "draft") return ASKED_PARTS[asked.is];
  const { op, field } = asked.field;
  const given = state.given.drafts.find(
    (one) => one.field === field && describeOp(one.op as Parameters<typeof describeOp>[0]).name === op,
  );
  return given?.part ?? null;
}

/** What it is asked over, as it was named; `null` where an item is lacking or is named for the record. */
function overOf({ kind, item }: C.AssistantAsked["over"]): RunContext | null {
  if (kind === "record") return item === null ? { kind } : null;
  return item === null ? null : ({ kind, item } as RunContext);
}

/** Judges what a member asks for, everything but who pays for it and how many runs they have open. It keeps nothing. */
export function judged(
  state: State,
  ctx: CallContext,
  {
    over: named,
    asked,
    bounds: wanted,
    remakes,
  }: C.AssistantAsked & { readonly asked: Exclude<AskedFor, { is: "request" }> },
): Judged {
  const openedBy = asked.is;
  const part = partOf(state, asked);
  const over = overOf(named) ?? { kind: "record" };
  const run = { openedBy, part: part ?? "draft", member: ctx.caller } as const;
  const project = over.kind === "project" ? over.item : null;
  const before = "before" in asked ? asked.before : [];
  const told = tellable(state, ctx, { member: ctx.caller, project, over }, before);
  const job = jobFor(state, asked, told);
  const kept = goesAlong(job, told);
  const { bounds, refused } = boundsOf(part ?? "draft", wanted, job);
  const remade = () => {
    if (remakes === null) return null;
    if (over.kind === "record")
      return { code: runKept(state, remakes)?.member === ctx.caller ? "remade_elsewhere" : "remade_unknown" } as const;
    const answered = judgeRemake(state.given.bias, ctx, {
      kind: RUN_KIND,
      id: null,
      over: over.item,
      project,
      remakes,
    });
    return answered.ok ? null : { code: answered.code };
  };
  return {
    openedBy,
    part: run.part,
    uses: usesOf(state, run),
    over,
    bounds,
    asked: "before" in asked ? { ...asked, before: kept } : asked,
    job,
    leavesOut: before.length - kept.length,
    step: asked.is === "step" ? (asked.step as Id<string>) : null,
    refused:
      wordsWrong(asked) ??
      (part === null ? { code: "field_not_drafted" } : null) ??
      (overOf(named) === null || !kindOf(run).over.includes(over.kind) ? { code: "asked_elsewhere" } : null) ??
      overWrong(state, ctx, over) ??
      aboutWrong(state, ctx, over, asked) ??
      refused ??
      remade(),
  };
}
