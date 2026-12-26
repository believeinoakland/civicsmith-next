// Declaring, revising and retiring an aspiration, a project's departures from the team's, and the reads of them.
import { type Id, parseId } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type RefusalFact } from "@civicsmith/kernel-ops";
import { allocateId, sql, type Transaction } from "@civicsmith/kernel-store";
import { personsNamedIn } from "@civicsmith/slice-inquiry";
import { type ActId, TEXT_MAX, UNDERSTANDING_PAGE_MAX } from "@civicsmith/slice-understanding";
import { readProgression } from "@civicsmith/substrate-calendar";
import { ENTITY_ID, entitySeen } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { type ArgsOf, ASPIRATION_ID } from "./declare.ts";
import {
  aspirationSeen,
  aspirationUnknown,
  departed,
  type Held,
  inForce,
  mayChange,
  one,
  scopeOf,
  sees,
  shownOf,
  stateOf,
} from "./held.ts";
import {
  actRefused,
  mayStep,
  pageOf,
  placeRefused,
  runIn,
  STEPS,
  type State,
  thinkingRefused,
  write,
  writtenBy,
} from "./state.ts";
import { AIM, ASPIRATION } from "./tables.ts";
import { accept, limitOf, must, once, refuse, textOf } from "./values.ts";

/** The most entries, and the most progressions, one aspiration names. */
export const AIMS_MAX = 50;

/** Who is named in words that every reader of them sees, and holds no public role, and was not acknowledged. */
export async function unacknowledged(
  state: State,
  ctx: CallContext,
  texts: readonly string[],
  entities: readonly string[],
  acknowledged: readonly string[],
) {
  const { persons } = await personsNamedIn(
    state.given.inquiries,
    ctx,
    texts.join("\n"),
    entities.map((entity) => ({ entity })),
  );
  const left = once(persons.map(({ person }) => person)).filter((person) => !acknowledged.includes(person));
  return left.length === 0 ? null : refuse("person_unacknowledged", { items: left });
}

// ---- what an aspiration directs work at ----

type Aims = { readonly entities: readonly string[]; readonly progressions: readonly string[] };
/** The entries and progressions named, each once; or why they can't be. A progression once declared is never taken
 *  back, so what is found here holds in the transaction that follows; an entry is asked of again there. */
async function aimsOf(state: State, ctx: CallContext, given: Aims, already: readonly string[]) {
  const aims = { entities: once(given.entities), progressions: once(given.progressions) };
  for (const field of ["entities", "progressions"] as const) {
    const size = aims[field].length;
    if (size > AIMS_MAX)
      return refuse("aims_over", {
        facts: [
          { name: "field", code: field },
          { name: "size", value: size },
          { name: "bound", value: AIMS_MAX },
        ],
      });
  }
  const facts: RefusalFact[] = [];
  for (const key of aims.progressions) {
    const read = await call(state.given.ops, ctx, readProgression, { key, version: null });
    if (!read.ok) facts.push({ name: "progression", value: key });
  }
  const unseen = entitiesUnseen(state, ctx, aims.entities, already);
  if (facts.length === 0 && unseen === null) return accept(aims);
  return refuse("aim_unknown", {
    ...(unseen?.items === undefined ? {} : { items: unseen.items }),
    facts: [...(unseen?.facts ?? []), ...facts],
  });
}
/** Those of the entries the call may not be told of; what the aspiration names already it is shown, and may name on. */
function entitiesUnseen(state: State, ctx: CallContext, entities: readonly string[], already: readonly string[]) {
  const items: Id<string>[] = [];
  const facts: RefusalFact[] = [];
  for (const entity of entities) {
    if (already.includes(entity) || entitySeen(state.given.entities, ctx, entity)) continue;
    const id = parseId(ENTITY_ID, entity);
    if (id.ok) items.push(id.value);
    // What has no id's form can't stand among the items.
    else facts.push({ name: "entity", value: entity });
  }
  return items.length + facts.length === 0 ? null : refuse("aim_unknown", { items, facts });
}
function keepAims(tx: Transaction, act: ActId, aims: Aims, project: string | null): void {
  for (const [kind, values] of [
    ["entity", aims.entities],
    ["progression", aims.progressions],
  ] as const)
    for (const [place, value] of values.entries())
      runIn(
        tx,
        sql`INSERT INTO ${AIM} (act, kind, place, value, project) VALUES (${act}, ${kind}, ${place}, ${value}, ${project})`,
      );
}

