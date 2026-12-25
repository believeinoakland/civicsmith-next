// What a step looked for and what it brought: a member's look, kept here until the log has it; a look a run made for
// the step; and the things tied to it. What stands here names what other packages hold, and is read through them.
import { normalizeAddress } from "@civicsmith/found-html-capture";
import { parseSearchLevel, type SearchLevel } from "@civicsmith/kernel-dimension";
import {
  canonicalJson,
  type Id,
  type Instant,
  type InstantMalformed,
  type JsonValue,
  parseInstant,
  parseSha256,
  sha256,
} from "@civicsmith/kernel-grammar";
import { type CallContext, call, type RunId } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { readContent } from "@civicsmith/slice-content";
import {
  LOOK_DEPTH_MAX,
  LOOK_PART_MAX,
  LOOK_STATES,
  LOOK_WORDS_MAX,
  type LookAhead,
  type LookId,
  type LookRefused,
  type LookResult,
  type LookState,
  type LookSubject,
  type LookUnknown,
  type ResultUnknown,
  readLook,
  type StateUnknown,
  type SubjectSeen,
} from "@civicsmith/slice-looks";
import type * as C from "../contract.ts";
import { type ActRefused, act, actedOn } from "./acting.ts";
import { drawn, stepId } from "./ids.ts";
import { STEP_TEXT_MAX, STEPS_PAGE_MAX } from "./limits.ts";
import { type Answer, accept, type Judged, refuse } from "./outcome.ts";
import { batches, pageOf } from "./pages.ts";
import { orderAfter } from "./positions.ts";
import { listed } from "./shown.ts";
import { Eyes } from "./sight.ts";
import { runIn, StepsState } from "./state.ts";
import { type Step, written } from "./step.ts";
import { ACT, ANSWERED, DOING, FOUND, LOOK, PRODUCT, WORDS } from "./tables.ts";
import { bit, idOf, isObject, isText, json, limitOf, plain, textOrLeft, textOrNull } from "./values.ts";
import { asMember, type Doing, ITS_OWN, keepAct, newAct, stepNow } from "./write.ts";

// ---- a member's look ----

/** What a look recorded here says until the log has it: a described subject and a reference stand without their own
 *  words, which are kept where an expunging finds them. */
export type LookKept = {
  readonly at: Instant;
  readonly level: SearchLevel;
  readonly subject: LookSubject;
  readonly state: LookState;
  readonly result: LookResult | null;
};

const said = (value: unknown): value is string => isText(value) && value.trim() !== "";
/** Whether a value nests no deeper than so many levels, as the log counts them. */
const nestsWithin = (value: unknown, most: number): boolean =>
  most >= 0 &&
  (typeof value !== "object" || value === null || Object.values(value).every((one) => nestsWithin(one, most - 1)));
/** Whether a value written as JSON is within the bytes the log gives one part of a look. */
function fits(value: unknown): boolean {
  // An extent, which has a bound of its own, lies two levels down.
  if (!nestsWithin(value, LOOK_DEPTH_MAX + 2)) return false;
  const text = JSON.stringify(value);
  const count = (units: RegExp): number => text.match(units)?.length ?? 0;
  return text.length + count(/[\u0080-\uffff]/g) + count(/[\u0800-\ud7ff\ue000-\uffff]/g) <= LOOK_PART_MAX;
}

type Read<T> = T | null;
/** A passage with its own fields alone. */
function passageOf(value: unknown): Read<{ readonly document: Id<string>; readonly extent: JsonValue }> {
  if (!isObject(value) || !said(value.document) || value.extent === undefined) return null;
  if (!nestsWithin(value.extent, LOOK_DEPTH_MAX)) return null;
  return { document: idOf(value.document), extent: plain(value.extent) };
}

/** What was looked for, with its own fields alone, where the log takes it for a look on a step and the call may see what
 *  it names. */
