// What was judged of a project's thinking, and what its published cases withhold the source of (rule: what was judged of
// a thing). Whatever is asked of it is asked here.
import { PROJECT_ID } from "@civicsmith/kernel-authority";
import {
  canonicalJson,
  compareInstants,
  type Id,
  type IdKind,
  type Instant,
  parseId,
  sha256,
} from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible, onProject, readBundle } from "@civicsmith/kernel-record";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import { CLOCK_ID } from "@civicsmith/slice-action-dates";
import type { PreparedCase } from "@civicsmith/slice-case-preparation";
import type { OpenedReader, OpenedTo } from "@civicsmith/slice-project-stances";
import type * as C from "../contract.ts";
import { type Mark, marksOf } from "./marks.ts";
import { publicSince, signingsOf, withheldBy } from "./signings.ts";
import { runIn, type State } from "./state.ts";
import { COVERED, JUDGMENT } from "./tables.ts";
import { accept } from "./values.ts";

/** An edition a project published: since when, how far its publisher opened the project, and what it withholds. One
 *  withdrawn since still counts. */
export type Published = {
  readonly at: Instant;
  readonly opens: PreparedCase["opens"];
  readonly withheld: readonly Mark[];
};
/** Every edition of a project that is public, by the published record. */
// canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
export const publishedOf = (state: State, project: Id<string>): readonly Published[] =>
  signingsOf(state, project).flatMap((signing) => {
    const at = signing.stoppedAt === null ? publicSince(state, signing) : null;
    return at === null ? [] : [{ at, opens: signing.opens, withheld: withheldBy(state, signing) }];
  });

/** Whether what a case opens to the public has moved since the instant it was prepared, by which its text was composed
 *  over what stood before: a thing was judged to tell of a source, in that very instant included, or an edition was
 *  published that withholds one which this case, by the marks given, does not. Whatever was judged of the thing after
 *  doesn't count: it may have been cleared over another case, or in other words than this text has. */
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
// canon:50fjkk — Opened to the public, a hidden project's thinking crosses with the signed case, labeled as thinking and never relied on
export function movedSince(state: State, { project, opens, at }: PreparedCase, withheld: readonly Mark[]): boolean {
  if (opens !== "public") return false;
  const since = (then: Instant) => compareInstants(then, at) >= 0;
  const judged = state.rows(project, sql`SELECT at FROM ${JUDGMENT} WHERE project = ${project} AND tells = 1`);
  if (judged.some((row) => since(String(row.at) as Instant))) return true;
  const its = new Set(withheld);
  return publishedOf(state, project).some((one) => since(one.at) && one.withheld.some((mark) => !its.has(mark)));
}

// ---- how one thing stands ----

/** An id as the record writes one: its kind, a year and a core. No act's id is so written. */
const OF_RECORD = /^[A-Z]{2,}-[0-9]{4}-/;
/** The kinds that are written so, that a project's thinking names, and that the record holds nothing of. */
const BY_ID_ALONE: readonly IdKind<string>[] = [PROJECT_ID, CLOCK_ID];
const isOfRecord = (thing: string): boolean =>
  OF_RECORD.test(thing) && !BY_ID_ALONE.some((kind) => parseId(kind, thing).ok);
/** What a thing is judged as: the version it stands at, `null` for one that has none. */
type Judgeable = { readonly version: string | null };
/** What a thing is judged as in a call, or `null` where the record holds nothing under its id that the call may see,
 *  hidden and absent alike. An act is judged by its id alone, and so are a project, an action's date and a row the
 *  record answers for, as an entity. */
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
function judgeable(state: State, ctx: CallContext, project: Id<string>, thing: string): Judgeable | null {
  if (!isOfRecord(thing)) return { version: null };
  const hold = onProject(state.given.record, project);
  const held = heldAndVisible(hold, ctx, thing as Id<string>);
  if (!held.ok) return null;
  if (held.value.held === "row") return { version: null };
  const bundle = readBundle(hold, ctx, thing as Id<string>);
  return bundle.ok ? { version: String(bundle.value.version) } : null;
}

type Judgment = {
  readonly place: number;
  readonly version: string | null;
  readonly tells: boolean;
  readonly lapsed: boolean;
  readonly by: Actor;
  readonly at: Instant;
};
const judgmentOf = (row: Row): Judgment => ({
  place: Number(row.place),
  version: row.version === null ? null : String(row.version),
  tells: Number(row.tells) === 1,
  lapsed: Number(row.lapsed) === 1,
  by: String(row.by_actor) as Actor,
  at: String(row.at) as Instant,
});
/** The last judgment of a thing. */
function lastOf(state: State, project: Id<string>, thing: string): Judgment | null {
  const [row] = state.rows(
    project,
    sql`SELECT * FROM ${JUDGMENT} WHERE project = ${project} AND thing = ${thing} ORDER BY place DESC LIMIT 1`,
  );
  return row === undefined ? null : judgmentOf(row);
}
const coveredBy = (state: State, project: Id<string>, { place }: Judgment): readonly Mark[] =>
  state
    .rows(project, sql`SELECT mark FROM ${COVERED} WHERE project = ${project} AND place = ${place}`)
    .map((row) => String(row.mark) as Mark);