// ---- the acts ----

// canon:3b7er9 — Who may declare, revise or retire an aspiration, and a machine never
export async function declareRun(state: State, ctx: CallContext, args: ArgsOf<"declareAspiration">) {
  const scope: C.AspirationScope =
    args.scope.of === "me"
      ? { of: "member", member: ctx.caller }
      : args.scope.of === "team"
        ? args.scope
        : { of: "project", project: args.scope.project as Id<string> };
  const refused = mayChange(state, ctx, scope);
  if (refused !== null) return refused;
  const statement = textOf("statement", args.statement, TEXT_MAX.statement);
  if (!statement.ok) return statement;
  const aims = await aimsOf(state, ctx, args, []);
  if (!aims.ok) return aims;
  const named = await unacknowledged(state, ctx, [statement.value.words], aims.value.entities, args.acknowledged);
  if (named !== null) return named;
  return state.transact(ctx, (tx) => {
    const again = mayChange(state, ctx, scope) ?? entitiesUnseen(state, ctx, aims.value.entities, []);
    if (again !== null) return again;
    const project = scope.of === "project" ? scope.project : null;
    const year = new Date(state.given.clock.now()).getUTCFullYear();
    const aspiration: C.AspirationId = must(allocateId(tx, ASPIRATION_ID, year, null), "an aspiration's id");
    const act = write(state, tx, ctx, {
      did: "declared",
      thing: aspiration,
      project,
      texts: { statement: statement.value },
    });
    keepAims(tx, act, aims.value, project);
    runIn(
      tx,
      sql`INSERT INTO ${ASPIRATION} (aspiration, project, member, declared, said) VALUES (${aspiration}, ${project}, ${scope.of === "member" ? scope.member : null}, ${act}, ${act})`,
    );
    return accept({ aspiration: shownNow(state, aspiration) });
  });
}
/** An aspiration as it stands once this act has written. */
const shownNow = (state: State, aspiration: string): C.Aspiration => {
  const held = one(state, aspiration);
  return shownOf(state, must(held === null ? refuse("aspiration_missing") : accept(held), aspiration));
};

/** The aspiration a member would change, held still and theirs to change; or why not. What the caller may not see is
 *  told of first. */
function toChange(state: State, ctx: CallContext, asked: string) {
  const held = aspirationSeen(state, ctx, asked);
  if (held === null) return aspirationUnknown(asked);
  const refused = mayChange(state, ctx, scopeOf(held));
  if (refused?.code === "not_your_aspiration") return refuse(refused.code, { items: [held.aspiration] });
  if (refused !== null) return refused;
  return accept(held);
}
const retiredAlready = (held: Held) => refuse("aspiration_retired", { items: [held.aspiration] });

export async function reviseRun(state: State, ctx: CallContext, args: ArgsOf<"reviseAspiration">) {
  const judge = () => {
    const held = toChange(state, ctx, args.aspiration);
    if (!held.ok) return held;
    if (!mayStep(STEPS.aspiration.revised, stateOf(held.value))) return retiredAlready(held.value);
    return wasRead(state, held.value.said, args.was) ? held : refuse("moved", { items: [held.value.aspiration] });
  };
  const first = judge();
  if (!first.ok) return first;
  const statement = textOf("statement", args.statement, TEXT_MAX.statement);
  if (!statement.ok) return statement;
  const why = textOf("reason", args.reason, TEXT_MAX.reason);
  if (!why.ok) return why;
  const aims = await aimsOf(state, ctx, args, first.value.entities);
  if (!aims.ok) return aims;
  const words = [statement.value.words, why.value.words];
  const named = await unacknowledged(state, ctx, words, aims.value.entities, args.acknowledged);
  if (named !== null) return named;
  return state.transact(ctx, (tx) => {
    const held = judge();
    if (!held.ok) return held;
    const unseen = entitiesUnseen(state, ctx, aims.value.entities, held.value.entities);
    if (unseen !== null) return unseen;
    const { aspiration, project } = held.value;
    const act = write(state, tx, ctx, {
      did: "revised",
      thing: aspiration,
      project,
      texts: { statement: statement.value, why: why.value },
    });
    keepAims(tx, act, aims.value, project);
    runIn(tx, sql`UPDATE ${ASPIRATION} SET said = ${act} WHERE aspiration = ${aspiration}`);
    return accept({ aspiration: shownNow(state, aspiration) });
  });
}
/** Whether the member read what stands: the act that wrote it, or `null` for words that were expunged by then. The act
 *  stays when its words go, so an act alone doesn't say that they were read as they are. */
