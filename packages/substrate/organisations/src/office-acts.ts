// Where an office comes from and how it stands: seeded from a profile, named by a member, confirmed, or corrected to
// another. The office itself is an entity of `substrate/entities`, which learns nothing of it.
import { type Id, type Instant, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { EntityId } from "@civicsmith/substrate-entities";
import type { OfficeState } from "../contract.ts";
import { administers, inTransaction } from "./acts.ts";
import { parseCorrectOffice, parseOffices } from "./declare.ts";
import { entityAt } from "./lines.ts";
import { seededOfficeFor } from "./offices.ts";
import { aboutField, accept, refuse } from "./outcome.ts";
import { text, textOrNull } from "./shapes.ts";
import { type OrgState, runIn } from "./state.ts";
import { OFFICE_ACT } from "./tables.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** The latest act on an office, or `undefined`. */
const latestAct = (state: OrgState, office: string): Row | undefined =>
  state.rows(sql`SELECT * FROM ${OFFICE_ACT} WHERE office = ${office} ORDER BY seq DESC LIMIT 1`)[0];

/** The office an office is corrected to, or `null`. */
const correctedTo = (act: Row | undefined): EntityId | null => textOrNull(act?.corrected_to) as EntityId | null;

/** An office and each that corrections lead to from it, in that order, with the latest act on each. No act makes
 *  corrections lead back to an office they passed; were they to, this ends at the last one before that. */
function followed(state: OrgState, office: EntityId): ReadonlyMap<EntityId, Row | undefined> {
  const passed = new Map<EntityId, Row | undefined>();
  for (let next: EntityId | null = office; next !== null && !passed.has(next); ) {
    const act = latestAct(state, next);
    passed.set(next, act);
    next = correctedTo(act);
  }
  return passed;
}

/** The last office that corrections lead to from an office, itself where it is not corrected. */
export const lastOf = (state: OrgState, office: EntityId): EntityId =>
  [...followed(state, office).keys()].at(-1) ?? office;

/** A digest of the latest act on an office and on each that corrections lead to from it. No mark comes again: acts are
 *  only added, each with a greater `seq`, so where a later mark first differs from an earlier one its act is the later. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export const actsMarkOf = (state: OrgState, office: EntityId): string =>
  sha256(JSON.stringify([...followed(state, office)].map(([passed, act]) => [passed, Number(act?.seq ?? 0)])));

// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
// canon:qq5zxc — At setup, each office a profile names is created as a machine-written office entity
function stateOf(state: OrgState, ctx: CallContext, office: EntityId): OfficeState {
  const act = latestAct(state, office);
  const to = correctedTo(act);
  return {
    office,
    seeded: seededOfficeFor(state, ctx, office),
    latest:
      act === undefined ? null : { correctedTo: to, by: text(act.author) as Actor, at: text(act.made_at) as Instant },
    readAs: to === null ? null : lastOf(state, to),
  };
}

/** The office an id from outside names, or `null` where it names none the call reads. */
function officeAt(state: OrgState, ctx: CallContext, id: string): EntityId | null {
  const entity = entityAt(state, ctx, id);
  return entity?.kind === "office" ? entity.id : null;
}

/** The offices a call names, in its order, or the refusal of those that are none. */
function officesNamed(
  state: OrgState,
  ctx: CallContext,
  ids: readonly string[],
): Outcome<readonly EntityId[], "entity_refused", OffendingItems> {
  const named = ids.map((id) => ({ id, office: officeAt(state, ctx, id) }));
  const none = named.filter(({ office }) => office === null).map(({ id }) => id as Id<string>);
  if (none.length > 0) return refuse("entity_refused", { items: none });
  return accept(named.flatMap(({ office }) => office ?? []));
}

function hold(state: OrgState, tx: Transaction, ctx: CallContext, office: EntityId, to: EntityId | null): void {
  runIn(
    tx,
    sql`INSERT INTO ${OFFICE_ACT} (office, corrected_to, author, made_at) VALUES (${office}, ${to}, ${ctx.caller}, ${state.now()})`,
  );
}

export async function officesAsHeldRun(
  state: OrgState,
  ctx: CallContext,
  given: unknown,
): Answer<readonly OfficeState[], "arguments_malformed" | "entity_refused"> {
  const args = parseOffices(given);
  if (!args.ok) return args;
  const offices = officesNamed(state, ctx, args.value.offices);
  return offices.ok ? accept(offices.value.map((office) => stateOf(state, ctx, office))) : offices;
}

/** Confirms each office as it stands, all or none; one confirmed already is left as it is. */
// canon:8a58kc — Places and offices
// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
export async function confirmOfficesRun(
  state: OrgState,
  ctx: CallContext,
  given: unknown,
): Answer<readonly OfficeState[], "arguments_malformed" | "not_an_administrator" | "entity_refused"> {
  const args = parseOffices(given);
  if (!args.ok) return args;
  if (!administers(ctx)) return refuse("not_an_administrator");
  const offices = officesNamed(state, ctx, args.value.offices);
  if (!offices.ok) return offices;
  return inTransaction(state, ctx, (tx) => {
    for (const office of new Set(offices.value)) {
      const act = latestAct(state, office);
      if (act === undefined || correctedTo(act) !== null) hold(state, tx, ctx, office, null);
    }
    return accept(offices.value.map((office) => stateOf(state, ctx, office)));
  });
}

/** Corrects an office to the one it really is; one corrected to that one already is left as it is. */
// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
export async function correctOfficeRun(
  state: OrgState,
  ctx: CallContext,
  given: unknown,
): Answer<OfficeState, "arguments_malformed" | "not_an_administrator" | "entity_refused"> {
  const args = parseCorrectOffice(given);
  if (!args.ok) return args;
  if (!administers(ctx)) return refuse("not_an_administrator");
  const office = officeAt(state, ctx, args.value.office);
  if (office === null) return refuse("entity_refused", aboutField("office"));
  const to = officeAt(state, ctx, args.value.to);
  if (to === null || to === office || correctedTo(latestAct(state, to)) !== null)
    return refuse("entity_refused", aboutField("to"));
  return inTransaction(state, ctx, (tx) => {
    if (correctedTo(latestAct(state, office)) !== to) hold(state, tx, ctx, office, to);
    return accept(stateOf(state, ctx, office));
  });
}
