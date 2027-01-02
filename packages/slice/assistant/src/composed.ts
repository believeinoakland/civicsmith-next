// What a step's AI is asked to answer, and what is made of its answer: how it understood what was asked, what it means
// to look for, what it noted, and what it wrote or would propose. Code judges each by what the run read, before
// anything of it is kept to be shown or sent.
// canon:86ma6q — A run checks its own work before proposing, with the system's own checks
import type { StepCame } from "@civicsmith/fleet-agent";
import { readPublicAddress } from "@civicsmith/intake-fetch";
import { declareIdKind, type JsonValue, parseAnnotationId, parseId, sha256 } from "@civicsmith/kernel-grammar";
import { type CallContext, describeOp } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { newDraftId } from "@civicsmith/kernel-work";
import {
  answerForm,
  type CheckedAgainst,
  checkAnswer,
  checkJoiningWords,
  checkProposed,
  type ReadInRun,
  type RunResult,
  type SuggestedWhy,
  sentenceAround,
} from "@civicsmith/slice-answer-check";
import { addressStands } from "@civicsmith/slice-run-web";
import { exchanged } from "./exchange.ts";
import { FINDS_FORM, findsIn, keepFinds } from "./finds.ts";
import { mayStillHave, readingsOf, restsOf } from "./read.ts";
import type { Run, Work } from "./runs.ts";
import { runIn, type State } from "./state.ts";
import { DRAFT, PROPOSAL, USED } from "./tables.ts";
import { type Proposing, proposes, receives, toldAs, toolNamed, toolsOf } from "./tools.ts";
import { asText, isObject, type Json, written } from "./values.ts";
import { allWordsOf, askedOf, dropWords, putWords, typedIn, wordsOf } from "./words.ts";

export type AtWork = Run & { readonly run: NonNullable<Run["run"]>; readonly work: Work };
type Shape = { readonly [part: string]: JsonValue };

/** What a run comes to, by what opened it. One that finds or raises things proposes them; one that is asked something,
 *  or reads for a standing question, answers. */
export const resultOf = ({ openedBy }: Pick<Run, "openedBy">): RunResult["is"] => {
  switch (openedBy) {
    case "ask":
    case "explain":
    case "suggest":
    case "standing":
      return "answer";
    case "draft":
    case "note":
    case "interview":
      return openedBy;
    default:
      return "proposed";
  }
};

// ---- the form of an answer ----

const text = { type: "string" } as const;
const object = (properties: Shape): JsonValue => ({
  type: "object",
  properties,
  required: Object.keys(properties),
  additionalProperties: false,
});
const proposingOf = (state: State, run: Run): readonly Proposing[] => toolsOf(state, run).filter(proposes);
/** Each thing a run may propose, by the tool that takes it. Where its shape leaves a field out, which no provider holds
 *  an AI to, it is asked for as text that holds it as JSON. */
function proposalForm(tools: readonly Proposing[]): JsonValue {
  const each = tools.map(toldAs).map(({ name, purpose, takes, whole }) => ({
    ...(object({
      tool: { type: "string", enum: [name] },
      takes: whole ? takes : { type: "string", description: `As JSON: ${written(takes)}` },
    }) as Shape),
    description: purpose,
  }));
  return { type: "array", items: { anyOf: each } };
}
/** Whether a step is the first of its run, whose answer says how what was asked was understood. */
const isFirst = ({ did, pass }: Work) => did === null && pass === 1;
export function formOf(state: State, run: AtWork): JsonValue {
  const { stepName, pass } = run.work;
  const understood = isFirst(run.work) || (stepName === "plan" && pass === 1) ? { understood: text } : {};
  if (stepName === "plan") return object({ ...understood, looks: { type: "array", items: text } });
  if (stepName === "look") return object({ ...understood, notes: text });
  const form = answerForm(resultOf(run)) as Shape;
  // Once a bound was spent nothing more is proposed, so nothing is asked for.
  const tools = run.work.short === null ? proposingOf(state, run) : [];
  return object({
    ...understood,
    ...(form.properties as Shape),
    ...(tools.length === 0 ? {} : { proposals: proposalForm(tools) }),
    ...(run.openedBy === "exploring" ? { finds: FINDS_FORM } : {}),
  });
}

// ---- what it is checked against ----