// canon:x2ecqv — A member's own search, view or read is not an observation
async function subjectOf(eyes: Eyes, value: unknown): Promise<Read<LookSubject>> {
  if (!isObject(value) || !fits(value)) return null;
  switch (value.kind) {
    case "address":
      return said(value.address) ? { kind: "address", address: normalizeAddress(value.address) } : null;
    case "capture": {
      const digest = parseSha256(value.capture);
      return digest.ok && (await eyes.capture(digest.value)) ? { kind: "capture", capture: digest.value } : null;
    }
    case "passage": {
      const passage = passageOf(value.passage);
      return passage !== null && eyes.thing(passage.document) ? { kind: "passage", passage } : null;
    }
    case "reference":
      return said(value.reference) && said(value.document) && eyes.thing(value.document)
        ? { kind: "reference", reference: value.reference, document: idOf(value.document) }
        : null;
    case "entity":
      return said(value.entity) && eyes.entity(value.entity) ? { kind: "entity", entity: idOf(value.entity) } : null;
    case "described":
      return said(value.words) && [...value.words].length <= LOOK_WORDS_MAX
        ? { kind: "described", words: value.words }
        : null;
    default:
      return null;
  }
}

/** What a look found, read as its subject is. */
async function resultOf(eyes: Eyes, value: unknown): Promise<Read<LookResult>> {
  if (!isObject(value) || !fits(value)) return null;
  switch (value.kind) {
    case "address":
      return said(value.address) ? { kind: "address", address: normalizeAddress(value.address) } : null;
    case "capture": {
      const digest = parseSha256(value.capture);
      return digest.ok && (await eyes.capture(digest.value)) ? { kind: "capture", capture: digest.value } : null;
    }
    case "passage": {
      const passage = passageOf(value.passage);
      return passage !== null && eyes.thing(passage.document) ? { kind: "passage", passage } : null;
    }
    case "record":
      return said(value.id) && eyes.record(value.id) ? { kind: "record", id: idOf(value.id) } : null;
    default:
      return null;
  }
}

/** The words a subject has of its own, `null` for one that has none, and the subject without them. */
function parted(subject: LookSubject): { readonly bare: LookSubject; readonly words: string | null } {
  if (subject.kind === "described") return { bare: { kind: "described", words: "" }, words: subject.words };
  if (subject.kind === "reference") return { bare: { ...subject, reference: "" }, words: subject.reference };
  return { bare: subject, words: null };
}
const wordsOf = (state: StepsState, look: string): string | null =>
  textOrNull(state.row(sql`SELECT words FROM ${WORDS} WHERE act = ${look}`)?.words);

/** The look a row keeps for the log, whole; `null` where its subject's words are gone. */
export function keptWhole(state: StepsState, row: Row): LookKept | null {
  const kept = json<LookKept>(row.given);
  const { subject } = kept;
  if (subject.kind !== "described" && subject.kind !== "reference") return kept;
  const words = wordsOf(state, String(row.look));
  if (words === null) return null;
  return { ...kept, subject: subject.kind === "described" ? { ...subject, words } : { ...subject, reference: words } };
}

const isState = (value: string): value is LookState => (LOOK_STATES as readonly string[]).includes(value);

type LookCodes =
  | C.StepNotStarted
  | InstantMalformed
  | LookAhead
  | C.LookEarly
  | C.LevelUnknown
  | C.SubjectRefused
  | StateUnknown
  | ResultUnknown
  | C.TextMalformed
  | Extract<LookRefused, "present_unnamed" | "absent_named">;

