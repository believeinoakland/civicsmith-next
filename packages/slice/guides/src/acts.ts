// The members' acts on guides: writing one, adopting, reviewing, withdrawing and retiring it. Each judges what refuses
// it and writes in one transaction.
import type { Instant, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { canonicalJson } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, allocateId, sql, type Transaction } from "@civicsmith/kernel-store";
import type { DraftMark } from "@civicsmith/kernel-work";
import type {
  Guide,
  GuideAct,
  GuideAdopted,
  GuideBody,
  GuideId,
  GuideRef,
  GuideReview,
  GuideStanding,
  GuideWithdrawn,
  MachineBeginning,
  ProfileGuideRef,
  SharedFor,
  TextMalformed,
} from "../contract.ts";
import { GUIDE_ID } from "./declare.ts";
import { find, guideOf, reviewOf } from "./held.ts";
import { kindKey, textRefusals } from "./judge.ts";
import { GUIDE_LIMITS } from "./limits.ts";
import { accept, must, refuse } from "./outcome.ts";
import { saidWithin } from "./shapes.ts";
import {
  adoptRefusals,
  basisRefusals,
  first,
  mayContribute,
  type Refusals,
  retireStands,
  reviewStands,
  teamsStands,
} from "./standing.ts";
import { add, type GuidesState, runIn } from "./state.ts";
import { ACT, ACT_REASON, GUIDE, GUIDE_TEXT, REVIEW, REVIEW_WORDS, STANDING } from "./tables.ts";

/** The codes an act's refusals may give. */
export type CodeOf<R> = R extends Iterable<infer C extends string> ? C : never;

/** Runs an act: refused by the first of its refusals, and otherwise written, in one transaction. */
export const acting = <T, C extends string>(
  state: GuidesState,
  ctx: CallContext,
  refusals: () => Iterable<C>,
  write: (tx: Transaction) => T,
): Outcome<T, C> =>
  state.act<T, C>(ctx.caller, (tx) => {
    const refused = first(refusals());
    return refused === null ? accept(write(tx)) : refuse(refused);
  });

/** A guide as a member is answered it once an act has written to it. */
export function guideNow(state: GuidesState, ctx: CallContext, id: string): Guide {
  const found = find(state, id);
  if (found === null) throw new TypeError("guides: a guide its own act wrote was not read");
  return guideOf(state, { own: ctx.caller, assistant: false }, found);
}

type Did = Pick<GuideAct, "did"> & { readonly reason?: string; readonly for?: SharedFor };

/** Adds an act done at the instant given to a guide's history, and answers its place in the order of every act. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export function record(
  state: GuidesState,
  tx: Transaction,
  ctx: CallContext,
  guide: string,
  act: Did,
  at: Instant,
): number {
  const [last] = runIn(tx, sql`SELECT COALESCE(MAX(n), 0) AS n FROM ${ACT} WHERE guide = ${guide}`);
  const n = Number(last?.n) + 1;
  add(tx, ACT, {
    guide,
    n,
    did: act.did,
    by: ctx.caller,
    at,
    shared_for: act.for ?? null,
    position: state.newPosition(),
  });
  if (act.reason !== undefined) add(tx, ACT_REASON, { guide, n, reason: act.reason });
  const [placed] = runIn(tx, sql`SELECT write_order FROM ${ACT} WHERE guide = ${guide} AND n = ${n}`);
  return Number(placed?.write_order);
}

/** A guide's text, for an act that only one that has its text is let come to. */
function textOf({ body }: Guide): GuideBody {
  if (body === null) throw new TypeError("guides: an act came to a guide whose text is expunged");
  return body;
}

/** Moves a guide to another state by the act recorded. */
export function move(
  state: GuidesState,
  tx: Transaction,
  ctx: CallContext,
  guide: string,
  to: Exclude<GuideStanding["state"], "library">,
  act: Did,
): void {
  const at = state.now();
  const placed = record(state, tx, ctx, guide, act, at);
  runIn(
    tx,
    sql`UPDATE ${STANDING} SET state = ${to}, by = ${ctx.caller}, at = ${at}, placed = ${placed} WHERE guide = ${guide}`,
  );
}

// ---- a new guide ----

/** Where a new guide comes from: its author, or the file a member brought it as. */
type Source =
  | { readonly origin: "member" }
  | { readonly origin: "another_team"; readonly team: string | null; readonly digest: string };

/** Holds a new guide, as its author's own or as another team's copy, and answers it. */
export function hold(
  state: GuidesState,
  tx: Transaction,
  ctx: CallContext,
  body: GuideBody,
  source: Source,
  basedOn: string | ProfileGuideRef | null,
  began: MachineBeginning | null,
): Guide {
  const at = state.now();
  const id = must(allocateId(tx, GUIDE_ID, Number(at.slice(0, 4)), null), "a guide's id");
  const asJson = (value: GuideRef | MachineBeginning | string | null) =>
    value === null ? null : canonicalJson(value as JsonValue);
  const member = source.origin === "member";
  add(tx, GUIDE, {
    id,
    origin: source.origin,
    by: ctx.caller,
    team: member ? null : source.team,
    digest: member ? null : source.digest,
    based_on: asJson(basedOn),
    began: asJson(began),
    at,
  });
  add(tx, GUIDE_TEXT, { guide: id, body: canonicalJson(body) });
  const order = record(state, tx, ctx, id, { did: member ? "written" : "taken_in" }, at);
  runIn(
    tx,
    sql`INSERT INTO ${STANDING} (guide, purpose, kind, author, state, by, at, placed, written) VALUES (${id}, ${body.purpose}, ${kindKey(body)}, ${member ? ctx.caller : null}, ${member ? "own" : "copy"}, ${ctx.caller}, ${at}, ${order}, ${order})`,
  );
  return guideNow(state, ctx, id);
}