/** What the run read toward the answer it works at, as the check goes by it: what of it its AI may still have. */
export function readSoFar(state: State, ctx: CallContext, run: AtWork): readonly ReadInRun[] {
  const { answer } = run.work;
  const rests = restsOf(state, run, answer, "read");
  const has = mayStillHave(state, ctx, run, [...rests.values()]);
  return readingsOf(state, run, answer, (use) => {
    const of = rests.get(use);
    return of === undefined || (!of.old && has(of));
  });
}

/** Why an address its AI names is only suggested to the member; `null` for one the run found or they gave. */
// canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
function suggestedWhy(state: State, ctx: CallContext, run: AtWork, address: string): SuggestedWhy | null {
  const read = readPublicAddress(address);
  if (!read.ok) return null;
  const stands = addressStands(state.given.web, ctx, run.run, read.value);
  if (stands === null || stands.is === "found" || stands.is === "member") return null;
  return stands.is === "in_confidence" || stands.is === "varied_spent" ? stands.is : "composed";
}

type Text = { readonly words: string; readonly field: string };
/** Every text in what is proposed, however short, with the names of the fields it stands in, each within the one before. */
const textsIn = (value: JsonValue, field = ""): readonly Text[] =>
  typeof value === "string"
    ? [{ words: value, field }]
    : Array.isArray(value)
      ? value.flatMap((one) => textsIn(one, field))
      : isObject(value)
        ? Object.entries(value as Shape).flatMap(([name, one]) => textsIn(one as JsonValue, `${field}.${name}`))
        : [];

/** The codes that a tool's form lists, any of which its owner gave the AI to say. */
const codesIn = (form: unknown): readonly unknown[] =>
  Array.isArray(form)
    ? form.flatMap(codesIn)
    : isObject(form)
      ? [...(Array.isArray(form.enum) ? form.enum : []), form.const, ...Object.values(form).flatMap(codesIn)]
      : [];
/** What a single word can't be judged by: an id, a date, a figure, an address or a name rests on nothing by itself, and
 *  is of no language. What it says of anybody, and that it is a telephone number, it can. */
const NOT_OF_ONE_WORD: ReadonlySet<ReturnType<typeof checkProposed>[number]> = new Set([
  "rests_on_nothing",
  "language_unlisted",
  "figure_not_read",
  "address_apart",
]);
/** Whether a text is, whole, an id by its form: a file's digest, one that `kernel/work` draws, or one of the record's. */
function isIdByForm(words: string): boolean {
  if (/^(?:(?:work|proposal|draft)-[0-9a-f]{32}|[0-9a-f]{64})$/u.test(words)) return true;
  if (parseAnnotationId(words).ok) return true;
  const prefix = words.slice(0, words.indexOf("-"));
  return [false, true].some((slugged) => {
    const kind = declareIdKind(prefix, "opaque", "sequential", slugged);
    return kind.ok && parseId(kind.value, words).ok;
  });
}
/** Whether a value has a text, whole and letter for letter; never a stretch within one, where anybody may have written it. */
const hasWhole = (value: JsonValue, words: string): boolean =>
  typeof value === "string"
    ? value === words
    : value !== null && typeof value === "object" && Object.values(value).some((one) => hasWhole(one, words));

/** Why what is proposed may not be, each text of it judged by itself, and, where words given as a document's own are less
 *  than what it says there, the whole that they were taken from, by which the AI gives them again. `handed` is what came
 *  with the work, for the op that receives it. By chance the digits of an id may read as a telephone number. So that is
 *  asked neither of `request`, the id that `takesOf` put in the field of that name, nor of any other that stands whole in
 *  what the run read or was `given`: the rest is the AI's own, whatever it looks like. */