// canon:e67qcz — Absence is recorded
// canon:7mz2pk — An absence with no authority behind it is not recordable
// canon:m8ym60 — A look recorded as present names what it found, or is refused
export async function recordRun(
  state: StepsState,
  ctx: CallContext,
  args: {
    readonly step: string;
    readonly at: string | null;
    readonly level: string;
    readonly subject: unknown;
    readonly state: string;
    readonly result: unknown;
    readonly note: string | null;
  },
): Answer<{ readonly look: C.StepLook }, ActRefused | LookCodes> {
  const eyes = new Eyes(state, ctx);
  const first = actedOn(eyes, args.step);
  if (!first.ok) return first;
  if (!first.value.started) return refuse("step_not_started");
  const at = args.at === null ? accept(state.instant()) : parseInstant(args.at);
  if (!at.ok) return refuse("instant_malformed");
  if (Date.parse(at.value) > state.now()) return refuse("look_ahead");
  if (Date.parse(at.value) < Date.parse(first.value.at)) return refuse("look_early");
  const level = parseSearchLevel(args.level);
  if (!level.ok) return refuse("level_unknown");
  const subject = await subjectOf(eyes, args.subject);
  if (subject === null) return refuse("subject_refused");
  const looked = args.state;
  if (!isState(looked)) return refuse("state_unknown");
  const result = args.result === null ? null : await resultOf(eyes, args.result);
  if (args.result !== null && result === null) return refuse("result_unknown");
  if (looked === "present" && result === null) return refuse("present_unnamed");
  if (looked === "looked_absent" && result !== null) return refuse("absent_named");
  const note = textOrLeft(args.note, STEP_TEXT_MAX.note);
  if (note === undefined) return refuse("text_malformed");

  const done = await act(state, ctx, args.step, (tx, step): Judged<C.StepLook, LookCodes> => {
    if (!step.started) return refuse("step_not_started");
    const { bare, words } = parted(subject);
    const kept: LookKept = { at: at.value, level: level.value, subject: bare, state: looked, result };
    const look = drawn<C.StepLookId>(state.given.randomness, "look");
    const recorded = newAct(state);
    addLook(state, tx, step, { look, act: recorded, by: ctx.caller, noted: note !== null, kept, logged: null });
    if (words !== null)
      runIn(
        tx,
        sql`INSERT INTO ${WORDS} (act, step, bundle, words) VALUES (${look}, ${step.id}, ${step.bundle}, ${words})`,
      );
    keepAct(state, tx, step, {
      did: "look_recorded",
      doing: asMember(ctx),
      act: recorded,
      wrote: note,
      said: { look },
    });
    return accept(waitingShown(state, lookRow(state, look)));
  });
  return done.ok ? accept({ look: done.value }) : done;
}

function addLook(
  state: StepsState,
  tx: Transaction,
  step: Pick<Step, "id" | "bundle">,
  look: {
    readonly look: string;
    readonly act: string;
    readonly by: Actor | null;
    readonly noted: boolean;
    readonly kept: LookKept | null;
    readonly logged: LookId | null;
  },
): void {
  const given = look.kept === null ? null : canonicalJson(plain(look.kept));
  const now = state.now();
  runIn(
    tx,
    sql`INSERT INTO ${LOOK} (look, act, step, bundle, by_actor, noted, given, logged, handing, gone, tries, since, due) VALUES (${look.look}, ${look.act}, ${step.id}, ${step.bundle}, ${look.by}, ${look.noted ? 1 : 0}, ${given}, ${look.logged}, 0, 0, 0, ${now}, ${given === null ? null : now})`,
  );
}
export const lookRow = (state: StepsState, look: string): Row => {
  const row = state.row(sql`SELECT * FROM ${LOOK} WHERE look = ${look}`);
  if (row === null) throw new TypeError("steps: a look just kept is not held");
  return row;
};

const baseOf = (state: StepsState, row: Row) =>
  ({
    found: "look",
    look: String(row.look) as C.StepLookId,
    note: bit(row.noted) ? written(state, String(row.act) as C.StepActId) : null,
  }) as const;

/** A look that waits for the log, as it was given. */
function waitingShown(state: StepsState, row: Row): C.StepLook {
  const { at, level, subject, state: looked } = json<LookKept>(row.given);
  const words = wordsOf(state, String(row.look));
  const seen: SubjectSeen =
    subject.kind === "described"
      ? { kind: "described", words }
      : subject.kind === "reference"
        ? { ...subject, reference: words }
        : subject;
  return { ...baseOf(state, row), level, subject: seen, state: looked, at, logged: null, later: null };
}

/** Whether the call may see everything a look that waits for the log names, as the log judges it once it has it. */
// canon:m3nb22 — A count is a disclosure
async function seesNamed(eyes: Eyes, { subject, result }: LookKept): Promise<boolean> {
  for (const one of [subject, result]) {
    if (one === null) continue;
    if (one.kind === "capture" && !(await eyes.capture(one.capture))) return false;
    if (one.kind === "passage" && !eyes.thing(one.passage.document)) return false;
    if (one.kind === "reference" && !eyes.thing(one.document)) return false;
    if (one.kind === "entity" && !eyes.entity(one.entity)) return false;
    if (one.kind === "record" && !eyes.record(one.id)) return false;
  }
  return true;
}

