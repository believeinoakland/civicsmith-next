// The rows of the log as a call may see them: whether it sees one, the look it then reads, and the walks over a
// subject's looks and over a run's, latest first.
import type { SearchLevel } from "@civicsmith/kernel-dimension";
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallerClass } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type {
  Look,
  LookAuthority,
  LookBound,
  LookChange,
  LookCondition,
  LookDetail,
  LookId,
  LookResult,
  LookState,
  LookSubject,
  ResultSeen,
  SubjectLooked,
  SubjectSeen,
} from "../contract.ts";
import { json, textOrNull } from "./shapes.ts";
import type { Viewer } from "./sight.ts";
import type { LooksState } from "./state.ts";
import { LEAD_LOOK, LEAD_LOOK_WORDS, LOOK, LOOK_WORDS, SEEN } from "./tables.ts";

/** How many rows a walk reads at a time. */
const WALK = 100;
/** A place before every look, latest first. */
const LATEST = { ms: Number.MAX_SAFE_INTEGER, place: Number.MAX_SAFE_INTEGER };

/** A place among looks, by when a look was last made and the order looks were recorded in. */
export type Place = { readonly ms: number; readonly place: number };

/** What a row names that the record holds: things by their id, and captures with the home each had at the look. */
export type Named = {
  readonly ids: readonly string[];
  readonly captures: readonly { readonly capture: string; readonly home: string | null }[];
};

type HeldSubject = Exclude<LookSubject, { readonly kind: "described" }> | { readonly kind: "described" | "run" };

// canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
export function namedBy(row: Row): Named {
  const homes = json<Readonly<Record<string, string | null>>>(row.homes);
  const authority = json<LookAuthority>(row.authority);
  const subject = json<HeldSubject | { readonly kind: "lead" }>(row.subject);
  const result = row.result === null ? null : json<ResultSeen>(row.result);
  const ids: (string | null)[] = [];
  if ("document" in authority) ids.push(authority.document);
  if (authority.kind === "derivation") ids.push(...authority.from);
  if ("document" in subject) ids.push(subject.document);
  if ("entity" in subject) ids.push(subject.entity);
  if ("passage" in subject) ids.push(subject.passage.document);
  if (result?.kind === "passage") ids.push(result.passage.document);
  if (result?.kind === "record") ids.push(result.id);
  return {
    ids: [...new Set(ids.filter((id) => id !== null))],
    captures: Object.entries(homes).map(([capture, home]) => ({ capture, home })),
  };
}

/** Whether the call may see the authority of a row, and so why the look was made. */
function seesAuthority(viewer: Viewer, authority: LookAuthority): boolean {
  if ("act" in authority) return viewer.act(authority.kind, authority.act);
  if (authority.kind === "lead") return viewer.lead(authority.lead) !== null;
  if (authority.kind === "capture" && authority.document === null)
    return authority.project === null || viewer.project(authority.project);
  return true;
}

/** The look a row holds, as the call may see it, or `null` where it may not: whole or not at all. */
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
export function lookOf(viewer: Viewer, row: Row): Look | null {
  if (viewer.ctx.class === "stranger") return null;
  const authority = json<LookAuthority>(row.authority);
  if (!seesAuthority(viewer, authority)) return null;
  if (Number(row.ends_run) === 1) return summaryOf(viewer, row, authority);
  const named = namedBy(row);
  const purged: string[] = [];
  for (const [what, standing] of [
    ...named.ids.map((id) => [id, viewer.thing(id)] as const),
    ...named.captures.map(({ capture, home }) => [capture, viewer.capture(capture, home)] as const),
  ]) {
    if (standing === "hidden") return null;
    if (standing === "purged") purged.push(what);
  }
  return {
    ...common(row, authority),
    subject: subjectSeen(viewer, row),
    state: String(row.state) as LookState,
    endsRun: false,
    result: row.result === null ? null : json<LookResult>(row.result),
    revisits: Number(row.revisits ?? 0),
    lastSeen: textOrNull(row.last_seen ?? null) as Instant | null,
    purged,
  };
}