// canon:86ma6q — A run checks its own work before proposing, with the system's own checks
function wrongIn(
  takes: JsonValue,
  tool: Proposing,
  against: CheckedAgainst,
  { handed, request, given: had }: Handed,
): { readonly why: readonly string[]; readonly reads: readonly string[] } {
  const codes = new Set(codesIn(toldAs(tool).takes));
  const { quotes = [], repeats = [], cells = [], named = [] } = tool.proposes;
  const isIn = (fields: readonly string[], field: string) => fields.some((name) => field.endsWith(`.${name}`));
  const given = { ...against, read: [...against.read, { documents: [], own: null, answered: handed, looked: null }] };
  const isOurs = ({ words, field }: Text) => field === ".request" && words === request;
  const texts = textsIn(takes).filter((one) => one.words.trim() !== "" && !codes.has(one.words) && !isOurs(one));
  // A cell is told by those beside it, so all of a table are judged together.
  const table = texts.filter(({ field }) => isIn(cells, field)).map(({ words }) => ({ cell: words }));
  const isHeld = (words: string): boolean =>
    isIdByForm(words) &&
    (had.some((one) => hasWhole(one, words)) ||
      against.read.some((one) => one.documents.some((id) => id === words) || hasWhole(one.answered, words)));
  const reads = new Set<string>();
  const wrong = texts
    .filter(({ field }) => !isIn(cells, field))
    .flatMap(({ words, field }) => {
      const judged = (): ReturnType<typeof checkProposed> => {
        if (isIn(quotes, field)) return checkProposed([{ quote: words }], against);
        if (isIn(repeats, field)) return checkProposed([{ repeats: words }], given);
        if (isIn(named, field)) return checkProposed([{ name: words }], against);
        const why = checkProposed([words], against);
        return /\S\s+\S/u.test(words.trim()) ? why : why.filter((one) => !NOT_OF_ONE_WORD.has(one));
      };
      const why = judged();
      const whole = isIn(quotes, field) && why.includes("rests_on_nothing") ? sentenceAround(words, against) : null;
      if (whole !== null) reads.add(whole);
      return why.includes("contact_given") && isHeld(words) ? why.filter((one) => one !== "contact_given") : why;
    });
  return { why: [...new Set([...wrong, ...checkProposed(table, against)])], reads: [...reads] };
}
/** What a run was handed: what its request asked, for the op that receives it, and its id; and all that it was given to
 *  begin with. */
type Handed = {
  readonly handed: JsonValue | null;
  readonly request: string | null;
  readonly given: readonly JsonValue[];
};

// ---- what is made of an answer ----

/** How a step came out, and what is written of it in the transaction that moves the run on. */
export type Came = { readonly came: StepCame; readonly writes: (tx: Transaction) => void };
const nothing = () => undefined;
const UNREADABLE: Came = { came: "unreadable", writes: nothing };

/** What was read in this pass that no earlier pass had. */
function foundNew(state: State, run: AtWork): boolean {
  const { answer, pass } = run.work;
  const passes = new Map(
    state
      .rows(sql`SELECT id, pass, op FROM ${USED} WHERE n = ${run.n} AND answer = ${answer} AND state = 'answered'`)
      .map((row) => [asText(row.id), { pass: Number(row.pass), op: asText(row.op) }]),
  );
  const before = new Set<string>();
  const now: string[] = [];
  for (const { id, value } of allWordsOf(state, run, answer, "used")) {
    const used = passes.get(id);
    if (used === undefined) continue;
    const what = written([used.op, value.answer]);
    if (used.pass < pass) before.add(what);
    else now.push(what);
  }
  return now.some((what) => !before.has(what));
}

/** What an AI understood it was asked, kept where the check lets it be shown. */
// canon:gzmswj — A member sees the assistant's progress as it happens, and its answer only after the system's check
function understands(state: State, ctx: CallContext, run: AtWork, said: unknown): ((tx: Transaction) => void) | null {
  if (said === undefined) return nothing;
  if (typeof said !== "string") return null;
  const asked = typedIn(askedOf(state, run, run.work.answer)?.asked ?? null);
  const withheld = checkJoiningWords(said, { read: readSoFar(state, ctx, run), asked, accuses: state.given.accuses });
  return said.trim() === "" || withheld !== null
    ? nothing
    : (tx) => putWords(tx, run, run.work.answer, "understood", said);
}

