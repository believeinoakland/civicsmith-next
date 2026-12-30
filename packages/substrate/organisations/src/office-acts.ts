// Where an office comes from and how it stands: seeded from a profile, named by a member, confirmed, or corrected to
// another. The office itself is an entity of `substrate/entities`, which learns nothing of it.
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { EntityId } from "@civicsmith/substrate-entities";
import type { OfficeReading, OfficeState } from "../contract.ts";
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

/** An office and each that corrections lead to from it, in that order, by the latest act on each as `latest` gives it.
 *  No act makes corrections lead back to an office they passed; were they to, this ends at the last one before that. */
function followed(office: EntityId, latest: (office: EntityId) => Row | undefined): ReadonlySet<EntityId> {
  const passed = new Set<EntityId>();
  for (let next: EntityId | null = office; next !== null && !passed.has(next); ) {
    passed.add(next);
    next = correctedTo(latest(next));
  }
  return passed;
}
const followedNow = (state: OrgState, office: EntityId): ReadonlySet<EntityId> =>
  followed(office, (one) => latestAct(state, one));

/** The last office that corrections lead to from an office, itself where it is not corrected. */
export const lastOf = (state: OrgState, office: EntityId): EntityId => [...followedNow(state, office)].at(-1) ?? office;
/** The same by the latest act on each as a map holds it, while the acts are gone through again. */
const lastBy = (latest: ReadonlyMap<EntityId, Row>, office: EntityId): EntityId =>
  [...followed(office, (one) => latest.get(one))].at(-1) ?? office;

/** Every office read now as the same one as an office, that one and itself among them. */
export function readAlike(state: OrgState, office: EntityId): readonly EntityId[] {
  const alike = new Set([lastOf(state, office)]);
  // Those found on the way are gone through too: a set gives what is added to it while it is read.
  for (const to of alike)
    for (const { office: one } of state.rows(
      sql`SELECT office FROM ${OFFICE_ACT} AS a WHERE corrected_to = ${to} AND seq = (SELECT MAX(seq) FROM ${OFFICE_ACT} WHERE office = a.office) ORDER BY seq`,
    ))
      alike.add(text(one) as EntityId);
  return [...alike];
}

/** Every other office that an act after a place made be read as the same one as an office, each once, in the order it
 *  first came so, worked out by going through the acts since again: a correction alone joins any, so it alone is looked
 *  at from both sides. */
// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
export function readAlikeSince(state: OrgState, office: EntityId, place: number): readonly EntityId[] {
  const since = state.rows(sql`SELECT * FROM ${OFFICE_ACT} WHERE seq > ${place} ORDER BY seq`);
  if (since.every((act) => correctedTo(act) === null)) return [];
  const stood = state.rows(
    sql`SELECT * FROM ${OFFICE_ACT} AS a WHERE corrected_to IS NOT NULL AND seq = (SELECT MAX(seq) FROM ${OFFICE_ACT} WHERE office = a.office AND seq <= ${place})`,
  );
  const latest = new Map(stood.map((act) => [text(act.office) as EntityId, act]));
  const alike = (): ReadonlySet<EntityId> => {
    const last = lastBy(latest, office);
    return new Set([last, ...[...latest.keys()].filter((one) => lastBy(latest, one) === last)]);
  };
  const came = new Set<EntityId>();
  for (const act of since) {
    const before = correctedTo(act) === null ? null : alike();
    latest.set(text(act.office) as EntityId, act);
    if (before !== null) for (const one of alike()) if (!before.has(one)) came.add(one);
  }
  return [...came];
}

/** The place of the last act on any office, 0 where there is none. */
export const lastPlace = (state: OrgState): number =>
  Number(state.rows(sql`SELECT MAX(seq) AS last FROM ${OFFICE_ACT}`)[0]?.last ?? 0);

/** Every office read in an office's place, itself first, each by the act that made it read so, worked out by going
 *  through the acts again: those on each office that a correction ever led to from it, since no other act could bear on
 *  how it reads. */
// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
export function readFor(state: OrgState, office: EntityId): readonly OfficeReading[] {
  const reached = new Set([office]);
  const acts: Row[] = [];
  // Those found on the way are gone through too: a set gives what is added to it while it is read.
  for (const one of reached)
    for (const act of state.rows(sql`SELECT * FROM ${OFFICE_ACT} WHERE office = ${one}`)) {
      acts.push(act);
      const to = correctedTo(act);
      if (to !== null) reached.add(to);
    }
  acts.sort((one, other) => Number(one.seq) - Number(other.seq));
  const latest = new Map<EntityId, Row>();
  const read: OfficeReading[] = [{ office, act: 0 }];
  for (const act of acts) {
    latest.set(text(act.office) as EntityId, act);
    const last = lastBy(latest, office);
    if (last !== read.at(-1)?.office) read.push({ office: last, act: Number(act.seq) });
  }
  return read;
}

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
    // One that leads to another of them goes first, so that none is read meanwhile as an office it leads to no more.
    const leading = (office: EntityId): number => followedNow(state, office).size;
    const inTurn = [...new Set(offices.value)].map((office) => ({ office, leads: leading(office) }));
    for (const { office } of inTurn.sort((one, other) => other.leads - one.leads)) {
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