/** How a thing stands by its last judgment, against all that is withheld: the one place that says so. */
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
function standsAs(
  state: State,
  project: Id<string>,
  { version }: Judgeable,
  last: Judgment | null,
  withheld: ReadonlySet<Mark>,
): C.ThinkingJudged["stands"] {
  if (last === null || last.version !== version) return "not_judged";
  if (last.tells) return "tells";
  if (last.lapsed) return "not_judged";
  const covered = new Set(coveredBy(state, project, last));
  return [...withheld].every((mark) => covered.has(mark)) ? "tells_of_none" : "not_judged";
}
/** All that the published editions of a project withhold the source of, with what one case more does. */
const withheldWith = (published: readonly Published[], more: readonly Mark[]): ReadonlySet<Mark> =>
  new Set([...published.flatMap((one) => one.withheld), ...more]);

/** Another once the thing was judged again or has a newer version. Of what the call isn't given it is one and the same,
 *  so that it tells nothing. */
const stampOf = (project: Id<string>, thing: string, as: Judgeable | null, last: Judgment | null): C.ThinkingStamp =>
  sha256(
    canonicalJson(["thinking", project, thing, as?.version ?? null, as === null ? 0 : (last?.place ?? 0)]),
  ) as string as C.ThinkingStamp;

/** How each of these stands to a caller, judged against what is published and what one case withholds. */
export function judgedOf(
  state: State,
  ctx: CallContext,
  project: Id<string>,
  things: readonly string[],
  more: readonly Mark[],
): readonly C.ThinkingJudged[] {
  const withheld = withheldWith(publishedOf(state, project), more);
  return things.map((thing) => {
    const as = judgeable(state, ctx, project, thing);
    const last = as === null ? null : lastOf(state, project, thing);
    return {
      thing,
      stands: as === null ? "not_judged" : standsAs(state, project, as, last, withheld),
      last: last === null ? null : { by: last.by, at: last.at },
      stamp: stampOf(project, thing, as, last),
    };
  });
}

export type ToJudge = { readonly thing: string; readonly tells: boolean };
/** Records what an owner judged of these, over a case that withholds those, all in one commit; of a thing the call isn't
 *  given it records nothing. One that clears a thing covers, with what this case withholds, what the one before it did,
 *  where that cleared the same words. */
export function judge(
  state: State,
  ctx: CallContext,
  project: Id<string>,
  things: readonly ToJudge[],
  more: readonly Mark[],
): void {
  const made = things.flatMap(({ thing, tells }) => {
    const as = judgeable(state, ctx, project, thing);
    if (as === null) return [];
    const before = lastOf(state, project, thing);
    const isSame = before !== null && !before.tells && before.version === as.version;
    const covers = tells ? [] : new Set([...(isSame ? coveredBy(state, project, before) : []), ...more]);
    return [{ thing, tells, version: as.version, covers: [...covers] }];
  });
  if (made.length === 0) return;
  state.transact(project, ctx, (tx) => {
    const at = state.instant();
    const [last] = runIn(tx, sql`SELECT max(place) AS last FROM ${JUDGMENT} WHERE project = ${project}`);
    for (const [nth, { thing, tells, version, covers }] of made.entries()) {
      const place = Number(last?.last ?? 0) + 1 + nth;
      runIn(
        tx,
        sql`INSERT INTO ${JUDGMENT} (project, place, thing, version, tells, by_actor, at) VALUES (${project}, ${place}, ${thing}, ${version}, ${tells ? 1 : 0}, ${ctx.caller}, ${at})`,
      );
      for (const mark of covers)
        runIn(tx, sql`INSERT INTO ${COVERED} (project, place, mark) VALUES (${project}, ${place}, ${mark})`);
    }
    return accept(true);
  });
}

// ---- what other packages show of a project ----

const WIDEST: readonly OpenedTo[] = ["public", "team", "closed"];
/** What `slice/project-stances` is told: how far a project's editions opened it, and whether something of its thinking
 *  would tell of a source. No call asks, so a thing's version is read in the scheduler's own context. */
// canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
export const openedReader =
  (state: State): OpenedReader =>
  (project) => {
    const published = publishedOf(state, project);
    return {
      to: WIDEST.find((to) => published.some((one) => one.opens === to)) ?? "closed",
      tellsOfSource(what, composing) {
        const as = judgeable(state, state.given.whole(), project, what);
        if (as === null) return true;
        const withheld = withheldWith(published, marksOf(state, project, composing));
        return standsAs(state, project, as, lastOf(state, project, what), withheld) !== "tells_of_none";
      },
    };
  };
