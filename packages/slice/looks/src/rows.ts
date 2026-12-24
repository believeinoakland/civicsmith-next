// The rows of the log as a call may see them: whether it sees one, the look it then reads, and the walks over a
// subject's looks and over a run's, latest first.
import type { SearchLevel } from "@civicsmith/kernel-dimension";
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallerClass } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type {
  CutAddress,
  Look,
  LookAuthority,
  LookBound,
  LookChange,
  LookCondition,
  LookDetail,
  LookId,
  LookState,
  LookSubject,
  ResultSeen,
  SubjectLooked,
  SubjectSeen,
  WebSearchSubject,
} from "../contract.ts";
import { json, textOrNull } from "./shapes.ts";
import type { Viewer } from "./sight.ts";
import type { LooksState } from "./state.ts";
import { LEAD_LOOK, LEAD_LOOK_WORDS, LOOK, LOOK_WORDS, SEEN } from "./tables.ts";

/** How many rows a walk reads first, and the most it reads at a time. Each read is twice the one before: where the rows
 *  are sorted anew for every read, a long history is then sorted a few times and not once for each hundred of it. */
const WALK = 100;
const WALK_MAX = 1600;
/** A place before every look, latest first. */
const LATEST = { ms: Number.MAX_SAFE_INTEGER, place: Number.MAX_SAFE_INTEGER };

/** A place among looks, by when a look was last made and the order looks were recorded in. */
export type Place = { readonly ms: number; readonly place: number };

/** What a row names that the record holds: documents by their id; the entity it was made for; what it found that may be
 *  either, or a row of a registered kind; the act of its authority, or the project a capture that
 *  brought nothing in was made in, which another package or the call's sight answers for; and captures with the homes
 *  each had at the look. */
export type Named = {
  readonly ids: readonly string[];
  readonly entities: readonly string[];
  readonly records: readonly string[];
  readonly act: string | null;
  readonly captures: readonly { readonly capture: string; readonly homes: readonly string[] }[];
};

type HeldSubject =
  | Exclude<LookSubject, { readonly kind: "described" | "reference" }>
  | WebSearchSubject
  | CutAddress
  | { readonly kind: "reference"; readonly document: string }
  | { readonly kind: "lead"; readonly lead: string }
  | { readonly kind: "described" | "run" };

/** The parts of a row, or of a look about to be one, that name anything. */
export type Naming = {
  readonly authority: LookAuthority;
  readonly subject: object;
  readonly result: ResultSeen | null;
  readonly homes: Readonly<Record<string, readonly string[]>>;
};

// canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
export const namedBy = (row: Row): Named =>
  namedIn({
    authority: json(row.authority),
    subject: json(row.subject),
    result: row.result === null ? null : json(row.result),
    homes: json(row.homes),
  });

