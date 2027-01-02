// Money sets: a member's trail, one flow followed across years and labels, and a member's attribution of payments to one
// contract where no identifier joins them. Each inclusion and exclusion is a member's act with a reason; the latest act
// on a fact governs, and every act is kept.
import { compareInstants, type Id, type Instant, type Outcome, parseInstant } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { allocateId, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { WorkProposalId } from "@civicsmith/kernel-work";
import { type EntityId, entityOf, type Page } from "@civicsmith/substrate-entities";
import type { MoneyFactId, MoneySet, MoneySetId, SetAct, SetPurpose } from "../contract.ts";
import { inTransaction, isMember } from "./acts.ts";
import {
  MONEY_SET_ID,
  oneOf,
  parseActInSet,
  parseCreateSet,
  parseReadSet,
  parseSetsOf,
  SET_PURPOSES,
} from "./declare.ts";
import { factRow, factSight, isBeforeSight, seenRow, sourceSight } from "./facts.ts";
import { accept, must, refuse } from "./outcome.ts";
import { actsRemoved } from "./removed.ts";
import { idText, memberReason, memberText, NAME_MAX, pageLimit, text, textOrNull } from "./shapes.ts";
import { type MoneyState, runIn } from "./state.ts";
import { MONEY_SET, PROPOSAL, SET_ACT } from "./tables.ts";
import { field, tells, textTold, timeFault } from "./told.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** Whether the call's sight takes in a project. */
export const seesProject = (ctx: CallContext, project: string): boolean =>
  ctx.sight.projects === "all" || (ctx.sight.projects as readonly string[]).includes(project);

/** Whether the call may be told of a proposal, by the project in whose run the assistant made it. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export const isToldOf = (ctx: CallContext, proposal: Row): boolean =>
  proposal.project === null || seesProject(ctx, text(proposal.project));

/** A contract the call names: an entity of kind `contract`, `entity_unknown` where none is held, or `not_a_contract`. */
export function contractOf(state: MoneyState, ctx: CallContext, id: string | null): EntityId | "not_a_contract" {
  if (id === null) return "not_a_contract";
  const held = entityOf(state.entities, ctx, id);
  return held.ok && held.value.kind === "contract" ? held.value.id : "not_a_contract";
}

/** A set's row, or `null` where none has that id, or it names a project that the fence keeps from the call: every op that
 *  is given a set's id asks this. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function setRow(state: MoneyState, ctx: CallContext, id: unknown): Row | null {
  const set = idText(id);
  if (set === null) return null;
  const [row] = state.rows(sql`SELECT * FROM ${MONEY_SET} WHERE id = ${set}`);
  return row !== undefined && state.opensTo(ctx)(row.focus) ? row : null;
}

const actOf = (row: Row): SetAct => ({
  fact: text(row.fact) as MoneyFactId,
  act: text(row.act) as SetAct["act"],
  reason: text(row.reason),
  by: text(row.author) as SetAct["by"],
  at: text(row.made_at) as Instant,
});

/** Every act in a set up to a moment (or all), oldest first, on facts the call may see, and could as the act was made. */
function actsOf(state: MoneyState, ctx: CallContext | null, set: string, at: Instant | null): readonly Row[] {
  const stands = state.standing();
  return state
    .rows(sql`SELECT * FROM ${SET_ACT} WHERE money_set = ${set} ORDER BY seq`)
    .filter((row) => at === null || compareInstants(text(row.made_at) as Instant, at) <= 0)
    .filter((row) => {
      if (ctx === null) return true;
      const fact = factRow(state, row.fact);
      if (fact === null) return false;
      const source = sourceSight(state, ctx, fact);
      return factSight(state, ctx, fact, stands, source) === "seen" && !isBeforeSight(row.made_at, source.since);
    });
}

/** Whether the call sees a fact, and could when something was done or proposed of it. */
export function seenThen(state: MoneyState, ctx: CallContext, fact: unknown, at: unknown): boolean {
  const row = seenRow(state, ctx, fact);
  return row !== null && !isBeforeSight(at, sourceSight(state, ctx, row).since);
}

/** The facts that a set has acts on up to a moment (or all), whoever may see them. */
const factsActedOn = (state: MoneyState, set: string, at: Instant | null): readonly Row[] =>
  [...new Set(actsOf(state, null, set, at).map((row) => text(row.fact)))]
    .map((id) => factRow(state, id))
    .filter((row) => row !== null);

/** The latest act on each fact in a set, as of a moment (or now). */
export function latestActs(
  state: MoneyState,
  ctx: CallContext | null,
  set: string,
  at: Instant | null = null,
): ReadonlyMap<string, Row> {
  const latest = new Map<string, Row>();
  for (const row of actsOf(state, ctx, set, at)) latest.set(text(row.fact), row);
  return latest;
}

/** Creates a trail or an attribution as the member's act, with their reason. */
// canon:frem8t — A money trail is declared by a member, each inclusion and exclusion with a reason
// canon:te25x3 — An attribution concerns exactly one contract
// canon:7gkfw3 — A trail is a record of the team that may name a project as its focus
export async function createSetRun(
  state: MoneyState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly set: MoneySetId },
  | "arguments_malformed"
  | "not_a_member"
  | "text_malformed"
  | "vocabulary_unknown"
  | "not_a_contract"
  | "entity_unknown"
  | "focus_refused"
> {
  const args = parseCreateSet(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  if (!oneOf(SET_PURPOSES, args.value.purpose)) return refuse("vocabulary_unknown", tells(field("purpose")));
  const purpose: SetPurpose = args.value.purpose;
  const label = memberText(args.value.label, NAME_MAX);
  const reason = memberReason(args.value.reason);
  if (label === null) return refuse("text_malformed", textTold("label", args.value.label, NAME_MAX));
  if (reason === null) return refuse("text_malformed", textTold("reason", args.value.reason));
  let concerns: EntityId | null = null;
  if (purpose === "attribution") {
    if (args.value.concerns !== null && !entityOf(state.entities, ctx, args.value.concerns).ok)
      return refuse("entity_unknown");
    const contract = contractOf(state, ctx, args.value.concerns);
    if (contract === "not_a_contract") return refuse("not_a_contract");
    concerns = contract;
  } else if (args.value.concerns !== null) return refuse("arguments_malformed");
  const focus = args.value.focus;
  if (focus !== null && (idText(focus) === null || !state.takesPart(ctx, focus))) return refuse("focus_refused");
  const made = inTransaction(state, ctx, (tx) => {
    const id = must(allocateId(tx, MONEY_SET_ID, state.year(), null), "a set's id") as MoneySetId;
    runIn(
      tx,
      sql`INSERT INTO ${MONEY_SET} (id, purpose, label, concerns, focus, reason, author, made_at) VALUES (${id}, ${purpose}, ${label}, ${concerns}, ${focus}, ${reason}, ${ctx.caller}, ${state.now()})`,
    );
    return accept(id);
  });
  return made.ok ? accept({ set: made.value }) : made;
}

/** Holds a member's act on a fact in a set, in the transaction; the latest act on a fact governs. */
export function holdAct(
  state: MoneyState,
  tx: Transaction,
  ctx: CallContext,
  set: string,
  fact: string,
  act: "include" | "exclude",
  reason: string,
): SetAct {
  const at = state.now();
  runIn(
    tx,
    sql`INSERT INTO ${SET_ACT} (money_set, fact, act, reason, author, made_at) VALUES (${set}, ${fact}, ${act}, ${reason}, ${ctx.caller}, ${at})`,
  );
  return { fact: fact as MoneyFactId, act, reason, by: ctx.caller as SetAct["by"], at };
}

/** Whether a member's own act in the trail, made since an inclusion was proposed, has decided on its fact. */
// canon:g27nkw — The machine may propose trail inclusions, labeled
export function decidedSince(latest: ReadonlyMap<string, Row>, proposed: Row): boolean {
  const act = latest.get(text(proposed.fact));
  return act !== undefined && compareInstants(text(act.made_at) as Instant, text(proposed.made_at) as Instant) >= 0;
}

/** Includes or excludes a fact in a set, with the member's reason. */
// canon:frem8t — A money trail is declared by a member, each inclusion and exclusion with a reason
// canon:0htwma — Each payment counted toward a contract, or left out, is a member's act with a reason, and the latest act on a fact governs
export async function actInSetRun(
  state: MoneyState,
  ctx: CallContext,
  given: unknown,
): Answer<
  SetAct,
  | "arguments_malformed"
  | "text_malformed"
  | "not_a_member"
  | "set_unknown"
  | "focus_refused"
  | "fact_unknown"
  | "vocabulary_unknown"
  | "act_standing"
> {
  const args = parseActInSet(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const reason = memberReason(args.value.reason);
  if (reason === null) return refuse("text_malformed", textTold("reason", args.value.reason));
  const set = setRow(state, ctx, args.value.set);
  if (set === null) return refuse("set_unknown");
  if (!state.takesPart(ctx, set.focus)) return refuse("focus_refused");
  const fact = seenRow(state, ctx, args.value.fact);
  if (fact === null) return refuse("fact_unknown");
  const act = args.value.act;
  if (act !== "include" && act !== "exclude") return refuse("vocabulary_unknown", tells(field("act")));
  const latest = latestActs(state, ctx, text(set.id)).get(text(fact.id));
  if (latest !== undefined && latest.act === act) return refuse("act_standing");
  return inTransaction(state, ctx, (tx) => accept(holdAct(state, tx, ctx, text(set.id), text(fact.id), act, reason)));
}

/** A set that the call may be told of (`setRow`), as read at a moment: the facts included; every act; and the machine's
 *  proposed inclusions not yet decided, on facts the call may see. */
// canon:b93jzv — Where no identifier joins a payment to a contract, a member may attribute it, and the read says so
// canon:g27nkw — The machine may propose trail inclusions, labeled
export function setView(state: MoneyState, ctx: CallContext, set: Row, at: Instant | null): MoneySet {
  const id = text(set.id);
  const acts = actsOf(state, ctx, id, at);
  const latest = latestActs(state, ctx, id, at);
  const proposed = state
    .rows(sql`SELECT * FROM ${PROPOSAL} WHERE money_set = ${id} AND uptake IS NULL AND aside_by IS NULL ORDER BY seq`)
    .filter((row) => at === null || compareInstants(text(row.made_at) as Instant, at) <= 0)
    .filter((row) => isToldOf(ctx, row) && seenThen(state, ctx, row.fact, row.made_at))
    .filter((row) => !decidedSince(latest, row))
    .map((row) => ({
      proposal: text(row.id) as WorkProposalId,
      fact: text(row.fact) as MoneyFactId,
      at: text(row.made_at) as Instant,
    }));
  return {
    id: id as MoneySetId,
    purpose: text(set.purpose) as SetPurpose,
    label: text(set.label),
    concerns: textOrNull(set.concerns) as EntityId | null,
    focus: textOrNull(set.focus) as Id<string> | null,
    by: text(set.author) as MoneySet["by"],
    at: text(set.made_at) as Instant,
    reason: textOrNull(set.reason),
    included: [...latest.values()].filter((row) => row.act === "include").map(actOf),
    acts: acts.map(actOf),
    proposed,
    removed: actsRemoved(state, ctx, id, () => factsActedOn(state, id, at)),
  };
}

/** A set as it stood at a moment, or now. */
export async function readSetRun(
  state: MoneyState,
  ctx: CallContext,
  given: unknown,
): Answer<MoneySet, "arguments_malformed" | "set_unknown" | "period_malformed"> {
  const args = parseReadSet(given);
  if (!args.ok) return args;
  const set = setRow(state, ctx, args.value.set);
  if (set === null) return refuse("set_unknown");
  let at: Instant | null = null;
  if (args.value.at !== null) {
    const parsed = parseInstant(args.value.at);
    if (!parsed.ok) return refuse("period_malformed", tells(timeFault("date_invalid")));
    at = parsed.value;
  }
  return accept(setView(state, ctx, set, at));
}

/** A page of the sets that concern an entity, focus on a project, or do neither, oldest first: those alone that the call
 *  may be told of. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:m3nb22 — A count is a disclosure
// canon:7gkfw3 — A trail is a record of the team that may name a project as its focus
export async function setsOfRun(
  state: MoneyState,
  ctx: CallContext,
  given: unknown,
): Answer<Page<MoneySet>, "arguments_malformed" | "entity_unknown" | "vocabulary_unknown" | "position_malformed"> {
  const args = parseSetsOf(given);
  if (!args.ok) return args;
  const { concerns, focus, purpose, after } = args.value;
  const limit = pageLimit(args.value.limit);
  if (limit === null || (concerns !== null && focus !== null)) return refuse("arguments_malformed");
  if (purpose !== null && !oneOf(SET_PURPOSES, purpose)) return refuse("vocabulary_unknown", tells(field("purpose")));
  let rows: readonly Row[];
  if (concerns !== null) {
    const entity = entityOf(state.entities, ctx, concerns);
    if (!entity.ok) return refuse("entity_unknown");
    rows = state.rows(sql`SELECT * FROM ${MONEY_SET} WHERE concerns = ${entity.value.id} ORDER BY made_at, rowid`);
  } else if (focus !== null)
    rows = state.rows(sql`SELECT * FROM ${MONEY_SET} WHERE focus = ${focus} ORDER BY made_at, rowid`);
  else
    rows = state.rows(sql`SELECT * FROM ${MONEY_SET} WHERE concerns IS NULL AND focus IS NULL ORDER BY made_at, rowid`);
  const isOpen = state.opensTo(ctx);
  const told = rows.filter((row) => (purpose === null || row.purpose === purpose) && isOpen(row.focus));
  const from = after === null ? 0 : told.findIndex((row) => row.id === after) + 1;
  if (after !== null && from === 0) return refuse("position_malformed");
  const listed = told.slice(from);
  const page = listed.slice(0, limit);
  const last = page.at(-1);
  return accept({
    items: page.map((row) => setView(state, ctx, row, null)),
    next: listed.length > limit && last !== undefined ? text(last.id) : null,
  });
}
