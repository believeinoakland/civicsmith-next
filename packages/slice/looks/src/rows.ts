// The rows of the log as a call may see them: whether it sees one, the look it then reads, and the walks over a
// subject's looks and over a run's, latest first.
import type { SearchLevel } from "@civicsmith/kernel-dimension";
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallerClass } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type {
  AddressSeen,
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
import { type AddressPart, addressOf, json, type Match, textOrNull } from "./shapes.ts";
import { isEntity, type Viewer } from "./sight.ts";
import type { LooksState } from "./state.ts";
import { LEAD_LOOK, LEAD_LOOK_WORDS, LOOK, LOOK_FOUND, LOOK_WORDS, SEEN } from "./tables.ts";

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

/** An address as a row holds it: whole, or, where it was taken from a source, its kind alone. */
type HeldAddress = AddressPart | { readonly kind: AddressPart["kind"] };

type HeldSubject =
  | Exclude<LookSubject, { readonly kind: "described" | "reference" | "address" }>
  | WebSearchSubject
  | HeldAddress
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

/** Whether a row tells that a text kept from the call names an entity: it was drawn from the text's document, and names
 *  one as its subject, or as what it found at another subject than a reference, whose own is told without it. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
function tellsWhoIsNamed(viewer: Viewer, authority: LookAuthority, { entities, records }: Named): boolean {
  if (entities.length === 0 && !records.some(isEntity)) return false;
  if (authority.kind === "extraction") return viewer.keeps(authority.document);
  return authority.kind === "derivation" && authority.from.some((document) => viewer.keeps(document));
}

/** Whether a subject is a reference whose words are kept from the call. */
export const isKeptReference = (subject: SubjectSeen): boolean =>
  subject.kind === "reference" && subject.membersOnly === true;
/** Whether a look is a run's at a reference kept from the call. How such a reference stands, and how many there are,
 *  goes by the other looks alone: by its own, a run could tell whether words that it guessed stand in the text. */
// canon:m3nb22 — A count is a disclosure
export const isGuess = ({ subject, authority }: Look): boolean => authority.kind === "run" && isKeptReference(subject);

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
  const subject = subjectSeen(viewer, row);
  // What a reference was found to be tells whom, or what, its words name.
  const isKept = isKeptReference(subject);
  if (!isKept && tellsWhoIsNamed(viewer, authority, named)) return null;
  const own = isKept ? namedIn({ authority, subject, result: null, homes: {} }) : null;
  return {
    ...common(row, authority),
    subject,
    state: String(row.state) as LookState,
    endsRun: false,
    result: isKept ? null : resultSeen(viewer, row),
    revisits: Number(row.revisits ?? 0),
    lastSeen: textOrNull(row.last_seen ?? null) as Instant | null,
    purged: own === null ? purged : purged.filter((id) => id === own.act || own.ids.includes(id)),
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

/** What stands apart from a row, as the call is told it: `null` once it is gone, and, with `withheld`, while the document
 *  it was taken from is out of use. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
function told(
  viewer: Viewer,
  row: Row,
  text: "words" | "found",
  source: Row[string] | undefined,
): { readonly text: string | null; readonly withheld?: true } {
  const [held, from] = [textOrNull(row[text] ?? null), textOrNull(source ?? null)];
  if (held === null || from === null) return { text: held };
  return viewer.inUse(from) ? { text: held } : { text: null, withheld: true };
}

/** An address of a row, as the call is told it. */
function addressSeen(
  held: HeldAddress,
  { text, ...withheld }: { readonly text: string | null; readonly withheld?: true },
): AddressSeen | CutAddress {
  if ("address" in held) return held;
  return text === null ? { kind: "address", address: null, ...withheld } : addressOf(held.kind, text);
}

const isAddress = (part: { readonly kind: string }): part is HeldAddress =>
  part.kind === "address" || part.kind === "cut_address";

function resultSeen(viewer: Viewer, row: Row): ResultSeen | null {
  if (row.result === null) return null;
  const result = json<ResultSeen | HeldAddress>(row.result);
  return isAddress(result)
    ? addressSeen(result, told(viewer, row, "found", row.found_source))
    : (result as Exclude<ResultSeen, AddressSeen | CutAddress>);
}

function subjectSeen(viewer: Viewer, row: Row): SubjectSeen {
  const subject = json<HeldSubject>(row.subject);
  if (subject.kind === "described") return { kind: "described", words: textOrNull(row.words ?? null) };
  if (isAddress(subject)) return addressSeen(subject, told(viewer, row, "words", row.source));
  if (subject.kind === "reference" && "document" in subject) {
    const { text, ...withheld } = told(viewer, row, "words", subject.document);
    // Said whether or not the words are held still, so that nothing tells of their expunging.
    if (viewer.keeps(subject.document))
      return { ...subject, reference: null, ...withheld, membersOnly: true } as SubjectSeen;
    return { ...subject, reference: text, ...withheld } as SubjectSeen;
  }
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
    sql`SELECT l.*, s.revisits, s.last_seen, s.latest_ms, s.place, w.words, w.source, f.address AS found, f.source AS found_source FROM ${LOOK} AS l JOIN ${SEEN} AS s ON s.look = l.id LEFT JOIN ${LOOK_WORDS} AS w ON w.look = l.id LEFT JOIN ${LOOK_FOUND} AS f ON f.look = l.id WHERE l.authority_key = ${summary.authority_key ?? null} AND l.level = ${summary.level ?? null} AND (s.latest_ms, s.place) < (${ms}, ${place}) ORDER BY s.latest_ms DESC, s.place DESC LIMIT ${size}`,
  );

/** Every look the call may see of those a reader answers, page by page, latest first; and, below, with its row. */
export function* walk(viewer: Viewer, next: (from: Place, size: number) => readonly Row[]): Generator<Look> {
  for (const [look] of walkRows(viewer, next)) yield look;
}

export function* walkRows(
  viewer: Viewer,
  next: (from: Place, size: number) => readonly Row[],
): Generator<readonly [Look, Row]> {
  let at = LATEST;
  for (let size = WALK; ; size = Math.min(2 * size, WALK_MAX)) {
    const rows = next(at, size);
    for (const row of rows) {
      const look = lookOf(viewer, row);
      if (look !== null) yield [look, row];
      at = { ms: Number(row.latest_ms), place: Number(row.place) };
    }
    if (rows.length < size) return;
  }
}

/** How the looks at one subject are found: as `matchOf` says, or by the lead. */
export type SubjectAt = Match | { readonly lead: string };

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
  return state.rows(
    sql`SELECT l.*, s.revisits, s.last_seen, s.latest_ms, s.place, w.words, w.source, f.address AS found, f.source AS found_source FROM ${LOOK} AS l JOIN ${SEEN} AS s ON s.look = l.id LEFT JOIN ${LOOK_WORDS} AS w ON w.look = l.id LEFT JOIN ${LOOK_FOUND} AS f ON f.look = l.id WHERE (l.subject_key = ${subject.key} OR l.id IN (SELECT look FROM ${LOOK_WORDS} WHERE words = ${subject.words} AND subject = ${subject.rest})) AND l.level = ${level} AND (s.latest_ms, s.place) < (${ms}, ${place}) ORDER BY s.latest_ms DESC, s.place DESC LIMIT ${size}`,
  );
}

/** The looks the call may see at one subject and level by which the subject stands, latest first. */
export function* looksAt(viewer: Viewer, level: SearchLevel, subject: SubjectAt): Generator<Look> {
  for (const look of walk(viewer, (from, size) => atSubject(viewer.state, level, subject, from, size)))
    if (!isGuess(look)) yield look;
}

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
    sql`SELECT l.*, s.revisits, s.last_seen, s.latest_ms, s.written, w.words, w.source, f.address AS found, f.source AS found_source FROM ${LOOK} AS l LEFT JOIN ${SEEN} AS s ON s.look = l.id LEFT JOIN ${LOOK_WORDS} AS w ON w.look = l.id LEFT JOIN ${LOOK_FOUND} AS f ON f.look = l.id WHERE l.id = ${id}`,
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
