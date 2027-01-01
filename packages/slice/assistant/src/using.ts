// One use of a tool, by the worker's id for it: counted, asked at the door under the run's own bearer, and what it
// answered kept with the run, since the check is made against that and nothing else (rule: what counts to a bound).
import type { Desk, Held } from "@civicsmith/fleet-agent";
import { readPublicAddress, type SourcePlace } from "@civicsmith/intake-fetch";
import type { CaptureRequest } from "@civicsmith/intake-gathering";
import type { Id, Instant, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { ReadInRun } from "@civicsmith/slice-answer-check";
import type { LookGiven } from "@civicsmith/slice-looks";
import type { MembersOnlyUncounted, ToolGiven, WordsOf } from "@civicsmith/slice-run-kinds";
import { sentByRun, showDocument, tryAddress } from "@civicsmith/slice-run-web";
import { hasCapture, keepCapture } from "./captures.ts";
import { keepTold, mayHaveTold, noting, type ToldOf } from "./carried.ts";
import type { AtWork } from "./composed.ts";
import { comes, enters, stillAt } from "./entering.ts";
import { directedAt, openingAt } from "./openings.ts";
import { carryOn, owe } from "./owed.ts";
import { isOld, mayStillHave, rest } from "./read.ts";
import { leftOf, spend } from "./spent.ts";
import { once, runIn, type State } from "./state.ts";
import { USED, WORK } from "./tables.ts";
import { countsTo, nameOfOp, proposes, SEARCHES, toolNamed, toolsOf } from "./tools.ts";
import { accept, asText, fields, isObject, type Json, refuse, text, written } from "./values.ts";
import { allWordsOf, putWords, wordsOf } from "./words.ts";

const HALT = { halt: true } as const;
type DoorAnswer = Outcome<JsonValue, string, object>;

/** What is said back to an AI: what the op answered, or its refusal by its code, with all it told. */
// canon:6bge7t — Every refusal the assistant relays carries the system's named code and a prepared translation
const saidOf = (answered: DoorAnswer): string => {
  if (answered.ok) return written(answered.value);
  const { ok: _, code, ...told } = answered;
  return written({ refused: code, ...told });
};
/** The refusals by which nobody was asked anything: a parser's, admission's, the gate's, or an address that may not be
 *  tried. What they refused is given back to its bound; what the web itself refused or failed is not. */
const NOBODY_ASKED: ReadonlySet<string> = new Set([
  "arguments_malformed",
  "door_malformed",
  "op_unknown",
  "op_unprovided",
  "admission_unready",
  "class_refused",
  "assistant_fenced",
  "session_required",
  "assistant_gate_unready",
  "assistant_gate_refused",
  "address_composed",
  "varied_spent",
  "address_undirected",
  "address_in_confidence",
  "words_too_long",
]);

/** The tools a step is given to look with: the system's search among them only where the AI is to use none of its own. */
export const looksWith = (state: State, run: AtWork): readonly ToolGiven[] =>
  run.work.stepName !== "look"
    ? []
    : toolsOf(state, run).filter(
        (tool) => !proposes(tool) && (nameOfOp(tool.op) !== SEARCHES || run.work.asks?.searches === "system"),
      );

/** What a use brought, before it is kept. */
type Brought = {
  readonly answered: DoorAnswer;
  readonly given: boolean;
  readonly of: (WordsOf & { readonly read: Instant }) | null;
  readonly own: ReadInRun["own"];
  readonly look: LookGiven | null;
  readonly capture: CaptureRequest | null;
};
const NONE = { given: false, of: null, own: null, look: null, capture: null } as const;
const backWith = (code: string): Brought => ({ ...NONE, answered: { ok: false, code }, given: true });

/** Uses a tool once by the worker's id for it: asked while it is under way, it is answered as that is. */
export const use = (
  state: State,
  held: Held,
  step: string,
  call: Parameters<Desk["use"]>[2],
): ReturnType<Desk["use"]> =>
  once(state, `use ${held.run} ${held.segment} ${call.id}`, () => usesOnce(state, held, step, call));
async function usesOnce(
  state: State,
  held: Held,
  step: string,
  call: Parameters<Desk["use"]>[2],
): ReturnType<Desk["use"]> {
  // What an AI asks for may tell of what it was given, so it is asked first whether it may still have that.
  const entered = await enters(state, held, step, true);
  if (entered === null) return HALT;
  const { ctx, run } = entered;
  const before = usedAs(state, run, call.id);
  if (before !== null && before !== "asked") return { said: before };
  const tool = toolNamed(looksWith(state, run), call.tool);
  if (tool === null) return { said: saidOf({ ok: false, code: "op_not_for_part" }) };
  if (call.takes === null) return { said: saidOf({ ok: false, code: "arguments_malformed" }) };
  if (before === null) {
    const counted = counts(state, ctx, held, run, tool, call, "look");
    if (!counted.ok) return HALT;
    if (!counted.value) return { said: saidOf({ ok: false, code: "bound_spent" }) };
  }
  // What it sends is told as sent before it goes, so that nothing it wrote is taken for found by what comes back.
  sentByRun(state.given.web, run.run, written(call.takes));
  return noting(state, run.run, async (told) => {
    const brought =
      tool.use === "capture"
        ? await captures(state, ctx, held, run, tool, call)
        : await reads(state, ctx, held, run, tool, call.takes, told);
    if (brought === null) return HALT;
    return (await kept(state, ctx, held, run, tool, call, brought, told)) ?? HALT;
  });
}
/** Counts a use before it goes to the door, where its bounds bear it: `false` where one is spent, for which the run ends once
 *  what is made of all that it has is checked and shown. `gone`: the run is at that step no more. */
export const counts = (
  state: State,
  ctx: CallContext,
  held: Held,
  run: AtWork,
  tool: ToolGiven,
  call: Pick<Parameters<Desk["use"]>[2], "id" | "tool">,
  at: "look" | "compose",
): Outcome<boolean, "gone"> =>
  state.transact(ctx, (tx): Outcome<boolean, "gone"> => {
    const { answer, pass, step } = run.work;
    const now = stillAt(state, held, step);
    if (now === null) return refuse("gone");
    const bound = countsTo(tool.use);
    const spent = [bound, ...(tool.use === "read" ? (["pages"] as const) : [])].find(
      (one) => leftOf(state, now)[one] <= 0,
    );
    if (spent !== undefined) {
      const short = { bound: spent, at, answer };
      runIn(tx, sql`UPDATE ${WORK} SET short = coalesce(short, ${written(short)}) WHERE n = ${run.n}`);
      return accept(false);
    }
    runIn(
      tx,
      sql`INSERT INTO ${USED} (n, answer, id, project, step, pass, op, use, state, pages, at) VALUES (${run.n}, ${answer}, ${call.id}, ${run.project}, ${step}, ${pass}, ${call.tool}, ${tool.use}, 'asked', 0, ${state.instant()})`,
    );
    spend(tx, run, answer, bound, 1);
    return accept(true);
  });
/** What was said of a use before; `asked` for one that a stop cut off, which is asked again and not counted again. */
function usedAs(state: State, run: AtWork, id: string): string | "asked" | null {
  const [row] = state.rows(sql`SELECT state, code FROM ${USED} WHERE n = ${run.n} AND id = ${id}`);
  if (row === undefined) return null;
  if (row.state === "asked") return "asked";
  const words = wordsOf(state, run, run.work.answer, "used", id);
  return words === null ? saidOf({ ok: false, code: asText(row.code ?? "subject_absent") }) : written(words.answer);
}

async function atDoor(state: State, held: Held, op: string, args: JsonValue): Promise<DoorAnswer> {
  return state.given.door({ op, args, credential: held.bearer });
}

/** A look at the record or the open web. */
export async function reads(
  state: State,
  ctx: CallContext,
  held: Held,
  run: AtWork,
  tool: ToolGiven,
  takes: JsonValue,
  told: ToldOf,
): Promise<Brought> {
  const read = state.instant();
  const answered = await atDoor(state, held, nameOfOp(tool.op), takes);
  if (!answered.ok) return { ...NONE, answered, given: NOBODY_ASKED.has(answered.code) };
  if (tool.reads === null) return { ...NONE, answered };
  if (!mayHaveTold(state, ctx, run, told)) return backWith("subject_absent");
  const { own, look, ...of } = tool.reads(takes, answered.value);
  // Held to again here, since a limit may have come while the op was answering, or a letter's file given way.
  // canon:hjk254 — The assistant never reads material under a keep-away limit
  if (!mayStillHave(state, ctx, run, [of])(of)) return backWith("subject_absent");
  if (of.documents.some((document) => isOld(state, document, read))) return backWith("subject_absent");
  if (own !== null)
    showDocument(
      state.given.web,
      run.run,
      own.document,
      own.parts.map(({ words }) => words),
    );
  return { answered, given: false, of: { ...of, read }, own, look, capture: null };
}

const isPlace = fields({ site: text, whose: (value) => value === "own" || value === "team" });
/** A request to capture. Whether its address may be is judged here, so that the AI and the member are told why; the
 *  words are kept only as a source has them; and what opens a sign-in is put in here, never taken from the AI. `null`
 *  where the run now waits for its member to open one. */
// canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
async function captures(
  state: State,
  ctx: CallContext,
  held: Held,
  run: AtWork,
  tool: ToolGiven,
  { id: useId, takes }: Parameters<Desk["use"]>[2],
): Promise<Brought | null> {
  if (!isObject(takes)) return backWith("arguments_malformed");
  const address = readPublicAddress(takes.address);
  if (!address.ok) return { ...NONE, answered: address, given: true };
  const may = tryAddress(state.given.web, ctx, run.run, address.value, "capture");
  if (!may.ok) return { ...NONE, answered: may, given: true };
  let signIn: JsonValue = null;
  if (isObject(takes.signIn)) {
    const { place } = takes.signIn;
    if (!isPlace(place)) return backWith("arguments_malformed");
    const at = place as SourcePlace;
    const opening = openingAt(state, run, at);
    if (opening === null) {
      const directed = directedAt(state, run, at) ? at : null;
      // Nothing was asked for yet: the step is begun again once the place is open, and the AI asks anew.
      state.transact(ctx, (tx) => {
        spend(tx, run, run.work.answer, countsTo(tool.use), -1);
        runIn(
          tx,
          sql`UPDATE ${USED} SET state = 'given_back', code = 'login_not_directed' WHERE n = ${run.n} AND id = ${useId}`,
        );
        if (stillAt(state, held, run.work.step) !== null)
          putWords(tx, run, run.work.answer, "address", String(address.value));
        return accept(true);
      });
      await comes(state, ctx, held, run.work.step, { wait: { for: "login", directed } });
      return null;
    }
    signIn = { place: at, opening } as unknown as JsonValue;
  }
  const args = { ...(takes as object), words: asFound(state, run, takes.words), signIn } as unknown as JsonValue;
  const answered = await atDoor(state, held, nameOfOp(tool.op), args);
  if (!answered.ok) return { ...NONE, answered, given: NOBODY_ASKED.has(answered.code) };
  const asked =
    isObject(answered.value) && "request" in answered.value ? (answered.value as unknown as CaptureRequest) : null;
  // An address asked for before is no other capture.
  return { ...NONE, answered, given: asked !== null && hasCapture(state, run, asked.request), capture: asked };
}
/** The words by which an address was found, where what the run was shown of the web or of a document has them so. */
function asFound(state: State, run: AtWork, words: unknown): string | null {
  if (typeof words !== "string" || words.trim() === "") return null;
  const inside = written(words).slice(1, -1);
  return allWordsOf(state, run, run.work.answer, "used").some(({ value }) => written(value.answer).includes(inside))
    ? words
    : null;
}

/** A page of a document's words, in characters. */
const PAGE = 3_000;
/** How many pages were read: no more than there are places, so that a short page is one; and by their length where a place
 *  is a paragraph or a cell, of which a page has many. */
// canon:g4r999 — The assistant reads inside a held document only as extracted text, a few pages at a time
function pagesOf(own: ReadInRun["own"]): number {
  if (own === null) return 0;
  const written = own.parts.reduce((sum, { words }) => sum + words.length, 0);
  return Math.min(own.parts.length, Math.max(1, Math.ceil(written / PAGE)));
}

/** How an empty look stands that left out nothing but texts for members alone. */
const MEMBERS_ONLY: MembersOnlyUncounted = "members_only_uncounted";
/** What a look bears out of an answer, `null` where it can't be told whether anything was there. One that left uncounted
 *  only what members alone may read found nothing, and whoever shows a sentence on it says so beneath. */
// canon:ej0xnp — The assistant answers only from what the team holds
function lookedAs({ level, state, condition, subject }: LookGiven): ReadInRun["looked"] {
  const isUntold = state === "looked_indeterminate";
  if (isUntold && (condition as string | null) !== MEMBERS_ONLY) return null;
  const isEmpty = isUntold || state === "looked_absent";
  return { level, found: !isEmpty, of: subject.kind === "entity" ? subject.entity : null };
}

/** Keeps what came of a use, where the run is still at it; what a stretch that is over brought is dropped. */
export async function kept(
  state: State,
  ctx: CallContext,
  held: Held,
  run: AtWork,
  tool: ToolGiven,
  call: Parameters<Desk["use"]>[2],
  { answered, given, of, own, look, capture }: Brought,
  told: ToldOf,
): Promise<{ readonly said: string } | null> {
  const { answer } = run.work;
  const at = { role: "read", id: call.id } as const;
  const wrote = state.transact(ctx, (tx) => {
    const goesOn = stillAt(state, held, run.work.step) !== null;
    if (given) spend(tx, run, answer, countsTo(tool.use), -1);
    const pages = pagesOf(own);
    spend(tx, run, answer, "pages", pages);
    const code = answered.ok ? null : answered.code;
    runIn(
      tx,
      sql`UPDATE ${USED} SET state = ${given ? "given_back" : "answered"}, pages = ${pages}, code = ${code} WHERE n = ${run.n} AND id = ${call.id}`,
    );
    // What a run asked for it waits for, though the stretch that asked is over.
    if (capture !== null) keepCapture(tx, run, answer, call.id, capture);
    if (of !== null) {
      rest(tx, run, answer, at, of, of.read);
      keepTold(state, tx, run, answer, call.id, told);
    }
    if (look !== null) {
      putWords(tx, run, answer, "look", underRun(look, run), call.id);
      owe(tx, run, state.instant(), "look", `${answer} ${call.id}`);
    }
    if (!goesOn) return accept(false);
    if (answered.ok)
      putWords(
        tx,
        run,
        answer,
        "used",
        {
          takes: call.takes as Json,
          answer: answered.value,
          own,
          looked: look === null ? null : lookedAs(look),
        },
        call.id,
      );
    return accept(true);
  });
  if (look !== null) await carryOn(state, run.n, ctx);
  return wrote.ok && wrote.value ? { said: saidOf(answered) } : null;
}
/** A look of a run's stands in the log under the run, whatever its tool says of whose it was. */
// canon:d7c9f2 — The observation log records where a search went, and is never a transcript
const underRun = (look: LookGiven, run: AtWork): LookGiven => ({
  ...look,
  authority: { kind: "run", act: run.run as string as Id<string> },
});
