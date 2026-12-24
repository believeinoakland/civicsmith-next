// Aspirations: the team's, a project's and each member's own; what a project departs from; and which of them are in
// force for work.
import { canonicalJson, type Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { readProgression } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import type { ActRefused } from "./hypotheses.ts";
import { ASPIRATION_ID, aspirationId, newAct, newId } from "./ids.ts";
import { AIMS_MAX, TEXT_MAX, UNDERSTANDING_PAGE_MAX } from "./limits.ts";
import { looked } from "./noticed.ts";
import { type Answer, accept, type Judged, refuse, refuseOf } from "./outcome.ts";
import { pageOf, readAfter } from "./positions.ts";
import { Eyes } from "./sight.ts";
import { actRefused, isSession, positionRefused, runIn, tell, type UnderstandingState } from "./state.ts";
import { ASPIRATION, DEPARTURE, PURSUED } from "./tables.ts";
import { bit, json, limitOf, textOrNull } from "./values.ts";
import { keepWords, personsMeant, wordingOf, written } from "./wording.ts";

type Shown = { readonly aspiration: C.Aspiration };
type Session = "arguments_malformed" | "not_a_session";

// ---- as they are read ----

export const entitiesOf = (row: Row): readonly string[] => json(row.entities);
export const progressionsOf = (row: Row): readonly string[] => json(row.progressions);

export function shownOf(state: UnderstandingState, row: Row): C.Aspiration {
  const id = String(row.aspiration);
  const of = String(row.scope);
  const scope = (
    of === "project"
      ? { of, project: String(row.project) }
      : of === "member"
        ? { of, member: String(row.member) }
        : { of }
  ) as C.AspirationScope;
  const retired = state.row(sql`SELECT * FROM ${PURSUED} WHERE aspiration = ${id} AND did = 'retired'`);
  return {
    aspiration: id as C.AspirationId,
    scope,
    statement: written(state, row.words_act, "statement"),
    entities: entitiesOf(row) as C.Aspiration["entities"],
    progressions: progressionsOf(row) as C.Aspiration["progressions"],
    state: String(row.state) as C.AspirationState,
    by: String(row.by_actor) as Actor,
    at: String(row.at) as Instant,
    changedAt: String(row.changed_at) as Instant,
    retired:
      retired === null
        ? null
        : {
            taught: written(state, retired.act, "taught"),
            by: String(retired.by_actor) as Actor,
            at: String(retired.at) as Instant,
          },
  };
}
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const aspirationSeen = (eyes: Eyes, value: unknown): Row | null => {
  const id = aspirationId(value);
  return id === null ? null : eyes.aspiration(id);
};
const shownNow = (state: UnderstandingState, ctx: CallContext, id: string): Shown => {
  const row = new Eyes(state, ctx).aspiration(id);
  if (row === null) throw new TypeError("understanding: an aspiration just written is not seen by who wrote it");
  return { aspiration: shownOf(state, row) };
};

// ---- who may ----

type Whose = { readonly scope: string; readonly project: string | null; readonly member: string | null };
/** Why the caller may not declare, revise or retire an aspiration of that scope. */
// canon:3b7er9 — Who may declare, revise or retire an aspiration, and a machine never
// canon:y830vm — An administrator's powers beyond membership, and nothing else
function barred(
  state: UnderstandingState,
  ctx: CallContext,
  { scope, project, member }: Whose,
): "not_a_session" | C.NotTheirsToDeclare | null {
  if (!isSession(ctx)) return "not_a_session";
  if (scope === "team") return ctx.sight.administers ? null : "not_an_administrator";
  if (scope === "member") return member === ctx.caller ? null : "not_your_aspiration";
  return actRefused(state, ctx) ?? positionRefused(state, ctx, project);
}
const whoseOf = (row: Row): Whose => ({
  scope: String(row.scope),
  project: textOrNull(row.project),
  member: textOrNull(row.member),
});

// ---- what one says ----

type Asked = {
  readonly statement: C.Wording;
  readonly entities: readonly string[];
  readonly progressions: readonly string[];
  readonly acknowledged: readonly string[];
};
type AskedRefused = C.AimUnknown | C.AimsOver | "person_unacknowledged" | C.TextMalformed;
type Said = {
  readonly statement: C.Wording;
  readonly entities: readonly string[];
  readonly progressions: readonly string[];
};
async function saidRead(eyes: Eyes, asked: Asked): Promise<Judged<Said, AskedRefused>> {
  const [entities, progressions] = [[...new Set(asked.entities)], [...new Set(asked.progressions)]];
  if (entities.length > AIMS_MAX || progressions.length > AIMS_MAX) return refuse("aims_over");
  const unknown = entities.filter((id) => eyes.entity(id) === null);
  for (const key of progressions)
    if ((await looked(eyes, readProgression, { key, version: null })) === null) unknown.push(key);
  if (unknown.length > 0) return refuseOf("aim_unknown", unknown);
  const statement = wordingOf(asked.statement, TEXT_MAX.statement);
  if (statement === null) return refuse("text_malformed");
  const subjects = entities.map((entity) => ({ entity }));
  const meant = await personsMeant(eyes, statement.words, subjects, asked.acknowledged);
  return meant.ok ? accept({ statement, entities, progressions }) : meant;
}

type Act = {
  readonly aspiration: string;
  readonly project: string | null;
  readonly did: "declared" | "revised" | "retired" | "dead_end";
  readonly words: readonly (readonly ["statement" | "why" | "taught" | "note", C.Wording])[];
};
/** Keeps an act in an aspiration's pursuit record. */
// canon:7wj7d7 — An aspiration keeps a pursuit record, dead ends included, that survives its retirement
export function keepPursued(state: UnderstandingState, tx: Transaction, ctx: CallContext, act: Act): string {
  const { aspiration, project, did, words } = act;
  const id = newAct(state);
  runIn(
    tx,
    sql`INSERT INTO ${PURSUED} (act, aspiration, project, did, by_actor, at) VALUES (${id}, ${aspiration}, ${project}, ${did}, ${ctx.caller}, ${state.instant()})`,
  );
  const kind = did === "dead_end" ? "dead_end" : "aspiration";
  for (const [field, given] of words)
    keepWords(tx, { act: id, field, kind, thing: aspiration, bundle: project }, given);
  tell(state, tx, { did: "aspiration_changed", by: ctx.caller, project, of: aspiration });
  return id;
}

// ---- the acts ----

export async function declareRun(
  state: UnderstandingState,
  ctx: CallContext,
  args: Asked & {
    readonly scope: { readonly of: "team" | "me" } | { readonly of: "project"; readonly project: string };
  },
): Answer<Shown, Session | C.NotTheirsToDeclare | AskedRefused> {
  const { scope } = args;
  const whose: Whose = {
    scope: scope.of === "me" ? "member" : scope.of,
    project: scope.of === "project" ? scope.project : null,
    member: scope.of === "me" ? ctx.caller : null,
  };
  const refused = barred(state, ctx, whose);
  if (refused !== null) return refuse(refused);
  const said = await saidRead(new Eyes(state, ctx), args);
  if (!said.ok) return said;
  const done = state.transact(ctx, (tx): Judged<string, "not_a_session" | C.NotTheirsToDeclare> => {
    const again = barred(state, ctx, whose);
    if (again !== null) return refuse(again);
    const [id, at] = [newId(state, tx, ASPIRATION_ID), state.instant()];
    const { statement, entities, progressions } = said.value;
    const act = keepPursued(state, tx, ctx, {
      aspiration: id,
      project: whose.project,
      did: "declared",
      words: [["statement", statement]],
    });
    runIn(
      tx,
      sql`INSERT INTO ${ASPIRATION} (aspiration, scope, project, member, entities, progressions, words_act, state, by_actor, at, changed_at) VALUES (${id}, ${whose.scope}, ${whose.project}, ${whose.member}, ${canonicalJson(entities)}, ${canonicalJson(progressions)}, ${act}, 'held', ${ctx.caller}, ${at}, ${at})`,
    );
    return accept(id);
  });
  return done.ok ? accept(shownNow(state, ctx, done.value)) : done;
}

type Held = "not_a_session" | C.NotTheirsToDeclare | C.AspirationUnknown | C.AspirationRetired;
/** An aspiration the caller may change, or why they may not. */
// canon:vtmew6 — An aspiration moves only from held to retired, a goal only from open to closed
function ownHeld(state: UnderstandingState, ctx: CallContext, id: string): Judged<Row, Held> {
  if (!isSession(ctx)) return refuse("not_a_session");
  const row = aspirationSeen(new Eyes(state, ctx), id);
  if (row === null) return refuse("aspiration_unknown");
  const refused = barred(state, ctx, whoseOf(row));
  if (refused !== null) return refuse(refused);
  return row.state === "retired" ? refuse("aspiration_retired") : accept(row);
}

export async function reviseRun(
  state: UnderstandingState,
  ctx: CallContext,
  args: Asked & { readonly aspiration: string; readonly reason: C.Wording; readonly was: string },
): Answer<Shown, Session | Held | C.Moved | AskedRefused> {
  const judge = (): Judged<Row, Held | C.Moved> => {
    const row = ownHeld(state, ctx, args.aspiration);
    return row.ok && row.value.words_act !== args.was ? refuse("moved") : row;
  };
  const first = judge();
  if (!first.ok) return first;
  const said = await saidRead(new Eyes(state, ctx), args);
  if (!said.ok) return said;
  const why = wordingOf(args.reason, TEXT_MAX.reason);
  if (why === null) return refuse("text_malformed");
  const done = state.transact(ctx, (tx): Judged<string, Held | C.Moved> => {
    const again = judge();
    if (!again.ok) return again;
    const aspiration = String(again.value.aspiration);
    const { statement, entities, progressions } = said.value;
    const act = keepPursued(state, tx, ctx, {
      aspiration,
      project: textOrNull(again.value.project),
      did: "revised",
      words: [
        ["statement", statement],
        ["why", why],
      ],
    });
    runIn(
      tx,
      sql`UPDATE ${ASPIRATION} SET entities = ${canonicalJson(entities)}, progressions = ${canonicalJson(progressions)}, words_act = ${act}, changed_at = ${state.instantAfter(String(again.value.changed_at))} WHERE aspiration = ${aspiration}`,
    );
    return accept(aspiration);
  });
  return done.ok ? accept(shownNow(state, ctx, done.value)) : done;
}

// canon:3dvba9 — Retiring an aspiration states what it taught; a dead end carries the member's note
export async function retireRun(
  state: UnderstandingState,
  ctx: CallContext,
  args: { readonly aspiration: string; readonly taught: C.Wording },
): Answer<Shown, Session | Held | C.TextMalformed> {
  const done = state.transact(ctx, (tx): Judged<string, Held | C.TextMalformed> => {
    const row = ownHeld(state, ctx, args.aspiration);
    if (!row.ok) return row;
    const taught = wordingOf(args.taught, TEXT_MAX.reason);
    if (taught === null) return refuse("text_malformed");
    const aspiration = String(row.value.aspiration);
    const project = textOrNull(row.value.project);
    keepPursued(state, tx, ctx, { aspiration, project, did: "retired", words: [["taught", taught]] });
    runIn(
      tx,
      sql`UPDATE ${ASPIRATION} SET state = 'retired', changed_at = ${state.instantAfter(String(row.value.changed_at))} WHERE aspiration = ${aspiration}`,
    );
    return accept(aspiration);
  });
  return done.ok ? accept(shownNow(state, ctx, done.value)) : done;
}

// ---- departures ----

/** The latest a project said of an aspiration of the team's, where it departs from it. */
function departed(state: UnderstandingState, project: string, aspiration: string): Row | null {
  const row = state.row(
    sql`SELECT * FROM ${DEPARTURE} WHERE project = ${project} AND aspiration = ${aspiration} ORDER BY n DESC LIMIT 1`,
  );
  return row !== null && bit(row.departs) ? row : null;
}

// canon:h0msnz — An aspiration is scoped to the team, a project or a member
export async function departRun(
  state: UnderstandingState,
  ctx: CallContext,
  args: {
    readonly project: string;
    readonly aspiration: string;
    readonly departs: boolean;
    readonly reason: C.Wording;
  },
): Answer<
  { readonly departs: boolean },
  | ActRefused
  | "project_absent"
  | "not_a_participant"
  | "not_joined"
  | C.AspirationUnknown
  | C.AspirationRetired
  | C.NotTheTeams
  | C.DepartureUnchanged
  | C.TextMalformed
> {
  return state.transact(ctx, (tx): Awaited<ReturnType<typeof departRun>> => {
    const { project, departs } = args;
    const refused = actRefused(state, ctx) ?? positionRefused(state, ctx, project);
    if (refused !== null) return refuse(refused);
    const row = aspirationSeen(new Eyes(state, ctx), args.aspiration);
    if (row === null) return refuse("aspiration_unknown");
    if (row.scope !== "team") return refuse("not_the_teams");
    if (row.state === "retired") return refuse("aspiration_retired");
    const aspiration = String(row.aspiration);
    if ((departed(state, project, aspiration) !== null) === departs) return refuse("departure_unchanged");
    const reason = wordingOf(args.reason, TEXT_MAX.reason);
    if (reason === null) return refuse("text_malformed");
    const act = newAct(state);
    runIn(
      tx,
      sql`INSERT INTO ${DEPARTURE} (act, aspiration, project, departs, by_actor, at) VALUES (${act}, ${aspiration}, ${project}, ${departs ? 1 : 0}, ${ctx.caller}, ${state.instant()})`,
    );
    keepWords(tx, { act, field: "why", kind: "departure", thing: aspiration, bundle: project }, reason);
    tell(state, tx, { did: "aspiration_changed", by: ctx.caller, project, of: aspiration });
    return accept({ departs });
  });
}

// ---- the lists ----

const held = (state: UnderstandingState): readonly Row[] =>
  state.rows(sql`SELECT * FROM ${ASPIRATION} WHERE state = 'held' ORDER BY n`);
/** The aspirations in force for a project's work: the team's it holds, and its own. For no project, the team's, and
 *  those of any project given. A member's own never counts. */
// canon:9f1kdg — There is no arbiter and no precedence among aspirations
export const inForceFor = (
  state: UnderstandingState,
  project: string | null,
  any: (project: string) => boolean,
): readonly Row[] =>
  held(state).filter((row) => {
    if (row.scope === "member") return false;
    if (row.scope === "project") return project === null ? any(String(row.project)) : row.project === project;
    return project === null || departed(state, project, String(row.aspiration)) === null;
  });
export const heldBy = (state: UnderstandingState, member: string): readonly Row[] =>
  held(state).filter((row) => row.scope === "member" && row.member === member);

export async function listRun(
  state: UnderstandingState,
  ctx: CallContext,
  args: {
    readonly project: string | null;
    readonly members: boolean;
    readonly retired: boolean;
    readonly after: string | null;
    readonly limit: number;
  },
): Answer<
  C.UnderstandingPage<C.Aspiration> & { readonly departures: readonly C.Departure[] },
  "project_absent" | C.PositionMalformed
> {
  const eyes = new Eyes(state, ctx);
  const { project, members, retired } = args;
  if (project !== null && !eyes.learnsOf(project)) return refuse("project_absent");
  const list = ["aspirations", project, members, retired];
  const from = readAfter<number>(state, list, args.after);
  if (!from.ok) return from;
  const all = state.rows(sql`SELECT * FROM ${ASPIRATION} ORDER BY n`);
  const departure = (row: Row): Row | null =>
    project === null || row.scope !== "team" ? null : departed(state, project, String(row.aspiration));
  const isAsked = (row: Row): boolean => {
    if (row.state === "retired" && !retired) return false;
    if (row.scope === "project") return row.project === project;
    if (row.scope === "member") return members || row.member === ctx.caller;
    return departure(row) === null;
  };
  const page = await pageOf(
    state,
    list,
    all.filter((row) => Number(row.n) > (from.value ?? 0)),
    limitOf(args.limit, UNDERSTANDING_PAGE_MAX),
    ({ n }) => Number(n),
    (row) => (isAsked(row) ? shownOf(state, row) : null),
  );
  const departures = all.flatMap((row): readonly C.Departure[] => {
    const one = departure(row);
    if (one === null || (row.state === "retired" && !retired)) return [];
    return [
      {
        aspiration: shownOf(state, row),
        why: written(state, one.act, "why"),
        by: String(one.by_actor) as Actor,
        at: String(one.at) as Instant,
      },
    ];
  });
  return accept({ ...page, departures });
}

export async function readRun(
  state: UnderstandingState,
  ctx: CallContext,
  args: { readonly aspiration: string },
): Answer<Shown, C.AspirationUnknown> {
  const row = aspirationSeen(new Eyes(state, ctx), args.aspiration);
  return row === null ? refuse("aspiration_unknown") : accept({ aspiration: shownOf(state, row) });
}