const common = (row: Row, authority: LookAuthority) => ({
  id: String(row.id) as LookId,
  at: String(row.at) as Instant,
  by: String(row.made_by) as Actor,
  class: String(row.class) as CallerClass,
  level: String(row.level) as SearchLevel,
  authority,
  governed: Number(row.governed) === 1,
  condition: textOrNull(row.condition ?? null) as LookCondition | null,
  bound: row.bound === null ? null : json<LookBound>(row.bound),
  change: textOrNull(row.change ?? null) as LookChange | null,
  detail: row.detail === null ? null : json<LookDetail>(row.detail),
});

function subjectSeen(viewer: Viewer, row: Row): SubjectSeen {
  const subject = json<HeldSubject | { readonly kind: "lead"; readonly lead: string }>(row.subject);
  if (subject.kind === "described") return { kind: "described", words: textOrNull(row.words ?? null) };
  if (subject.kind === "lead" && "lead" in subject) {
    const words = textOrNull(viewer.lead(subject.lead)?.words ?? null);
    return { kind: "lead", lead: subject.lead, words } as SubjectSeen;
  }
  return subject as SubjectSeen;
}

/** The row that sums a run up at a level, read from the run's looks there that the call may see: present where one of
 *  them is, naming the latest that is; else in part, else unable to tell, where one is; else absent. */
// canon:qxbc6a — A summary row over a run's looks reads present only if one of them did, and points at that look
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function summaryOf(viewer: Viewer, row: Row, authority: LookAuthority): Look | null {
  const states = new Set<LookState>();
  let present: LookId | null = null;
  for (const look of walk(viewer, (from) => underAt(viewer.state, row, from))) {
    states.add(look.state);
    if (look.state !== "present") continue;
    present = look.id;
    break;
  }
  const state = summed(states);
  if (state === null || authority.kind !== "run") return null;
  return {
    ...common(row, authority),
    subject: { kind: "run", run: authority.act },
    state,
    endsRun: true,
    result: present === null ? null : { kind: "look", look: present },
    revisits: 0,
    lastSeen: null,
    purged: [],
  };
}

/** What looks of these states come to together, or `null` where there are none. */
export const summed = (states: ReadonlySet<LookState>): LookState | null =>
  (["present", "partial", "looked_indeterminate", "looked_absent"] as const).find((state) => states.has(state)) ?? null;

/** The next looks under a summary's run at its level, latest first. */
const underAt = (state: LooksState, summary: Row, { ms, place }: Place): readonly Row[] =>
  state.rows(
    sql`SELECT l.*, s.revisits, s.last_seen, s.latest_ms, s.place, w.words FROM ${LOOK} AS l JOIN ${SEEN} AS s ON s.look = l.id LEFT JOIN ${LOOK_WORDS} AS w ON w.look = l.id WHERE l.authority_key = ${summary.authority_key ?? null} AND l.level = ${summary.level ?? null} AND (s.latest_ms, s.place) < (${ms}, ${place}) ORDER BY s.latest_ms DESC, s.place DESC LIMIT ${WALK}`,
  );

/** Every look the call may see of those a reader answers, page by page, latest first. */
export function* walk(viewer: Viewer, next: (from: Place) => readonly Row[], from: Place = LATEST): Generator<Look> {
  for (let at = from; ; ) {
    const rows = next(at);
    for (const row of rows) {
      const look = lookOf(viewer, row);
      if (look !== null) yield look;
      at = { ms: Number(row.latest_ms), place: Number(row.place) };
    }
    if (rows.length < WALK) return;
  }
}

/** How the looks at one subject are found: by the key equal subjects share, by the words of a described one, or by
 *  the lead. */
export type SubjectAt = { readonly key: string } | { readonly words: string } | { readonly lead: string };