/** Judges what a step's AI answered. `notes` and a plan go to the later steps of the run and to nobody else. */
export function comesOf(state: State, ctx: CallContext, run: AtWork, given: JsonValue | null, cut: boolean): Came {
  // Of an exchange each reply is read there, one that was cut off or is empty too.
  if (run.work.job !== null) return exchanged(state, ctx, run, given, cut);
  if (cut) return { ...UNREADABLE, came: "cut_off" };
  if (!isObject(given)) return UNREADABLE;
  const { understood, ...answer } = given as Shape;
  const understanding = understands(state, ctx, run, understood);
  if (understanding === null) return UNREADABLE;
  const { stepName, pass, step } = run.work;
  const keeps =
    (says: JsonValue, more: (tx: Transaction) => void = nothing) =>
    (tx: Transaction) => {
      understanding(tx);
      if (stepName !== null) putWords(tx, run, run.work.answer, "answered", { step: stepName, says }, step ?? "");
      more(tx);
    };
  if (stepName === "plan") {
    const { looks } = answer;
    if (!Array.isArray(looks) || !looks.every((one) => typeof one === "string")) return UNREADABLE;
    return { came: pass > 1 && looks.length === 0 ? "nothing_new" : "done", writes: keeps(looks) };
  }
  if (stepName === "look") {
    if (typeof answer.notes !== "string") return UNREADABLE;
    return { came: pass > 1 && !foundNew(state, run) ? "nothing_new" : "done", writes: keeps(answer.notes) };
  }
  return composed(state, ctx, run, answer, keeps);
}

type Sent = { readonly tool: string; readonly takes: Json };
/** What an AI would propose, each judged by the words that are its own; a request it says it answers is the one the run
 *  was handed, or none. */
function proposalsIn(state: State, run: AtWork, given: JsonValue | undefined, against: CheckedAgainst) {
  if (given === undefined) return { pass: [] as readonly Sent[], failed: [] as readonly Json[] };
  if (!Array.isArray(given)) return null;
  const tools = proposingOf(state, run);
  const pass: Sent[] = [];
  const failed: Json[] = [];
  const began = askedOf(state, run, run.work.answer);
  const request = isObject(began?.given) ? (began.given as Shape) : {};
  const ask = request.ask ?? null;
  const asked = began?.asked ?? null;
  // The id of its request it isn't to write at all.
  const had = [ask, request.subject ?? null, run.over, asked?.is === "request" ? null : asked] as readonly JsonValue[];
  for (const one of given as readonly JsonValue[]) {
    if (!isObject(one) || typeof one.tool !== "string") return null;
    const tool = toolNamed(tools, one.tool) as Proposing | null;
    const takes = tool === null ? null : takesOf(state, run, tool, one.tool, one.takes as JsonValue);
    if (tool === null || takes === null) return null;
    const handed = receives(state, run, one.tool) ? ask : null;
    const { why, reads } = wrongIn(takes, tool, against, { handed, request: run.request, given: had });
    if (why.length === 0) pass.push({ tool: one.tool, takes });
    else failed.push({ tool: one.tool, takes, why, ...(reads.length === 0 ? {} : { reads }) });
  }
  return { pass, failed };
}
/** What a tool is to take, by what the AI gave: which request it answers, what that asked for, which project it is of and
 *  which AI proposes it are the run's own to say, whatever the AI does. */
// canon:y8tgfr — An AI step names its function and version, and text an AI cleaned is a further derivation, never a transcription
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
function takesOf(
  state: State,
  run: AtWork,
  { proposes: { ofProject, byAi, ofAsk } }: Proposing,
  tool: string,
  given: JsonValue | undefined,
): Json | null {
  let takes: unknown = given;
  if (typeof given === "string")
    try {
      takes = JSON.parse(given);
    } catch {
      return null;
    }
  if (!isObject(takes)) return null;
  const request = "request" in takes ? { request: receives(state, run, tool) ? run.request : null } : {};
  const { asks } = run.work;
  const sent = { ...(takes as Shape), ...request };
  const own = byAi === undefined || asks === null ? sent : byAi(sent, { function: asks.named, version: asks.ai.model });
  const placed = ofProject === null ? own : ofProject(own, run.project);
  if (ofAsk === undefined || !receives(state, run, tool)) return placed as Json;
  // What was handed over stands with the first answer, for as long as the run goes on.
  const handed = askedOf(state, run, 1)?.given ?? null;
  return isObject(handed) ? (ofAsk(placed, (handed.ask ?? null) as JsonValue) as Json) : null;
}

