// The aspirations as they are held: who sees one, who may change one, which are in force where, and whether one directs
// work at something.
import { type Id, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import { questionOf } from "@civicsmith/slice-inquiry";
import type { ActId } from "@civicsmith/slice-understanding";
import { type ProgressionKey, progressionsHolding } from "@civicsmith/substrate-calendar";
import type { EntityId } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { ASPIRATION_ID } from "./declare.ts";
import {
  type Act,
  actHeld,
  actOf,
  actRefused,
  DIDS,
  isInside,
  lastOf,
  mayLearn,
  placeRefused,
  readsThinking,
  type State,
  sessionRefused,
  writtenBy,
} from "./state.ts";
import { ACT, AIM, ASPIRATION } from "./tables.ts";
import { accept, must, type RefusedWith, refuse } from "./values.ts";

/** An aspiration as it is held: whose it is, by `project` or `member`, the team's where both are `null`; and the acts
 *  that declared it, wrote its present words and retired it. */
export type Held = {
  readonly n: number;
  readonly aspiration: C.AspirationId;
  readonly project: Id<string> | null;
  readonly member: C.Aspiration["by"] | null;
  readonly declared: ActId;
  readonly said: ActId;
  readonly retired: ActId | null;
  readonly entities: readonly EntityId[];
  readonly progressions: readonly ProgressionKey[];
};

const heldOf = (row: Row, aims: readonly Row[]): Held => {
  const valuesOf = (kind: string) => aims.filter((aim) => aim.kind === kind).map((aim) => String(aim.value));
  return {
    n: Number(row.n),
    aspiration: row.aspiration,
    project: row.project,
    member: row.member,
    declared: row.declared,
    said: row.said,
    retired: row.retired,
    entities: valuesOf("entity"),
    progressions: valuesOf("progression"),
  } as unknown as Held;
};
/** One aspiration, whoever may see it. */
export function one(state: State, aspiration: string): Held | null {
  const [row] = state.rows(sql`SELECT * FROM ${ASPIRATION} WHERE aspiration = ${aspiration}`);
  if (row === undefined) return null;
  return heldOf(row, state.rows(sql`SELECT kind, value FROM ${AIM} WHERE act = ${row.said ?? null} ORDER BY place`));
}
/** Every aspiration, in the order declared, whoever may see it; the retired among them where they are asked for. */
function every(state: State, retired: boolean): readonly Held[] {
  const aims = new Map<unknown, Row[]>();
  for (const aim of state.rows(
    sql`SELECT m.act, m.kind, m.value FROM ${AIM} m JOIN ${ASPIRATION} a ON a.said = m.act ORDER BY m.place`,
  )) {
    const held = aims.get(aim.act);
    if (held === undefined) aims.set(aim.act, [aim]);
    else held.push(aim);
  }
  return state
    .rows(sql`SELECT * FROM ${ASPIRATION} WHERE retired IS NULL OR ${Number(retired)} = 1 ORDER BY n`)
    .map((row) => heldOf(row, aims.get(row.said) ?? []));
}

/** Whether the call may see an aspiration: the team's and each member's own, whoever is inside; a project's, whoever may
 *  read its thinking. */
// canon:f0w48t — A non-participant asking about a discoverable project is told only that
export const sees = (ctx: CallContext, held: Held): boolean =>
  isInside(ctx) && (held.project === null || readsThinking(ctx, held.project));
/** The only way to an aspiration for a call: one it may not see is not there for it. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function aspirationSeen(state: State, ctx: CallContext, asked: unknown): Held | null {
  const id = parseId(ASPIRATION_ID, asked);
  const held = id.ok ? one(state, id.value) : null;
  return held !== null && sees(ctx, held) ? held : null;
}
/** The refusal of an aspiration the call was given no sight of, which names what was asked where it has an id's form. */
export function aspirationUnknown(asked: string): RefusedWith<"aspiration_unknown"> {
  const id = parseId(ASPIRATION_ID, asked);
  return refuse("aspiration_unknown", id.ok ? { items: [id.value] } : {});
}
export const stateOf = (held: Held): C.AspirationState => (held.retired === null ? "held" : "retired");
export const scopeOf = (held: Held): C.AspirationScope =>
  held.project !== null
    ? { of: "project", project: held.project }
    : held.member !== null
      ? { of: "member", member: held.member }
      : { of: "team" };

/** The act a row points at, which is there as long as the row is. */
export const actAt = (state: State, act: ActId): Act => {
  const held = actHeld(state, act);
  return must(held === null ? refuse("act_missing") : accept(held), `the act ${act}`);
};
export function shownOf(state: State, held: Held): C.Aspiration {
  const declared = actAt(state, held.declared);
  const retired = held.retired === null ? null : actAt(state, held.retired);
  const last = retired ?? (held.said === held.declared ? declared : actAt(state, held.said));
  return {
    aspiration: held.aspiration,
    scope: scopeOf(held),
    statement: writtenBy(state, held.said, "statement"),
    entities: held.entities,
    progressions: held.progressions,
    state: stateOf(held),
    by: declared.by,
    at: declared.at,
    changedAt: last.at,
    retired:
      retired === null ? null : { taught: writtenBy(state, retired.act, "taught"), by: retired.by, at: retired.at },
  };
}

/** Why the caller may not declare, revise or retire an aspiration of this scope. */
// canon:3b7er9 — Who may declare, revise or retire an aspiration, and a machine never
// canon:y830vm — An administrator's powers beyond membership, and nothing else
export function mayChange(state: State, ctx: CallContext, scope: C.AspirationScope) {
  if (scope.of === "member") {
    const refused = sessionRefused(ctx) ?? (scope.member === ctx.caller ? null : "not_your_aspiration");
    return refused === null ? null : refuse(refused);
  }
  const refused = sessionRefused(ctx);
  if (refused !== null) return refuse(refused);
  if (scope.of === "team")
    return state.given.custody().administrators.includes(ctx.caller) ? null : refuse("not_an_administrator");
  const place = placeRefused(state, ctx, scope.project);
  if (place !== null) return place;
  const capability = actRefused(state, ctx);
  return capability === null ? null : refuse(capability);
}

// ---- what is in force, and what it directs work at ----

/** The act by which each project last departed from an aspiration of the team's or held it again, of one project or of
 *  every one. */
const lastDepartures = (state: State, project: string | null): readonly Act[] =>
  lastOf(
    state
      .rows(
        sql`SELECT * FROM ${ACT} WHERE did IN ('departed', 'returned') AND (${project} IS NULL OR project = ${project})`,
      )
      .map(actOf),
  );
/** The aspirations of the team's that a project departs from now, each with the act by which. */
// canon:h0msnz — An aspiration is scoped to the team, a project or a member
export const departed = (state: State, project: string): ReadonlyMap<string, Act> =>
  new Map(
    lastDepartures(state, project)
      .filter((act) => act.did === "departed")
      .map((act) => [act.thing, act]),
  );

/** Whether an aspiration counts in a project: the team's, unless the project departs from it; the project's own; and a
 *  member's own, where that member has joined the project. */
// canon:h0msnz — An aspiration is scoped to the team, a project or a member
export function countsIn(state: State, held: Held, project: Id<string>, departures: ReadonlyMap<string, Act>): boolean {
  if (held.member !== null) return state.given.joined(project, held.member);
  return held.project === null ? !departures.has(held.aspiration) : held.project === project;
}

/** Where, and whose, aspirations are asked for: in a project, outside any (`null`), or wherever they are (`any`); and
 *  no member's own, one member's, or every member's. */
export type Where = {
  readonly project: string | null | { readonly any: true };
  readonly members: "none" | "every" | { readonly member: string };
  readonly retired?: boolean;
};
/** The aspirations in force there, in the order declared, which says nothing of precedence: the one place that answers
 *  it. It applies no sight. */
// canon:9f1kdg — There is no arbiter and no precedence among aspirations
export function inForce(state: State, { project, members, retired = false }: Where): readonly Held[] {
  const departures = typeof project === "string" ? departed(state, project) : new Map<string, Act>();
  return every(state, retired).filter((held) => {
    if (held.member !== null) return members === "every" || (members !== "none" && members.member === held.member);
    if (project === null) return held.project === null;
    return typeof project === "string" ? countsIn(state, held, project as Id<string>, departures) : true;
  });
}

/** What work over something is over, as an aspiration may name it: entries, and progressions; and whether it is over a
 *  question. */
export type Targets = {
  readonly ofQuestion: boolean;
  readonly entities: ReadonlySet<string>;
  readonly progressions: ReadonlySet<string>;
};
/** An entry itself; the entries a question is about; and the progressions a document or an event stands in, asked once,
 *  under any id of the event. It waits for nothing. */
export function targetsOf(state: State, ctx: CallContext, over: Id<string>): Targets {
  const entities = new Set<string>([over]);
  const question = questionOf(state.given.inquiries, ctx, over);
  if (question.ok) for (const one of question.value.about) if ("entity" in one) entities.add(one.entity);
  return {
    ofQuestion: question.ok,
    entities,
    progressions: new Set(question.ok ? [] : progressionsHolding(state.given.calendar, ctx, over)),
  };
}
/** Whether an aspiration directs work at what the work is over. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
export const directs = (held: Held, targets: Targets): boolean =>
  held.entities.some((entity) => targets.entities.has(entity)) ||
  held.progressions.some((progression) => targets.progressions.has(progression));

/** Every act on a thing, or on a pair it is in, the last first. */
export const actsOn = (state: State, thing: string): readonly Act[] =>
  state.rows(sql`SELECT * FROM ${ACT} WHERE thing = ${thing} OR other = ${thing} ORDER BY n DESC`).map(actOf);
/** Whether the call sees an act: a pair's, whoever sees both; that, a departure and a dead end, where one was done in a
 *  project, whoever may read its thinking too; a link, whoever may learn of the project; what else was done on a goal, whoever is inside. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export function seesAct(state: State, ctx: CallContext, act: Act): boolean {
  const { on } = DIDS[act.did];
  if (on === "goal") return isInside(ctx);
  if (on === "objective_link") return isInside(ctx) && act.project !== null && mayLearn(state, ctx, act.project);
  if (aspirationSeen(state, ctx, act.thing) === null) return false;
  if (on === "contact" && aspirationSeen(state, ctx, act.other) === null) return false;
  return act.project === null || readsThinking(ctx, act.project);
}