function atSubject(state: LooksState, level: SearchLevel, subject: SubjectAt, { ms, place }: Place): readonly Row[] {
  if ("lead" in subject)
    return state.rows(
      sql`SELECT l.*, l.ms AS latest_ms, l.write_order AS place FROM ${LEAD_LOOK} AS l WHERE l.subject_key = ${subject.lead} AND (l.ms, l.write_order) < (${ms}, ${place}) ORDER BY l.ms DESC, l.write_order DESC LIMIT ${WALK}`,
    );
  if ("words" in subject)
    return state.rows(
      sql`SELECT l.*, s.revisits, s.last_seen, s.latest_ms, s.place, w.words FROM ${LOOK_WORDS} AS w JOIN ${LOOK} AS l ON l.id = w.look JOIN ${SEEN} AS s ON s.look = l.id WHERE w.words = ${subject.words} AND l.level = ${level} AND (s.latest_ms, s.place) < (${ms}, ${place}) ORDER BY s.latest_ms DESC, s.place DESC LIMIT ${WALK}`,
    );
  return state.rows(
    sql`SELECT l.*, s.revisits, s.last_seen, s.latest_ms, s.place, w.words FROM ${LOOK} AS l JOIN ${SEEN} AS s ON s.look = l.id LEFT JOIN ${LOOK_WORDS} AS w ON w.look = l.id WHERE l.subject_key = ${subject.key} AND l.level = ${level} AND (s.latest_ms, s.place) < (${ms}, ${place}) ORDER BY s.latest_ms DESC, s.place DESC LIMIT ${WALK}`,
  );
}

/** The looks the call may see at one subject and level, latest first. */
export const looksAt = (viewer: Viewer, level: SearchLevel, subject: SubjectAt): Generator<Look> =>
  walk(viewer, (from) => atSubject(viewer.state, level, subject, from));

/** How a subject stands by the looks at it the call may see, or `null` where there are none. The sight is applied before
 *  the latest is chosen. */
// canon:de8atk — "Last verified" and "source unreachable since" are read from the looks
// canon:d42v49 — An unreachable source and a governed look are different facts, and a governed look takes no definite state
// canon:nyx5qk — At the internet level, everyone outside a lead's reach is answered as for a lead that does not exist
export function standingAt(viewer: Viewer, level: SearchLevel, subject: SubjectAt): SubjectLooked | null {
  let latest: Look | null = null;
  let unreachableSince: Instant | null = null;
  for (const look of looksAt(viewer, level, subject)) {
    latest ??= look;
    if (look.state === "present")
      return { looked: true, latest, lastVerified: look.lastSeen ?? look.at, unreachableSince };
    if (look.condition === "source_unreachable" && !look.governed) unreachableSince = look.at;
  }
  return latest === null ? null : { looked: true, latest, lastVerified: null, unreachableSince };
}

/** One row of the log, or of the looks on leads, by its id. */
export function rowOf(state: LooksState, id: string): Row | null {
  const [row] = state.rows(
    sql`SELECT l.*, s.revisits, s.last_seen, s.latest_ms, s.place, w.words FROM ${LOOK} AS l LEFT JOIN ${SEEN} AS s ON s.look = l.id LEFT JOIN ${LOOK_WORDS} AS w ON w.look = l.id WHERE l.id = ${id}`,
  );
  return row ?? leadLookRow(state, id);
}

/** One row of the looks on leads, by its id, with what the looker wrote as `wrote`. */
export function leadLookRow(state: LooksState, id: string): Row | null {
  const [row] = state.rows(
    sql`SELECT l.*, l.ms AS latest_ms, l.write_order AS place, w.words AS wrote FROM ${LEAD_LOOK} AS l LEFT JOIN ${LEAD_LOOK_WORDS} AS w ON w.look = l.id WHERE l.id = ${id}`,
  );
  return row ?? null;
}