export const wasRead = (state: State, said: ActId, was: string | null): boolean =>
  was === (writtenBy(state, said, "statement").words === null ? null : said);

export async function retireRun(state: State, ctx: CallContext, args: ArgsOf<"retireAspiration">) {
  return state.transact(ctx, (tx) => {
    const held = toChange(state, ctx, args.aspiration);
    if (!held.ok) return held;
    if (!mayStep(STEPS.aspiration.retired, stateOf(held.value))) return retiredAlready(held.value);
    const taught = textOf("taught", args.taught, TEXT_MAX.reason);
    if (!taught.ok) return taught;
    const { aspiration, project } = held.value;
    const act = write(state, tx, ctx, { did: "retired", thing: aspiration, project, texts: { taught: taught.value } });
    runIn(tx, sql`UPDATE ${ASPIRATION} SET retired = ${act} WHERE aspiration = ${aspiration}`);
    return accept({ aspiration: shownNow(state, aspiration) });
  });
}

/** The aspiration an act rests on, held still. */
export function reliedOn(state: State, ctx: CallContext, asked: string) {
  const held = aspirationSeen(state, ctx, asked);
  if (held === null) return aspirationUnknown(asked);
  return mayStep(STEPS.aspiration.relied_on, stateOf(held)) ? accept(held) : retiredAlready(held);
}

// canon:h0msnz — An aspiration is scoped to the team, a project or a member
export async function departRun(state: State, ctx: CallContext, args: ArgsOf<"departFromAspiration">) {
  return state.transact(ctx, (tx) => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const place = placeRefused(state, ctx, args.project);
    if (place !== null) return place;
    const held = aspirationSeen(state, ctx, args.aspiration);
    if (held === null) return aspirationUnknown(args.aspiration);
    if (held.project !== null || held.member !== null) return refuse("not_the_teams", { items: [held.aspiration] });
    const standing = reliedOn(state, ctx, args.aspiration);
    if (!standing.ok) return standing;
    const did = args.departs ? "departed" : "returned";
    if (!mayStep(STEPS.departure[did], departed(state, args.project).has(held.aspiration) ? "departs" : "holds"))
      return refuse("departure_unchanged", { items: [held.aspiration] });
    const why = textOf("reason", args.reason, TEXT_MAX.reason);
    if (!why.ok) return why;
    write(state, tx, ctx, { did, thing: held.aspiration, project: args.project, texts: { why: why.value } });
    return accept({ departs: args.departs });
  });
}

// ---- the reads ----

// canon:9f1kdg — There is no arbiter and no precedence among aspirations
export async function aspirationsRun(state: State, ctx: CallContext, args: ArgsOf<"aspirations">) {
  const { project, members, retired } = args;
  if (project !== null) {
    const refused = thinkingRefused(state, ctx, project);
    if (refused !== null) return refused;
  }
  const found = inForce(state, { project, members: members ? "every" : { member: ctx.caller }, retired }).filter(
    (held) => sees(ctx, held),
  );
  const list = JSON.stringify(["aspirations", project, members, retired]);
  const asked = { after: args.after, limit: limitOf(args.limit, UNDERSTANDING_PAGE_MAX) };
  const page = pageOf(state, list, asked, found, (held) => [held.n], 1);
  if (!page.ok) return page;
  const departures: C.Departure[] = [];
  for (const act of project === null ? [] : departed(state, project).values()) {
    const held = one(state, act.thing);
    if (held === null || (held.retired !== null && !retired)) continue;
    departures.push({
      aspiration: shownOf(state, held),
      why: writtenBy(state, act.act, "why"),
      by: act.by,
      at: act.at,
    });
  }
  return accept({
    items: page.value.items.map((held) => shownOf(state, held)),
    next: page.value.next,
    departures,
  });
}

export async function readRun(state: State, ctx: CallContext, args: ArgsOf<"readAspiration">) {
  const held = aspirationSeen(state, ctx, args.aspiration);
  return held === null ? aspirationUnknown(args.aspiration) : accept({ aspiration: shownOf(state, held) });
}