/** A look of a step as the call reads it: as the log answers it, once the log has it, and left out where the log
 *  withholds it, or would. */
// canon:txwjk4 — Data a step looked for and found later is brought to the step and its questions, and the earlier look stays
export async function lookShown(eyes: Eyes, row: Row): Promise<C.StepLook | null> {
  const { state } = eyes;
  if (row.logged === null) return (await seesNamed(eyes, json(row.given))) ? waitingShown(state, row) : null;
  const logged = eyes.look(String(row.logged));
  if (logged === null) return null;
  const { level, subject, state: looked, at } = logged;
  const later = eyes.later(String(row.look))?.found ?? null;
  return { ...baseOf(state, row), level, subject, state: looked, at, logged, later };
}

// ---- what a later look found ----

/** Brings a later find to a look of a step, once. */
// canon:txwjk4 — Data a step looked for and found later is brought to the step and its questions, and the earlier look stays
export function bringFind(state: StepsState, tx: Transaction, row: Row, found: string, foundAt: string): void {
  const look = String(row.look);
  if (runIn(tx, sql`SELECT 1 AS held FROM ${FOUND} WHERE look = ${look} AND found = ${found}`).length > 0) return;
  runIn(
    tx,
    sql`INSERT INTO ${FOUND} (look, step, bundle, found, found_at, told_at) VALUES (${look}, ${textOrNull(row.step)}, ${textOrNull(row.bundle)}, ${found}, ${foundAt}, ${state.instant()})`,
  );
  keepAct(state, tx, stepNow(state, String(row.step)), {
    did: "found_later",
    doing: ITS_OWN,
    said: { look, found },
  });
}
/** Brings what the log's feed had said already of a look that comes to stand on a step only now. */
export function bringKnown(state: StepsState, tx: Transaction, look: string): void {
  const row = lookRow(state, look);
  for (const known of runIn(tx, sql`SELECT * FROM ${ANSWERED} WHERE earlier = ${textOrNull(row.logged)} ORDER BY n`))
    bringFind(state, tx, row, String(known.found), String(known.found_at));
}

// canon:n52q25 — Dead ends are kept, and what a step produced stays whatever the outcome
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export function recordRunLook(
  steps: C.Steps,
  ctx: CallContext,
  id: Id<string>,
  run: RunId,
  look: LookId,
): Judged<C.StepLookId, C.StepUnknown | C.RunNotDoing | LookUnknown> {
  const state = StepsState.of(steps);
  if (ctx.away) throw new TypeError("steps: no look is recorded in a call made for a member who is away");
  return state.transact(ctx, (tx): Judged<C.StepLookId, C.StepUnknown | C.RunNotDoing | LookUnknown> => {
    const step = new Eyes(state, ctx).step(id);
    if (step === null) return refuse("step_unknown");
    if (state.row(sql`SELECT 1 AS held FROM ${DOING} WHERE step = ${step.id} AND run = ${run}`) === null)
      return refuse("run_not_doing");
    const read = readLook(state.given.looks, ctx, look);
    if (!read.ok) return refuse("look_unknown");
    const { authority } = read.value;
    if (authority.kind !== "run" || authority.act !== (run as string)) return refuse("look_unknown");
    const held = state.row(sql`SELECT look FROM ${LOOK} WHERE step = ${step.id} AND logged = ${look}`);
    if (held !== null) return accept(String(held.look) as C.StepLookId);
    const mine = drawn<C.StepLookId>(state.given.randomness, "look");
    const recorded = newAct(state);
    addLook(state, tx, step, { look: mine, act: recorded, by: null, noted: false, kept: null, logged: look });
    keepAct(state, tx, step, { did: "look_recorded", doing: ITS_OWN, act: recorded, said: { look: mine } });
    bringKnown(state, tx, mine);
    return accept(mine);
  });
}

// ---- what a step brought ----