type WriteArgs = {
  readonly body: GuideBody;
  readonly basedOn: string | ProfileGuideRef | null;
  readonly draft: DraftMark | null;
};

export function* writeRefusals(state: GuidesState, ctx: CallContext, { body, basedOn, draft }: WriteArgs) {
  yield* mayContribute(state, ctx);
  // canon:eg4sh8 — Where accepting would make a member vouch for a legal or authored statement, the member writes it in their own words
  if (body.purpose === "procedure" && draft !== null) yield "own_words_required" as const;
  yield* textRefusals(body, state.judges);
  yield* basisRefusals(state, { own: ctx.caller, assistant: false }, basedOn);
}

export const writeGuideRun = (state: GuidesState, ctx: CallContext, args: WriteArgs) =>
  acting(
    state,
    ctx,
    () => writeRefusals(state, ctx, args),
    (tx) => {
      const began = args.draft === null ? null : { draft: args.draft };
      return hold(state, tx, ctx, args.body, { origin: "member" }, args.basedOn, began);
    },
  );

// ---- the team's ----

/** The team's guide in force for a kind of document: of its own, the one adopted last. */
// canon:253k7z — Of the team's guides for one kind of document, the one adopted last is in force
export function teamsInForce(state: GuidesState, kind: string): GuideId | null {
  const [row] = state.rows(
    sql`SELECT guide FROM ${STANDING} WHERE kind = ${kind} AND state = 'team' AND purpose = 'reading' ORDER BY placed DESC LIMIT 1`,
  );
  return row === undefined ? null : (String(row.guide) as GuideId);
}

export const adoptGuideRun = (state: GuidesState, ctx: CallContext, { guide }: { readonly guide: string }) =>
  acting(
    state,
    ctx,
    () => adoptRefusals(state, ctx, guide),
    (tx): GuideAdopted => {
      const body = textOf(guideNow(state, ctx, guide));
      const displaces = teamsInForce(state, kindKey(body));
      move(state, tx, ctx, guide, "team", { did: "adopted" });
      return { guide: guideNow(state, ctx, guide), displaces };
    },
  );

type Reasoned = { readonly guide: string; readonly reason: string };

function* reasonRefusals(reason: string): Refusals<TextMalformed> {
  if (!saidWithin(reason, GUIDE_LIMITS.reason)) yield "text_malformed";
}

// canon:xq44j7 — Any contributing member may take a reading guide out of the team's, with a reason, and its author may adopt it again
export function* withdrawRefusals(state: GuidesState, ctx: CallContext, { guide, reason }: Reasoned) {
  yield* teamsStands(state, ctx, guide);
  yield* reasonRefusals(reason);
}

export const withdrawGuideRun = (state: GuidesState, ctx: CallContext, args: Reasoned) =>
  acting(
    state,
    ctx,
    () => withdrawRefusals(state, ctx, args),
    (tx): GuideWithdrawn => {
      const guide = guideNow(state, ctx, args.guide);
      const { id, origin } = guide;
      const kind = kindKey(textOf(guide));
      const inForce = teamsInForce(state, kind) === id;
      const to = origin.from === "member" ? "own" : "copy";
      move(state, tx, ctx, args.guide, to, { did: "withdrawn", reason: args.reason });
      return { guide: guideNow(state, ctx, args.guide), restores: inForce ? teamsInForce(state, kind) : null };
    },
  );

export function* retireRefusals(state: GuidesState, ctx: CallContext, { guide, reason }: Reasoned) {
  yield* retireStands(state, ctx, guide);
  yield* reasonRefusals(reason);
}

export const retireGuideRun = (state: GuidesState, ctx: CallContext, args: Reasoned) =>
  acting(
    state,
    ctx,
    () => retireRefusals(state, ctx, args),
    (tx): Guide => {
      move(state, tx, ctx, args.guide, "retired", { did: "retired", reason: args.reason });
      return guideNow(state, ctx, args.guide);
    },
  );

// ---- a review ----

type ReviewArgs = { readonly guide: string; readonly words: string };

export function* reviewRefusals(state: GuidesState, ctx: CallContext, { guide, words }: ReviewArgs) {
  yield* reviewStands(state, ctx, guide);
  if (!saidWithin(words, GUIDE_LIMITS.review)) yield "text_malformed" as const;
}

/** Records a review beside the guide, and moves nothing. */
// canon:t27grc — A member's reading guide is the team's when its author adopts it; another member's review is shown beside it, not an approval
// canon:28aawv — The append-only surfaces
export const reviewGuideRun = (state: GuidesState, ctx: CallContext, args: ReviewArgs) =>
  acting(
    state,
    ctx,
    () => reviewRefusals(state, ctx, args),
    (tx): GuideReview => {
      const [last] = runIn(tx, sql`SELECT COALESCE(MAX(n), 0) AS n FROM ${REVIEW} WHERE guide = ${args.guide}`);
      const key = { guide: args.guide, n: Number(last?.n) + 1 };
      const row = { ...key, by: ctx.caller as Actor, at: state.now() };
      add(tx, REVIEW, row);
      add(tx, REVIEW_WORDS, { ...key, words: args.words });
      return reviewOf({ ...row, words: args.words });
    },
  );
