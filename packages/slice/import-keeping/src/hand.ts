// What is held of imported cases, as the packages above read it: each case, each edition with what came of checking it
// and how it stands with its publisher, its findings with what each lacks, and the files it wants.
import type { Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type { Manifest } from "@civicsmith/slice-case-judging";
import type * as C from "../contract.ts";
import {
  checkedOf,
  type Edition,
  editionAsked,
  editionOf,
  editionsOf,
  findingRef,
  type Imported,
  importedOf,
  importsOf,
  isChecking,
  isGone,
  shownOf,
} from "./editions.ts";
import { findingsHeld, markOf, marksOf } from "./findings.ts";
import { gapRead } from "./gaps.ts";
import { isMarked, REMOVED } from "./gone.ts";
import { hasUnknownKey, keysOf } from "./keys.ts";
import { announcedIn, deletedFrom, publisherStanding, readWhole, unverifiedPast } from "./moves.ts";
import { accept, type Judged, refuse } from "./outcome.ts";
import { saysOf } from "./saying.ts";
import type { HeldState } from "./state.ts";
import { CHECK_ITEM, FILE, FINDING_GAP, GAP, GONE_EDITION, HELD, IMPORTED, MATERIAL } from "./tables.ts";
import { goneAs, piecesOf } from "./texts.ts";
import { json, jsonOrNull } from "./values.ts";

// ---- cases and editions ----

/** Whether every file an edition lists is here as listed, but for what was expunged from here. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
const isWhole = (state: HeldState, edition: string): boolean =>
  wantedOf(state, edition).every(({ expunged, listed }) => expunged || !listed);

export function inHand(state: HeldState, edition: Edition): C.EditionInHand {
  const { id, imported, number } = edition;
  const of = importedOf(state, imported);
  if (of === null) throw new TypeError("import-keeping: an edition held of no case");
  return {
    imported,
    edition: number,
    id,
    team: of.team,
    case: of.case,
    title: edition.title,
    address: edition.address,
    document: edition.document,
    manifest: edition.manifest,
    broughtBy: edition.by,
    broughtAt: edition.at,
    from: edition.from,
    shown: shownOf(state, id),
    marks: marksOf(state, id),
    whole: isWhole(state, id),
    checking: isChecking(state, edition),
    checks: checkedOf(state, id)?.run ?? 0,
    publisher: publisherStanding(state, edition),
  };
}
function caseInHand(state: HeldState, { id, team, case: ofCase }: Imported): C.CaseInHand {
  const editions = editionsOf(state, id);
  const [newest] = editions;
  return {
    imported: id,
    team,
    case: ofCase,
    displayName: newest?.displayName ?? null,
    editions: editions.map((edition) => inHand(state, edition)),
    expunged: state
      .rows(sql`SELECT * FROM ${GONE_EDITION} WHERE imported = ${id} ORDER BY number DESC`)
      .map((row) => ({ ...goneAs(row), id: String(row.edition) as C.ImportedEditionId, edition: Number(row.number) })),
    disagreesWith: importsOf(state, team, ofCase)
      .map((one) => one.id)
      .filter((other) => other !== id),
    announced: announcedIn(state, id),
    unverified: unverifiedPast(state, id, newest?.number ?? 0),
    docketReadAt: readWhole(state, id),
    keys: keysOf(state, id),
    keyUnlisted: hasUnknownKey(state, id),
  };
}
type Which = Parameters<typeof C.casesInHand>[1];
export function* casesRead(state: HeldState, of: Which): Generator<C.CaseInHand> {
  const rows = state.rows(
    of === "all"
      ? sql`SELECT imported FROM ${IMPORTED} ORDER BY latest DESC`
      : "case" in of
        ? sql`SELECT imported FROM ${IMPORTED} WHERE case_id = ${of.case} ORDER BY latest DESC`
        : sql`SELECT imported FROM ${IMPORTED} WHERE imported = ${of.imported}`,
  );
  for (const row of rows) {
    const held = importedOf(state, String(row.imported));
    if (held !== null) yield caseInHand(state, held);
  }
}
export function editionRead(
  state: HeldState,
  of: C.ImportedEditionId | C.ImportedAsked,
): Judged<C.EditionInHand, C.EditionRefused> {
  if (typeof of === "object") {
    const asked = editionAsked(state, of);
    return asked.ok ? accept(inHand(state, asked.value)) : asked;
  }
  const edition = editionOf(state, of);
  if (edition !== null) return accept(inHand(state, edition));
  return refuse(isGone(state, of) ? "edition_expunged" : "edition_not_held");
}
/** An edition that whoever names it knows to be held. */
export function mustHold(state: HeldState, id: string): Edition {
  const edition = editionOf(state, id);
  if (edition === null) throw new TypeError("import-keeping: an edition asked for by its id is not held");
  return edition;
}

export function pageOf(state: HeldState, id: string): ReturnType<typeof C.editionPage> {
  const edition = mustHold(state, id);
  return {
    says: saysOf(state, edition.imported),
    check: checkRead(state, id),
    sourceBar: edition.bar,
    sourceLens: json(piecesOf(state, id, "lens")),
  };
}
function checkRead(state: HeldState, id: string): C.CheckInHand | null {
  const checked = checkedOf(state, id);
  if (checked === null) return null;
  const { row, at } = checked;
  const counts = new Map(
    state
      .rows(sql`SELECT list, count(*) AS n FROM ${CHECK_ITEM} WHERE edition = ${id} GROUP BY list`)
      .map((one) => [String(one.list), Number(one.n)]),
  );
  const of = (list: C.CheckList): number => counts.get(list) ?? 0;
  return {
    checker: json(row.checker),
    notJudged: json(row.not_judged),
    lists: {
      signatures: of("signatures"),
      differs: of("differs"),
      missing: of("missing"),
      otherCopies: of("otherCopies"),
      restsOn: of("restsOn"),
    },
    at,
    keys: json(row.keys),
  };
}

// ---- findings ----

export function* findingsRead(state: HeldState, id: string): Generator<C.FindingInHand> {
  const edition = mustHold(state, id);
  const taken = takenAt(state, edition);
  for (const { finding, key, role, claim, published, legs, rests } of findingsHeld(state, id))
    yield {
      ref: findingRef(edition, finding),
      key,
      role,
      claim,
      published,
      mark: markOf(state, id, finding),
      check: jsonOrNull(piecesOf(state, id, `finding:${finding}`)),
      taken: rests.flatMap((place) => taken.get(place) ?? []),
      legs,
    };
}
/** The documents and observations a publisher deleted from an edition, by their places in it. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
function takenAt(state: HeldState, edition: Edition): ReadonlyMap<number, C.MaterialTaken> {
  const taken = new Map<number, C.MaterialTaken>();
  for (const [material, by] of deletedFrom(state, edition, publisherStanding(state, edition).taken)) {
    const row = state.row(sql`SELECT n, sha FROM ${MATERIAL} WHERE edition = ${edition.id} AND sha = ${material}`);
    taken.set(Number(row?.n), { material: String(row?.sha) as Sha256Hex, by });
  }
  return taken;
}
// canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
export const gapsRead = (state: HeldState, edition: string, finding: string): ReturnType<typeof C.gapsInHand> =>
  state
    .rows(
      sql`SELECT g.*, f.since FROM ${FINDING_GAP} f JOIN ${GAP} g ON g.edition = f.edition AND g.n = f.n WHERE f.edition = ${edition} AND f.finding = ${finding} ORDER BY g.n`,
    )
    .map((row) => ({ ...gapRead(row), since: String(row.since) as Instant }));

/** What the signed text states of each act by each rule, as it was kept beside the edition. */
export const outcomesRead = (state: HeldState, id: string): readonly C.OutcomeInHand[] =>
  jsonOrNull<readonly C.OutcomeInHand[]>(piecesOf(state, mustHold(state, id).id, "outcomes")) ?? [];

// ---- files ----

/** The files an edition held lacks or holds altered, in its manifest's order; and the original of each thing it names
 *  and does not carry, known by its digest alone. */
export function wantedOf(state: HeldState, edition: string): readonly C.FileWanted[] {
  const files = state.rows(
    sql`SELECT f.path, f.sha, f.bytes, f.part, f.cause FROM ${FILE} f LEFT JOIN ${HELD} h ON h.edition = f.edition AND h.path = f.path WHERE f.edition = ${edition} AND (h.sha IS NULL OR h.sha <> f.sha) ORDER BY f.n`,
  );
  const originals = state.rows(
    sql`SELECT m.sha, m.removed FROM ${MATERIAL} m WHERE m.edition = ${edition} AND m.path IS NULL AND NOT EXISTS (SELECT 1 FROM ${HELD} h WHERE h.edition = m.edition AND h.path = m.sha) ORDER BY m.n`,
  );
  return [
    ...files.map((row) => ({
      path: String(row.path),
      listed: true,
      sha256: String(row.sha) as Sha256Hex,
      bytes: Number(row.bytes),
      part: Number(row.part),
      // Gone from this very edition, it is not asked for though a member has given it for another.
      expunged: row.cause === REMOVED || isMarked(state, String(row.path), String(row.sha)),
    })),
    ...originals.map(({ sha, removed }) => {
      const digest = String(sha) as Sha256Hex;
      return {
        path: digest,
        listed: false,
        sha256: digest,
        bytes: 0,
        part: 0,
        expunged: removed !== null || isMarked(state, digest, digest),
      };
    }),
  ];
}
export const wantedBy = (state: HeldState, { files }: Pick<Manifest, "files">): readonly C.FileWanted[] =>
  files.map(({ path, sha256, bytes, part }) => ({
    path,
    listed: true,
    sha256,
    bytes,
    part,
    expunged: isMarked(state, path, sha256),
  }));