type Target = { readonly kind: "record" | "piece" | "lead"; readonly target: string; readonly address: string };
const targetOf = (product: C.ProductAsked): Target =>
  "record" in product
    ? { kind: "record", target: product.record, address: "" }
    : "lead" in product
      ? { kind: "lead", target: product.lead, address: "" }
      : { kind: "piece", target: product.piece.document, address: product.piece.address };
export const productOf = (row: Row): C.Product => {
  const target = String(row.target);
  if (row.kind === "record") return { record: idOf(target) };
  if (row.kind === "lead") return { lead: target as Id<"LEAD"> };
  return { piece: { document: idOf(target), address: String(row.address) } } as C.Product;
};
/** The marks of the acts that count for a tie. */
const broughtTo = (row: Row): readonly string[] => json<readonly string[]>(row.brought);
/** Whether a tie is a member's alone, no act counting for it. */
const isByHand = (row: Row): boolean => bit(row.by_hand) && broughtTo(row).length === 0;
/** An act as a tie keeps it: known again when its package names it, and naming to nobody else, in an export either, a
 *  run that may have been over a hidden project. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
const markOf = (tied: string, by: C.BroughtBy): string => sha256(`${tied} ${by}`);
const productShown = (row: Row): C.ProductShown => ({
  found: "product",
  tied: String(row.tied) as C.StepActId,
  product: productOf(row),
  by: textOrNull<Actor>(row.by_actor),
  at: String(row.at) as Instant,
  byHand: isByHand(row),
});

/** Whether something is held that the call may see: a piece where its document is seen and it was made there, which
 *  `slice/content` answers a member and the assistant alone. */
async function isHeld(eyes: Eyes, product: C.ProductAsked): Promise<boolean> {
  if (!(await eyes.product(product as C.Product))) return false;
  if (!("piece" in product) || (eyes.ctx.class !== "interface" && eyes.ctx.class !== "assistant")) return true;
  return (await call(eyes.state.given.ops, eyes.ctx, readContent, product.piece)).ok;
}

const tieOf = (state: StepsState, step: string, { kind, target, address }: Target): Row | null =>
  state.row(
    sql`SELECT * FROM ${PRODUCT} WHERE step = ${step} AND kind = ${kind} AND target = ${target} AND address = ${address}`,
  );

/** Ties something to a step, by hand where nothing is said to have brought it, or as what an act made for it. What is
 *  tied already stands, and is from then on the act's too, or the member's where none had tied it by hand. */
function tie(
  state: StepsState,
  tx: Transaction,
  step: Step,
  target: Target,
  doing: Doing,
  by: C.BroughtBy | null,
): Row {
  const held = tieOf(state, step.id, target);
  if (held === null) {
    const tied = newAct(state);
    const at = state.instant();
    const { kind, target: named, address } = target;
    runIn(
      tx,
      sql`INSERT INTO ${PRODUCT} (tied, step, bundle, kind, target, address, by_actor, at, by_hand, brought) VALUES (${tied}, ${step.id}, ${step.bundle}, ${kind}, ${named}, ${address}, ${doing.by}, ${at}, ${by === null ? 1 : 0}, ${canonicalJson(by === null ? [] : [markOf(tied, by)])})`,
    );
    const row = tieOf(state, step.id, target) as Row;
    keepAct(state, tx, step, { did: "product_tied", doing, act: tied, at, said: { product: productOf(row) } });
    return row;
  }
  if (by === null) {
    if (bit(held.by_hand)) return held;
    const hand = keepAct(state, tx, step, { did: "product_tied", doing, said: { product: productOf(held) } });
    runIn(tx, sql`UPDATE ${PRODUCT} SET by_hand = 1, hand = ${hand} WHERE n = ${Number(held.n)}`);
    return { ...held, by_hand: 1, hand };
  }
  const [marks, mark] = [broughtTo(held), markOf(String(held.tied), by)];
  if (marks.includes(mark)) return held;
  const brought = canonicalJson([...marks, mark]);
  runIn(tx, sql`UPDATE ${PRODUCT} SET brought = ${brought} WHERE n = ${Number(held.n)}`);
  return { ...held, brought };
}