/** Judges what was written: once by whoever wrote it, who is told what failed and why, and then as it stands. */
function composed(
  state: State,
  ctx: CallContext,
  run: AtWork,
  { proposals: raised, finds: found, ...answer }: Shape,
  keeps: (says: JsonValue, more: (tx: Transaction) => void) => Came["writes"],
): Came {
  const { given } = state;
  const { stepName, work } = { stepName: run.work.stepName, work: run.work };
  const against: CheckedAgainst = {
    read: readSoFar(state, ctx, run),
    asked: typedIn(askedOf(state, run, work.answer)?.asked ?? null),
    offers: given.offers.map((op) => describeOp(op).name),
    suggests: (address) => suggestedWhy(state, ctx, run, address),
    contacts: given.contacts,
    accuses: given.accuses,
    draft: () => newDraftId(given.randomness),
  };
  const checked = checkAnswer(resultOf(run), answer, against);
  const proposing = proposalsIn(state, run, raised, against);
  const finds = findsIn(state, run, found, against);
  if (!checked.ok || proposing === null || finds === null) return UNREADABLE;
  const { failed } = checked.value;
  const all = [...failed, ...proposing.failed, ...finds.failed] as readonly Json[];
  const says = {
    ...answer,
    ...(raised === undefined ? {} : { proposals: raised }),
    ...(found === undefined ? {} : { finds: found }),
  };
  const writes = keeps(says, (tx) => {
    keepFinds(state, tx, run, finds.pass);
    putWords(tx, run, work.answer, "result", joined(wordsOf(state, run, work.answer, "result"), checked.value.result));
    // What passed goes out in the step after, unless what is mended takes its place.
    dropUnsent(state, tx, run);
    proposing.pass.forEach((sent, at) => void putWords(tx, run, work.answer, "sent", sent, `${work.step}-${at}`));
    putWords(tx, run, work.answer, "sent_back", { failed: all as Json, held: proposing.failed.length });
  });
  return { came: stepName === "compose" && all.length > 0 ? "sent_back" : "done", writes };
}
/** A later pass of a run that proposes adds to what the earlier came to; any other result takes the place of the one
 *  before. */
function joined(before: RunResult | null, now: RunResult): RunResult {
  if (before === null || before.is !== "proposed" || now.is !== "proposed") return now;
  const known = new Set(before.suggests.map(({ address }) => address));
  return {
    ...now,
    withheld: [...new Set([...before.withheld, ...now.withheld])],
    suggests: [...before.suggests, ...now.suggests.filter(({ address }) => !known.has(address))],
    heldBack: (before.heldBack ?? 0) + (now.heldBack ?? 0),
  };
}
/** Adds to how many of what a run would propose were held back. */
export function holdsBack(state: State, tx: Transaction, run: Pick<Run, "n" | "project">, answer: number, by: number) {
  const result = wordsOf(state, run, answer, "result");
  if (by > 0 && result?.is === "proposed")
    putWords(tx, run, answer, "result", { ...result, heldBack: (result.heldBack ?? 0) + by });
}
/** Has what the check last held back count, once nothing more is to be mended. */
export function settlesCheck(state: State, tx: Transaction, run: Pick<Run, "n" | "project">, answer: number) {
  holdsBack(state, tx, run, answer, wordsOf(state, run, answer, "sent_back")?.held ?? 0);
  dropWords(tx, run, answer, "sent_back");
}
/** What passed the check and never went out goes with what it was written from. */
export function dropUnsent(state: State, tx: Transaction, run: AtWork) {
  const went = new Set(state.rows(sql`SELECT id FROM ${PROPOSAL} WHERE n = ${run.n}`).map(({ id }) => asText(id)));
  for (const { id } of allWordsOf(state, run, run.work.answer, "sent"))
    if (!went.has(id)) dropWords(tx, run, run.work.answer, "sent", id);
}

/** Keeps that drafts were made, as an answer that holds some ends, with a digest of the words of each. */
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
export function keepDrafts(state: State, tx: Transaction, run: AtWork, result: RunResult | null) {
  const { asked } = askedOf(state, run, run.work.answer) ?? { asked: null };
  const made = result?.is === "draft" ? result.framings : result?.is === "interview" ? result.answers : [];
  const field = asked?.is === "draft" ? asked.field : null;
  if (run.member === null) return;
  for (const { draft, words } of made)
    runIn(
      tx,
      sql`INSERT INTO ${DRAFT} (draft, n, project, at, member, op, field, words) VALUES (${draft}, ${run.n}, ${run.project}, ${state.instant()}, ${run.member}, ${field?.op ?? null}, ${field?.field ?? null}, ${sha256(words)}) ON CONFLICT (draft) DO NOTHING`,
    );
}
