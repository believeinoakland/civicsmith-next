// Where a prepared case stands, judged at every read from what it pins: the feeds of the packages it rests on are read
// on from where they stood as it was composed, so that a change since undone is still found, and what has no feed is
// compared as it stands. Void is for good, so a cause once written down is never judged again.
import { documentFacts, heldDocuments } from "@civicsmith/intake-capture";
import { useChangesAfter } from "@civicsmith/intake-file-safety";
import { attributionsChanged, withdrawalsWaiting } from "@civicsmith/intake-sources";
import { type Id, type Instant, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { lensFor, lensMovedAfter } from "@civicsmith/slice-bias";
import { statementFacts } from "@civicsmith/slice-case-drafts";
import { carriageLapsed, earnedBy, observationsNamed, staleAfter } from "@civicsmith/slice-content";
import { contradictionsChangedAfter } from "@civicsmith/slice-contradiction";
import { importChangesAfter } from "@civicsmith/slice-import";
import { type QuestionId, questionsChangedAfter } from "@civicsmith/slice-inquiry";
import { projectChangedAfter } from "@civicsmith/slice-projects";
import { teamIdentityOf } from "@civicsmith/slice-public-read";
import { type EditionRef, editionsOf, movesAfter } from "@civicsmith/slice-publication";
import { rowsMovedAfter } from "@civicsmith/slice-registers";
import { calculationForCase } from "@civicsmith/substrate-analysis";
import { binds, normOf } from "@civicsmith/substrate-norms";
import type { HeldState, PreparationId, VoidCause } from "../contract.ts";
import { inBatches, isObservation } from "./carried.ts";
import { dayIn } from "./days.ts";
import { editionKey } from "./editions.ts";
import { FEED_PAGE, FEED_PAGES } from "./limits.ts";
import { COMPARED, type Pins } from "./pins.ts";
import { getText, runIn, type Shelf } from "./state.ts";
import {
  ACKNOWLEDGED,
  CREDIT,
  HOME_CHECK,
  KNOWS,
  LEFT_OUT,
  LEFT_VISIBLE,
  MOVED,
  PREPARATION,
  PREPARED_TEXT,
  WORDS,
} from "./tables.ts";
import { json, keyOf, textOrNull } from "./values.ts";

// ---- the feeds ----

/** How far each feed was read for a prepared case, as each feed gives its places. */
export type Places = { readonly [Feed in FeedName]?: JsonValue };
type FeedName =
  | "projects"
  | "questions"
  | "sources"
  | "use"
  | "stale"
  | "conflicts"
  | "imports"
  | "rows"
  | "published"
  | "lens"
  | "determinations";

/** A feed read on: what it tells of since, or that there is more of it than one judging reads. */
type Read<T> = { readonly told: readonly T[]; readonly next: JsonValue; readonly isWhole: boolean };
function readOn<T>(
  from: JsonValue,
  page: (after: JsonValue, limit: number) => { readonly told: readonly T[]; readonly next: JsonValue },
): Read<T> {
  const told: T[] = [];
  let at = from;
  for (let pages = 0; pages < FEED_PAGES; pages += 1) {
    const read = page(at, FEED_PAGE);
    told.push(...read.told);
    if (read.next === null || read.next === at) return { told, next: at, isWhole: true };
    at = read.next;
  }
  return { told, next: at, isWhole: false };
}

type Move = { readonly why: VoidCause; readonly finding?: QuestionId };
type Judging = {
  readonly shelf: Shelf;
  readonly pins: Pins;
  readonly at: EditionRef | null;
  readonly project: Id<string>;
};
type Feed = (on: Judging, after: JsonValue) => Read<Move | "untold">;

/** Each feed, with what of it touches what a case pins. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
const FEEDS: { readonly [Name in FeedName]: Feed } = {
  projects: ({ shelf, pins, project }, after) => {
    const mine = new Set<string>([...pins.findings.map(({ finding }) => finding), ...pins.beneath]);
    return readOn(after, (from, limit) => {
      const { changes, next } = projectChangedAfter(shelf.state.given.projects, project, from as never, limit);
      return {
        told: changes.flatMap(({ did, question }): Move[] => {
          if (did === "bar_declared") return [{ why: "bar_changed" }];
          if (did === "looked_again" && question !== null && mine.has(question)) return [{ why: "lens_changed" }];
          const moves = ["concluded", "withdrawn", "stance_set", "stood_on", "statement_applied", "expunged"];
          return question !== null && mine.has(question) && moves.includes(did)
            ? [{ why: "finding_moved", finding: question }]
            : [];
        }),
        next,
      };
    });
  },
  questions: ({ shelf, pins }, after) => {
    const pinned = new Set<string>(pins.findings.map(({ finding }) => finding));
    const beneath = new Set<string>(pins.beneath);
    return readOn(after, (from, limit) => {
      const { changes, next } = questionsChangedAfter(shelf.state.given.inquiries, from as never, limit);
      return {
        told: changes.flatMap(({ question, what }): Move[] => {
          if (!pinned.has(question) && !beneath.has(question)) return [];
          if (what === "version_expunged") return [{ why: "material_removed", finding: question }];
          // The version a case pins is frozen, whatever becomes of the question's own live basis.
          const isTouched =
            ["words", "version", "subjects"].includes(what) ||
            (beneath.has(question) && ["basis", "conclusion"].includes(what));
          return isTouched ? [{ why: "finding_moved", finding: question }] : [];
        }),
        next,
      };
    });
  },
  sources: ({ shelf, pins }, after) => {
    const mine = documentsIn(pins);
    return readOn(after, (from, limit) => {
      const { changed, next } = attributionsChanged(shelf.state.given.sources, from as never, limit);
      return {
        told: changed.flatMap(({ document }): Move[] => (mine.has(document) ? [{ why: "source_lapsed" }] : [])),
        next,
      };
    });
  },
  use: ({ shelf, pins }, after) => {
    const mine = documentsIn(pins);
    return readOn(after, (from, limit) => {
      const { changes, next } = useChangesAfter(shelf.state.given.safety, from as never, limit);
      return {
        told: changes.flatMap(({ document, own, use }): Move[] =>
          own && use === "withdrawn" && mine.has(document) ? [{ why: "material_removed" }] : [],
        ),
        next,
      };
    });
  },
  stale: ({ shelf, pins }, after) => {
    const mine = documentsIn(pins);
    return readOn(after, (from, limit) => {
      const { stale, next } = staleAfter(shelf.state.given.contents, from as never, limit);
      return {
        told: stale.flatMap(({ document }): Move[] => (mine.has(document) ? [{ why: "copy_lapsed" }] : [])),
        next,
      };
    });
  },
  conflicts: ({ shelf, pins, project }, after) => {
    const claims = new Map<string, string>(pins.findings.map(({ finding, version }) => [finding, version]));
    const pieces = new Set(pins.pieces.map(({ document, address }) => `${document} ${address}`));
    const isMine = (side: unknown): boolean => {
      const one = side as {
        readonly claim?: { readonly question: string; readonly version: string };
        readonly conclusion?: { readonly question: string; readonly project: string };
        readonly passage?: { readonly document: string; readonly address: string };
      };
      if (one.claim !== undefined)
        return (
          claims.get(one.claim.question) === one.claim.version || pins.beneath.some((id) => id === one.claim?.question)
        );
      if (one.conclusion !== undefined)
        return one.conclusion.project === project && claims.has(one.conclusion.question);
      return one.passage !== undefined && pieces.has(`${one.passage.document} ${one.passage.address}`);
    };
    return readOn(after, (from, limit) => {
      const { changes, next } = contradictionsChangedAfter(shelf.state.given.contradictions, from as never, limit);
      return {
        told: changes.flatMap(({ candidate, a, b, weight }): Move[] =>
          pins.conflicts.includes(candidate) || (weight === "duty" && (isMine(a) || isMine(b)))
            ? [{ why: "conflict_moved" }]
            : [],
        ),
        next,
      };
    });
  },
  imports: ({ shelf, pins }, after) =>
    readOn(after, (from, limit) => {
      const { items, next } = importChangesAfter(shelf.state.given.importing, from as never, limit);
      return {
        told: items.flatMap(({ edition }): Move[] =>
          pins.imported.includes(edition) ? [{ why: "acceptance_lapsed" }] : [],
        ),
        next,
      };
    }),
  // The feed names a row by an id of its register's own, and which row a case cites only waiting can tell, so what
  // moved is untold here until the consumer, which can wait, has looked.
  rows: ({ shelf, pins }, after) =>
    pins.rows.length === 0
      ? { told: [], next: after, isWhole: true }
      : readOn(after, (from, limit) => {
          const { moved, next } = rowsMovedAfter(shelf.state.given.registers, from as never, limit);
          return { told: moved.map(() => "untold" as const), next };
        }),
  published: ({ shelf, pins, at }, after) => {
    const isPinned = (of: string, edition: number) =>
      pins.editions.some((one) => one.case === of && one.edition === edition);
    return readOn(after, (from, limit) => {
      const { items, next } = movesAfter(shelf.state.given.publication, from as never, limit);
      return {
        told: items.flatMap((move): Move[] => {
          if (!("edition" in move)) return [];
          const isOwn = move.case === at?.case;
          if (move.happened === "ordered")
            return isOwn || isPinned(move.case, move.edition) ? [{ why: "order_moved" }] : [];
          if (move.happened === "published")
            return isOwn || (move.supersedes !== null && isPinned(move.case, move.supersedes))
              ? [{ why: "edition_overtaken" }]
              : [];
          if (move.happened === "withdrawn" || move.happened === "deleted")
            return isOwn || isPinned(move.case, move.edition) ? [{ why: "edition_overtaken" }] : [];
          return [];
        }),
        next,
      };
    });
  },
  lens: ({ shelf, project }, after) =>
    readOn(after, (from, limit) => {
      const { given } = shelf.state;
      const { moved, next } = lensMovedAfter(given.bias, from as never, limit);
      const lens = lensFor(given.bias, given.whole(), project);
      const sets = new Set<string>(
        [...(lens.inForce === true ? lens.sets : []), ...lens.pinsNotInForce].map(({ set }) => set),
      );
      return {
        told: moved.flatMap((one): Move[] =>
          "project" in one
            ? one.project === null || one.project === project
              ? [{ why: "lens_changed" }]
              : []
            : sets.has(one.set)
              ? [{ why: "lens_changed" }]
              : [],
        ),
        next,
      };
    }),
  determinations: ({ shelf, pins, at, project }, after) => {
    const given = shelf.state.determinations;
    if (given === null) return { told: ["untold"], next: after, isWhole: true };
    const of = { case: at?.case ?? null, findings: pins.findings.map(({ finding }) => finding) };
    const { moved, next } = given.movedAfter(project, of, after as string | null);
    return { told: moved ? [{ why: "determination_changed" }] : [], next, isWhole: true };
  },
};
const documentsIn = ({ documents }: Pins): ReadonlySet<string> => new Set(documents.map(({ document }) => document));
const NAMES = Object.keys(FEEDS) as readonly FeedName[];

/** Where every feed stands now, for a case about to be composed: what is told from here on is told since. */
export function placesNow(
  shelf: Shelf,
  of: { readonly case: Id<"CASE"> | null; readonly findings: readonly QuestionId[] },
): Places {
  const pins = {
    ...NOTHING_PINNED,
    findings: of.findings.map((finding) => ({ finding, version: "", role: "relied_on" as const })),
    rows: ["any"],
  };
  const at = of.case === null ? null : { case: of.case, edition: 1 };
  const places: { [Name in FeedName]?: JsonValue } = {};
  for (const name of NAMES) {
    let next: JsonValue = null;
    for (;;) {
      const read = FEEDS[name]({ shelf, pins, at, project: shelf.project }, next);
      next = read.next;
      if (read.isWhole) break;
    }
    places[name] = next;
  }
  return places;
}
const NOTHING_PINNED: Pins = {
  findings: [],
  beneath: [],
  documents: [],
  pieces: [],
  calculations: [],
  norms: [],
  rows: [],
  registers: [],
  imported: [],
  editions: [],
  conflicts: [],
  outcomes: [],
  credits: [],
  digests: {},
};

// ---- what is compared as it stands ----

/** A digest of how each thing without a feed stands now, for the causes a change of it is told by. */
export function digestsNow(
  shelf: Shelf,
  of: {
    readonly pins: Omit<Pins, "digests">;
    readonly draft: string;
    readonly case: Id<"CASE">;
    readonly edition: number;
    readonly creditKey: string;
    readonly at: Instant;
  },
): Pins["digests"] {
  const { given } = shelf.state;
  const whole = given.whole();
  const { pins, draft } = of;
  const papers = pins.documents.map(({ document }) => document).filter((id) => !isObservation(id));
  const accounts = pins.documents.map(({ document }) => document).filter(isObservation);
  const facts = inBatches(papers, (some) => documentFacts(given.capturing, some));
  const held = inBatches(papers, (some) => heldDocuments(given.capturing, whole, some));
  const rows = (statement: Parameters<Shelf["rows"]>[0]) => shelf.rows(statement).map((row) => Object.values(row));
  const day = dayIn(shelf.state, of.at);
  const digests: { readonly [Cause in (typeof COMPARED)[number]]: () => unknown } = {
    finding_moved: () => [
      inBatches(pins.pieces, (some) => earnedBy(given.contents, whole, some)),
      held.map((one) => one?.grade.letter ?? null),
    ],
    source_lapsed: () => [
      facts.map((one) => [one?.name ?? null, one?.address ?? null]),
      rows(
        sql`SELECT material, said, safe FROM ${KNOWS} WHERE project = ${shelf.project} AND draft = ${draft} ORDER BY material`,
      ),
      rows(
        sql`SELECT w.owner FROM ${WORDS} AS w JOIN ${KNOWS} AS k ON k.project = w.project AND k.said = w.owner WHERE k.project = ${shelf.project} AND k.draft = ${draft} ORDER BY w.owner`,
      ),
    ],
    copy_lapsed: () => [
      rows(
        sql`SELECT document, over, not_personal, marked FROM ${HOME_CHECK} WHERE project = ${shelf.project} AND draft = ${draft} ORDER BY document`,
      ),
      rows(
        sql`SELECT l.left_id FROM ${LEFT_VISIBLE} AS l JOIN ${WORDS} AS w ON w.project = l.project AND w.owner = l.left_id WHERE l.project = ${shelf.project} AND l.draft = ${draft} ORDER BY l.left_id`,
      ),
      rows(
        sql`SELECT document, what FROM ${LEFT_OUT} WHERE project = ${shelf.project} AND draft = ${draft} ORDER BY document, what`,
      ),
    ],
    material_removed: () => [
      facts.map((one) => (one === null ? null : [one.state === "retired", one.setAside])),
      held.map((one) => one?.heldFrom ?? null),
      inBatches(accounts, (some) => observationsNamed(given.contents, whole, some)).map((one) =>
        one === null ? null : one.withdrawn !== null,
      ),
    ],
    credit_changed: () => [
      rows(
        sql`SELECT credit, level FROM ${CREDIT} WHERE project = ${shelf.project} AND edition = ${of.creditKey} ORDER BY n`,
      ),
      pins.credits.map(({ credit }) =>
        rows(sql`SELECT level FROM ${CREDIT} WHERE project = ${shelf.project} AND credit = ${credit}`),
      ),
    ],
    // The feed of the project's own acts tells of its bar.
    bar_changed: () => null,
    lens_changed: () => {
      const lens = lensFor(given.bias, whole, shelf.project);
      return [lens.inForce, lens.inForce === true ? lens.fingerprint : null, lens.pinsNotInForce];
    },
    stake_changed: () => [given.stake(shelf.project), teamIdentityOf(given.publicRead).stake],
    conflict_moved: () =>
      rows(
        sql`SELECT ack, shown FROM ${ACKNOWLEDGED} WHERE project = ${shelf.project} AND draft = ${draft} AND thing LIKE 'conflict %' ORDER BY ack`,
      ),
    calculation_changed: () =>
      pins.calculations.map(({ calculation }) => {
        const read = calculationForCase(given.analysis, whole, calculation);
        return read.ok ? [read.value.calculation, read.value.settings, read.value.workbook] : read.code;
      }),
    standard_changed: () =>
      pins.norms.map(({ norm, body }) => {
        const read = normOf(given.norms, whole, norm);
        const bound = body === null ? null : binds(given.norms, whole, { norm, body, date: day });
        return [
          read.ok ? [read.value.citation, read.value.issuer, read.value.held, read.value.detail] : read.code,
          bound,
        ];
      }),
    actions_changed: () =>
      shelf.state.outwardActs?.(whole, shelf.project, {
        draft: draft as never,
        case: of.edition > 0 ? of.case : null,
      }) ?? null,
    check_fails: () =>
      rows(
        sql`SELECT a.ack, a.shown, w.owner FROM ${ACKNOWLEDGED} AS a LEFT JOIN ${WORDS} AS w ON w.project = a.project AND w.owner = a.ack WHERE a.project = ${shelf.project} AND a.draft = ${draft} AND a.thing NOT LIKE 'conflict %' ORDER BY a.ack`,
      ),
  };
  return Object.fromEntries(COMPARED.map((cause) => [cause, sha256(keyOf(digests[cause]() ?? null))]));
}

// ---- where one stands ----

export type Prepared = {
  readonly id: PreparationId;
  readonly n: number;
  readonly draft: string;
  readonly at: EditionRef;
  readonly by: Actor;
  readonly when: Instant;
  readonly sha256: string;
  readonly opens: string;
  readonly seen: string;
  readonly pins: Pins;
  readonly places: Places;
  readonly stands: "held" | "void" | "published";
  readonly why: readonly VoidCause[];
  readonly moved: readonly QuestionId[];
};
export const preparedOf = (row: Row): Prepared => ({
  id: String(row.preparation) as PreparationId,
  n: Number(row.n),
  draft: String(row.draft),
  at: { case: String(row.case_id) as Id<"CASE">, edition: Number(row.edition) },
  by: String(row.by_actor) as Actor,
  when: String(row.at) as Instant,
  sha256: String(row.sha256),
  opens: String(row.opens),
  seen: String(row.seen),
  pins: json(row.pins),
  places: json(row.places),
  stands: String(row.stands) as Prepared["stands"],
  why: json(textOrNull(row.why) ?? "[]"),
  moved: json(textOrNull(row.moved) ?? "[]"),
});
export function preparedAt(shelf: Shelf, id: string): Prepared | null {
  const row = shelf.row(sql`SELECT * FROM ${PREPARATION} WHERE project = ${shelf.project} AND preparation = ${id}`);
  return row === null ? null : preparedOf(row);
}

const PUBLISHED = (as: EditionRef): HeldState => ({ is: "published", as });

/** Where a prepared case stands now. Whether anything it rests on could not be read is said, and never read as held. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:8ghvb1 — Undetermined is a first-class answer
export function standsNow(shelf: Shelf, one: Prepared): HeldState {
  const { publication } = shelf.state.given;
  // One whose very text is published is published, whether or not anybody said so here.
  if (
    editionsOf(publication, one.at.case).some(
      ({ edition, sha256: digest }) => edition === one.at.edition && digest === one.sha256,
    )
  )
    return PUBLISHED(one.at);
  if (one.stands === "void") return { is: "void", why: one.why, findings: one.moved };
  try {
    const { causes, isUntold, findings } = causesNow(shelf, one);
    if (causes.length > 0) return { is: "void", why: causes, findings };
    return isUntold ? { is: "undetermined" } : { is: "held" };
  } catch {
    // Whatever failed to be read, the case can't be said to be held.
    return { is: "undetermined" };
  }
}

/** Every cause found now by which a held case is void, and whether anything could not be told. */
export function causesNow(
  shelf: Shelf,
  one: Prepared,
): {
  readonly causes: readonly VoidCause[];
  readonly findings: readonly QuestionId[];
  readonly isUntold: boolean;
  readonly places: Places;
} {
  const { state, project } = shelf;
  const { given } = state;
  const { pins } = one;
  const causes = new Set<VoidCause>();
  const findings = new Set<QuestionId>();
  let isUntold = false;
  const naming = statementFacts(given.caseDrafts, {
    project,
    statement: { sentences: [], exclusions: [] },
    named: { draft: one.draft as never, as: one.at },
    publisher: one.by,
  });
  // canon:cs1yvh — A draft is bound to its case only by the publisher's named act
  if (naming.draft === null) causes.add("replaced");
  if (given.owners(project)?.owners.includes(one.by) !== true || !given.activeMember(one.by))
    causes.add("preparer_changed");
  if (given.counselMatter(project)) causes.add("counsel_matter");
  const papers = pins.documents.filter(({ document }) => !isObservation(document));
  const facts = inBatches(
    papers.map(({ document }) => document),
    (some) => documentFacts(given.capturing, some),
  );
  // A document since limited to other projects is one whoever prepared the case may see no longer.
  if (facts.some((fact) => fact?.limitedTo != null && !fact.limitedTo.includes(project)))
    causes.add("preparer_changed");
  // canon:jp8djv — A withdrawal waiting in the inbox holds publication
  if (
    withdrawalsWaiting(
      given.sources,
      pins.documents.map(({ document }) => document),
    ).length > 0
  )
    causes.add("source_lapsed");
  const lapsed = carriageLapsed(
    given.contents,
    papers.map(({ document, copy, container }) => ({ document, copy, container })),
    one.when,
  );
  if (lapsed.length > 0) causes.add("copy_lapsed");
  if (getText(shelf, `${one.id}:text`) === null) causes.add("check_fails");
  const now = digestsNow(shelf, {
    pins,
    draft: one.draft,
    case: one.at.case,
    edition: one.at.edition,
    creditKey: creditKeyOf(shelf, one),
    at: one.when,
  });
  for (const cause of COMPARED) if (now[cause] !== pins.digests[cause]) causes.add(cause);
  const places: { [Name in FeedName]?: JsonValue } = {};
  for (const name of NAMES) {
    const read = FEEDS[name]({ shelf, pins, at: one.at, project }, one.places[name] ?? null);
    places[name] = read.next;
    if (!read.isWhole) isUntold = true;
    for (const move of read.told) {
      if (move === "untold") isUntold = true;
      else {
        causes.add(move.why);
        if (move.finding !== undefined) findings.add(move.finding);
      }
    }
  }
  return {
    causes: [...causes],
    findings: [...findings].filter((id) => pins.findings.some(({ finding }) => finding === id)),
    isUntold,
    places,
  };
}
export const creditKeyOf = (shelf: Shelf, { draft, at }: Pick<Prepared, "draft" | "at">): string =>
  editionKey(shelf, draft, { as: "next_edition", ...at });

/** Writes down that a prepared case is void, or published, and clears its text. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function settle(
  tx: Transaction,
  shelf: Shelf,
  one: Pick<Prepared, "id">,
  as:
    | { readonly is: "void"; readonly why: readonly VoidCause[]; readonly findings: readonly QuestionId[] }
    | { readonly is: "published" },
): void {
  const { project, state } = shelf;
  const why = as.is === "void" ? keyOf(as.why) : null;
  const moved = as.is === "void" ? keyOf(as.findings) : null;
  runIn(
    tx,
    sql`UPDATE ${PREPARATION} SET stands = ${as.is}, why = ${why}, moved = ${moved} WHERE project = ${project} AND preparation = ${one.id}`,
  );
  runIn(tx, sql`DELETE FROM ${PREPARED_TEXT} WHERE project = ${project} AND owner LIKE ${`${one.id}:%`}`);
  const [last] = runIn(tx, sql`SELECT max(position) AS position FROM ${MOVED} WHERE project = ${project}`);
  const position = Math.max(Number(last?.position ?? 0) + 1, state.now());
  runIn(
    tx,
    sql`INSERT INTO ${MOVED} (project, position, preparation, state, at) VALUES (${project}, ${position}, ${one.id}, ${as.is}, ${state.instant()})`,
  );
}