/** Leaves a tie to the member who made it by hand, once no act counts for it. */
function leaveByHand(state: StepsState, tx: Transaction, row: Row): void {
  const n = Number(row.n);
  runIn(tx, sql`UPDATE ${PRODUCT} SET brought = '[]' WHERE n = ${n}`);
  if (row.hand === null) return;
  const mine = state.row(sql`SELECT act, by_actor, at FROM ${ACT} WHERE act = ${String(row.hand)}`);
  if (mine === null) throw new TypeError("steps: the act of a tie made by hand is not held");
  runIn(
    tx,
    sql`UPDATE ${PRODUCT} SET tied = ${String(mine.act)}, by_actor = ${textOrNull(mine.by_actor)}, at = ${String(mine.at)}, hand = NULL WHERE n = ${n}`,
  );
}

/** Ends a tie. The history keeps that it was. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
function untie(state: StepsState, tx: Transaction, step: Step, row: Row, doing: Doing): void {
  runIn(tx, sql`DELETE FROM ${PRODUCT} WHERE n = ${Number(row.n)}`);
  keepAct(state, tx, step, { did: "product_untied", doing, said: { product: productOf(row) } });
}

// canon:hc236e — A chance find needs no step, and a document that came without one shows who brought it and from where
export async function tieRun(
  state: StepsState,
  ctx: CallContext,
  args: { readonly step: string; readonly product: C.ProductAsked },
): Answer<{ readonly product: C.ProductShown }, ActRefused | C.StepNotStarted | C.ProductUnknown> {
  const eyes = new Eyes(state, ctx);
  const first = actedOn(eyes, args.step);
  if (!first.ok) return first;
  if (!first.value.started) return refuse("step_not_started");
  if (!(await isHeld(eyes, args.product))) return refuse("product_unknown");
  return act(state, ctx, args.step, (tx, step) =>
    accept({ product: productShown(tie(state, tx, step, targetOf(args.product), asMember(ctx), null)) }),
  );
}

// canon:5awp35 — Why a document is held is read from the record, never written separately
export async function untieRun(
  state: StepsState,
  ctx: CallContext,
  args: { readonly step: string; readonly tied: string },
): Answer<{ readonly untied: true }, ActRefused | C.ProductNotTied | C.TieRecorded> {
  const eyes = new Eyes(state, ctx);
  const first = actedOn(eyes, args.step);
  if (!first.ok) return first;
  const tied = () => state.row(sql`SELECT * FROM ${PRODUCT} WHERE step = ${first.value.id} AND tied = ${args.tied}`);
  const row = tied();
  if (row === null || !(await eyes.product(productOf(row)))) return refuse("product_not_tied");
  return act(state, ctx, args.step, (tx, step) => {
    const now = tied();
    if (now === null) return refuse("product_not_tied");
    if (!isByHand(now)) return refuse("tie_recorded");
    untie(state, tx, step, now, asMember(ctx));
    return accept({ untied: true as const });
  });
}

/** Who ties or withdraws what an act brought: the member whose act it is, or the system. */
function bringing(ctx: CallContext): Doing {
  if (ctx.away) throw new TypeError("steps: no tie is made or withdrawn in a call made for a member who is away");
  return ctx.class === "interface" ? asMember(ctx) : ITS_OWN;
}

// canon:5awp35 — Why a document is held is read from the record, never written separately
// canon:tbh9sh — A records request a step needs is started as an action, and what comes back is the step's product
export async function recordProduct(
  steps: C.Steps,
  ctx: CallContext,
  id: Id<string>,
  product: C.Product,
  by: C.BroughtBy,
): Answer<C.ProductShown, C.StepUnknown | C.StepNotStarted | C.ProductUnknown> {
  const state = StepsState.of(steps);
  const doing = bringing(ctx);
  const eyes = new Eyes(state, ctx);
  const first = eyes.step(id);
  if (first === null) return refuse("step_unknown");
  if (!first.started) return refuse("step_not_started");
  if (!(await isHeld(eyes, product))) return refuse("product_unknown");
  return state.transact(ctx, (tx): Judged<C.ProductShown, C.StepUnknown> => {
    const step = new Eyes(state, ctx).step(id);
    if (step === null) return refuse("step_unknown");
    return accept(productShown(tie(state, tx, step, targetOf(product), doing, by)));
  });
}