export function namedIn({ authority, subject: held, result, homes }: Naming): Named {
  const subject = held as HeldSubject;
  const ids: (string | null)[] = [];
  if ("document" in authority) ids.push(authority.document);
  if (authority.kind === "derivation") ids.push(...authority.from);
  if ("document" in subject) ids.push(subject.document);
  if ("passage" in subject) ids.push(subject.passage.document);
  if (result?.kind === "passage") ids.push(result.passage.document);
  return {
    ids: [...new Set(ids.filter((id) => id !== null))],
    entities: "entity" in subject ? [subject.entity] : [],
    records: result?.kind === "record" ? [result.id] : [],
    act: "act" in authority ? authority.act : "project" in authority ? authority.project : null,
    captures: Object.entries(homes).map(([capture, held]) => ({ capture, homes: held })),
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
  const named = namedBy(row);
  const purged: string[] = [];
  // Who may see a purged act is no longer asked of the package that kept it, which may hold nothing of it.
  if (named.act !== null && viewer.purged(named.act)) {
    if (!viewer.unattended) return null;
    purged.push(named.act);
  } else if (!seesAuthority(viewer, authority)) return null;
  if (Number(row.ends_run) === 1) return summaryOf(viewer, row, authority, purged);
  for (const [what, standing] of [
    ...named.ids.map((id) => [id, viewer.thing(id)] as const),
    ...named.entities.map((id) => [id, viewer.entity(id)] as const),
    ...named.records.map((id) => [id, viewer.record(id)] as const),
    ...named.captures.map(({ capture, homes }) => [capture, viewer.capture(capture, homes)] as const),
  ]) {
    if (standing === "hidden") return null;
    if (standing === "purged") purged.push(what);
  }
  return {
    ...common(row, authority),
    subject: subjectSeen(viewer, row),
    state: String(row.state) as LookState,
    endsRun: false,
    result: row.result === null ? null : json<Exclude<ResultSeen, { readonly kind: "look" }>>(row.result),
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
  const subject = json<HeldSubject>(row.subject);
  if (subject.kind === "described") return { kind: "described", words: textOrNull(row.words ?? null) };
  if (subject.kind === "reference" && "document" in subject)
    return { ...subject, reference: textOrNull(row.words ?? null) } as SubjectSeen;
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
function summaryOf(viewer: Viewer, row: Row, authority: LookAuthority, purged: readonly string[]): Look | null {
  const states = new Set<LookState>();
  let present: LookId | null = null;
  for (const look of walk(viewer, (from, size) => underAt(viewer.state, row, from, size))) {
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
    purged,
  };
}

/** What looks of these states come to together, or `null` where there are none. */
export const summed = (states: ReadonlySet<LookState>): LookState | null =>
  (["present", "partial", "looked_indeterminate", "looked_absent"] as const).find((state) => states.has(state)) ?? null;

/** The next looks under a summary's run at its level, latest first. */
const underAt = (state: LooksState, summary: Row, { ms, place }: Place, size: number): readonly Row[] =>
  state.rows(
    sql`SELECT l.*, s.revisits, s.last_seen, s.latest_ms, s.place, w.words FROM ${LOOK} AS l JOIN ${SEEN} AS s ON s.look = l.id LEFT JOIN ${LOOK_WORDS} AS w ON w.look = l.id WHERE l.authority_key = ${summary.authority_key ?? null} AND l.level = ${summary.level ?? null} AND (s.latest_ms, s.place) < (${ms}, ${place}) ORDER BY s.latest_ms DESC, s.place DESC LIMIT ${size}`,
  );

/** Every look the call may see of those a reader answers, page by page, latest first. */
export function* walk(viewer: Viewer, next: (from: Place, size: number) => readonly Row[]): Generator<Look> {
  let at = LATEST;
  for (let size = WALK; ; size = Math.min(2 * size, WALK_MAX)) {
    const rows = next(at, size);
    for (const row of rows) {
      const look = lookOf(viewer, row);
      if (look !== null) yield look;
      at = { ms: Number(row.latest_ms), place: Number(row.place) };
    }
    if (rows.length < size) return;
  }
}

/** How the looks at one subject are found: by the key equal subjects share, by the words of one whose words stand
 *  apart and the rest of it as its row holds it, or by the lead. */
export type SubjectAt =
  { readonly key: string } | { readonly subject: string; readonly words: string } | { readonly lead: string };

function atSubject(
  state: LooksState,
  level: SearchLevel,
  subject: SubjectAt,
  { ms, place }: Place,
  size: number,
): readonly Row[] {
  if ("lead" in subject)
    return state.rows(
      sql`SELECT l.*, l.ms AS latest_ms, coalesce(l.first_order, l.write_order) AS place FROM ${LEAD_LOOK} AS l WHERE l.subject_key = ${subject.lead} AND (l.ms, coalesce(l.first_order, l.write_order)) < (${ms}, ${place}) ORDER BY l.ms DESC, coalesce(l.first_order, l.write_order) DESC LIMIT ${size}`,
    );
  if ("words" in subject)
    return state.rows(
      sql`SELECT l.*, s.revisits, s.last_seen, s.latest_ms, s.place, w.words FROM ${LOOK_WORDS} AS w JOIN ${LOOK} AS l ON l.id = w.look JOIN ${SEEN} AS s ON s.look = l.id WHERE w.words = ${subject.words} AND w.subject = ${subject.subject} AND l.level = ${level} AND (s.latest_ms, s.place) < (${ms}, ${place}) ORDER BY s.latest_ms DESC, s.place DESC LIMIT ${size}`,
    );
  return state.rows(
    sql`SELECT l.*, s.revisits, s.last_seen, s.latest_ms, s.place, w.words FROM ${LOOK} AS l JOIN ${SEEN} AS s ON s.look = l.id LEFT JOIN ${LOOK_WORDS} AS w ON w.look = l.id WHERE l.subject_key = ${subject.key} AND l.level = ${level} AND (s.latest_ms, s.place) < (${ms}, ${place}) ORDER BY s.latest_ms DESC, s.place DESC LIMIT ${size}`,
  );
}

/** The looks the call may see at one subject and level, latest first. */
export const looksAt = (viewer: Viewer, level: SearchLevel, subject: SubjectAt): Generator<Look> =>
  walk(viewer, (from, size) => atSubject(viewer.state, level, subject, from, size));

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
    sql`SELECT l.*, s.revisits, s.last_seen, s.latest_ms, s.written, w.words FROM ${LOOK} AS l LEFT JOIN ${SEEN} AS s ON s.look = l.id LEFT JOIN ${LOOK_WORDS} AS w ON w.look = l.id WHERE l.id = ${id}`,
  );
  return row ?? leadLookRow(state, id);
}

/** One row of the looks on leads, by its id, with what the looker wrote as `wrote`. */
export function leadLookRow(state: LooksState, id: string): Row | null {
  const [row] = state.rows(
    sql`SELECT l.*, l.ms AS latest_ms, coalesce(l.first_order, l.write_order) AS written, w.words AS wrote FROM ${LEAD_LOOK} AS l LEFT JOIN ${LEAD_LOOK_WORDS} AS w ON w.look = l.id WHERE l.id = ${id}`,
  );
  return row ?? null;
}