// canon:n52q25 — Dead ends are kept, and what a step produced stays whatever the outcome
// canon:tbh9sh — A records request a step needs is started as an action, and what comes back is the step's product
export function productWithdrawn(
  steps: C.Steps,
  ctx: CallContext,
  id: Id<string>,
  product: C.Product,
  by: C.BroughtBy,
): void {
  const state = StepsState.of(steps);
  const doing = bringing(ctx);
  state.write(ctx, (tx) => {
    // Whoever may see the step or the product: a mistake is taken back all the same, and nothing is answered.
    const row = tieOf(state, id, targetOf(product));
    if (row === null) return;
    const marks = broughtTo(row);
    const left = marks.filter((mark) => mark !== markOf(String(row.tied), by));
    if (left.length === marks.length) return;
    if (left.length > 0)
      runIn(tx, sql`UPDATE ${PRODUCT} SET brought = ${canonicalJson(left)} WHERE n = ${Number(row.n)}`);
    else if (bit(row.by_hand)) leaveByHand(state, tx, row);
    else untie(state, tx, stepNow(state, id), row, doing);
  });
}

// ---- reading them ----

// canon:n52q25 — Dead ends are kept, and what a step produced stays whatever the outcome
export async function findsRun(
  state: StepsState,
  ctx: CallContext,
  args: { readonly step: string; readonly after: string | null; readonly limit: number },
): Answer<C.StepsPage<C.StepLook | C.ProductShown>, C.StepUnknown | C.PositionMalformed> {
  const eyes = new Eyes(state, ctx);
  const id = stepId(args.step);
  const step = id === null ? null : eyes.step(id);
  if (step === null) return refuse("step_unknown");
  const list = ["finds", step.id];
  const from = orderAfter(state, list, args.after, 0);
  if (!from.ok) return from;
  const rows = batches(from.value, (after) =>
    state.rows(
      sql`SELECT a.n, a.act, l.look, p.tied FROM ${ACT} a LEFT JOIN ${LOOK} l ON l.act = a.act LEFT JOIN ${PRODUCT} p ON p.tied = a.act WHERE a.step = ${step.id} AND a.n > ${after} AND a.did IN ('look_recorded', 'product_tied') ORDER BY a.n LIMIT 200`,
    ),
  );
  const page = await pageOf<C.StepLook | C.ProductShown>(
    state,
    list,
    rows,
    limitOf(args.limit, STEPS_PAGE_MAX),
    async (row) => {
      if (row.look !== null) return lookShown(eyes, lookRow(state, String(row.look)));
      // One untied since is brought by the step no longer.
      const tied = row.tied === null ? null : state.row(sql`SELECT * FROM ${PRODUCT} WHERE tied = ${String(row.tied)}`);
      return tied !== null && (await eyes.product(productOf(tied))) ? productShown(tied) : null;
    },
  );
  return accept(page);
}

// canon:5awp35 — Why a document is held is read from the record, never written separately
// canon:hc236e — A chance find needs no step, and a document that came without one shows who brought it and from where
export async function behindRun(
  state: StepsState,
  ctx: CallContext,
  args: { readonly product: C.ProductAsked; readonly after: string | null; readonly limit: number },
): Answer<
  C.StepsPage<{ readonly step: C.StepListed; readonly tie: C.ProductShown }>,
  C.ProductUnknown | C.PositionMalformed
> {
  const eyes = new Eyes(state, ctx);
  if (!(await isHeld(eyes, args.product))) return refuse("product_unknown");
  const { kind, target, address } = targetOf(args.product);
  const list = ["behind", kind, target, address];
  const from = orderAfter(state, list, args.after, 0);
  if (!from.ok) return from;
  const rows = batches(from.value, (after) =>
    state.rows(
      sql`SELECT * FROM ${PRODUCT} WHERE kind = ${kind} AND target = ${target} AND address = ${address} AND n > ${after} ORDER BY n LIMIT 200`,
    ),
  );
  const page = await pageOf(state, list, rows, limitOf(args.limit, STEPS_PAGE_MAX), async (row) => {
    const step = eyes.step(String(row.step));
    return step === null ? null : { step: await listed(eyes, step), tie: productShown(row) };
  });
  return accept(page);
}
