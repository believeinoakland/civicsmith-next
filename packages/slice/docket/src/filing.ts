// A filing as it is held: what it states now, how it stands, what keeps it from being placed, and what was done on it;
// and the reads that answer it.

import type { InformationId } from "@civicsmith/intake-capture";
import type { AsData } from "@civicsmith/intake-file-safety";
import type { FileStated } from "@civicsmith/intake-gathering";
import type { InboxId, Removed } from "@civicsmith/intake-inbox";
import { type Id, type Instant, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { EntryFrom } from "@civicsmith/slice-public-docket";
import type * as C from "../contract.ts";
import { caseOf, entryAt } from "./cases.ts";
import { archivedCopy, documentBars, gradeOf, heldNow, seesDocument } from "./documents.ts";
import { filingId } from "./ids.ts";
import { DOCKET_PAGE_MAX } from "./limits.ts";
import { accept, refuse } from "./outcome.ts";
import type { RunOf } from "./runs.ts";
import { type DocketState, nextPosition, runIn } from "./state.ts";
import { ACT, FILING, MOVED, NOTE, PLACED, REASON, SESSION, STATED, UNDER_WAY } from "./tables.ts";
import { bit, caseId, idOf, json, jsonOrNull, limitOf, textOrNull } from "./values.ts";

/** What a filing states, as it is kept: the plain data an op was given, once it was judged. */
export type Stated = C.FilingStated;
export type ItemStated = AsData<Pick<FileStated, "evidence" | "letter" | "weighing">>;

export type Filing = {
  readonly n: number;
  readonly id: C.FilingId;
  readonly case: Id<"CASE">;
  readonly edition: number;
  readonly project: Id<string>;
  readonly kind: C.FilingKind;
  readonly document: InformationId | null;
  readonly item: InboxId | null;
  readonly found: C.FoundBy;
  readonly by: Actor;
  readonly at: Instant;
  /** What it states now, `null` once that was expunged. */
  readonly states: Stated | null;
  readonly removed: AsData<Removed> | null;
  readonly goes: C.FiledWhere["on"] | null;
  /** Whether the first shelf owes it, were it still to be placed. */
  readonly owes: boolean;
  readonly contests: boolean;
  readonly namesPrivatePerson: boolean;
  readonly ended: {
    readonly is: "declined" | "taken_back";
    readonly because: C.DeclinedFor | null;
    readonly act: number;
  } | null;
  readonly acts: number;
};

export function filingRead(state: DocketState, row: Row): Filing {
  const id = String(row.filing) as C.FilingId;
  const said = state.row(sql`SELECT states FROM ${STATED} WHERE filing = ${id} ORDER BY act DESC LIMIT 1`);
  return {
    n: Number(row.n),
    id,
    case: caseId(row.case_id),
    edition: Number(row.edition),
    project: idOf(row.project),
    kind: String(row.kind) as C.FilingKind,
    document: textOrNull<InformationId>(row.document),
    item: textOrNull<InboxId>(row.item),
    found: String(row.found) as C.FoundBy,
    by: String(row.by_actor) as Actor,
    at: String(row.at) as Instant,
    states: said === null ? null : json<Stated>(said.states),
    removed: jsonOrNull<AsData<Removed>>(row.removed),
    goes: textOrNull<C.FiledWhere["on"]>(row.goes),
    owes: bit(row.owes),
    contests: bit(row.contests),
    namesPrivatePerson: bit(row.private),
    ended:
      row.ended === null
        ? null
        : {
            is: String(row.ended) as "declined" | "taken_back",
            because: textOrNull<C.DeclinedFor>(row.ended_because),
            act: Number(row.ended_act),
          },
    acts: Number(row.acts),
  };
}
export function filingHeld(state: DocketState, id: unknown): Filing | null {
  const known = filingId(id);
  const row = known === null ? null : state.row(sql`SELECT * FROM ${FILING} WHERE filing = ${known}`);
  return row === null ? null : filingRead(state, row);
}

/** Whether the call may see a filing: as its document is seen, or was last, and by every member where it rests on none. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const seesFiling = (state: DocketState, ctx: CallContext, { document }: Pick<Filing, "document">): boolean =>
  document === null || seesDocument(state, ctx, document);

/** Whether the call may see what a placing not public yet is to list. */
export function seesPlacing(state: DocketState, ctx: CallContext, { filing }: Row): boolean {
  if (filing == null) return true;
  const one = filingHeld(state, filing);
  return one !== null && seesFiling(state, ctx, one);
}

export function filingSeen(state: DocketState, ctx: CallContext, id: unknown): Filing | null {
  const one = filingHeld(state, id);
  return one !== null && seesFiling(state, ctx, one) ? one : null;
}

// ---- how one stands ----

const reasonOf = (state: DocketState, act: number): string | null =>
  textOrNull(state.row(sql`SELECT reason FROM ${REASON} WHERE act = ${act}`)?.reason);

/** How a filing stands now. Whether its entry was taken back is read from the public docket each time. */
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
export function standsOf(state: DocketState, one: Filing): C.FilingStands {
  const { ended } = one;
  if (ended !== null) {
    const act = state.row(sql`SELECT by_actor, at FROM ${ACT} WHERE act = ${ended.act}`);
    if (act === null) throw new TypeError("docket: the act that ended a filing is not held");
    const said = {
      reason: reasonOf(state, ended.act),
      by: String(act.by_actor) as Actor,
      at: String(act.at) as Instant,
    };
    return ended.because === null ? { is: "taken_back", ...said } : { is: "declined", because: ended.because, ...said };
  }
  const placing = state.row(
    sql`SELECT placing FROM ${UNDER_WAY} WHERE filing = ${one.id} AND stopped_at IS NULL ORDER BY n DESC LIMIT 1`,
  );
  if (placing !== null) return { is: "placing", placing: String(placing.placing) as C.PlacingId };
  const placed = state.row(sql`SELECT entry, place FROM ${PLACED} WHERE filing = ${one.id} ORDER BY n DESC LIMIT 1`);
  if (placed !== null) {
    const entry = Number(placed.entry);
    const takenBackBy = entryAt(state, one.case, entry)?.takenBack?.by ?? null;
    return { is: placed.place === "receipt" ? "received" : "placed", entry, takenBackBy };
  }
  return { is: one.goes === "record_only" ? "record_only" : "to_place" };
}
/** Whether a filing stands so that acts on it, and on placing it, are done: not placed, being placed, received, declined
 *  or taken back. */
export const isOpen = (stands: C.FilingStands): boolean =>
  stands.is === "to_place" ||
  stands.is === "record_only" ||
  ((stands.is === "placed" || stands.is === "received") && stands.takenBackBy !== null);
/** Whether an owner may place or decline it now. */
// canon:8ja28f — An outside response is captured with its grade and an archive copy, and a member chooses where it goes, with a reason
export const isPlaceable = (one: Filing, stands: C.FilingStands): boolean =>
  isOpen(stands) && one.goes !== "record_only";
/** Whether the first shelf owes it now. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
export const isOwed = (one: Filing, stands: C.FilingStands): boolean =>
  one.owes && (isOpen(stands) || stands.is === "placing");

/** What keeps a filing from being placed whole as things stand. An order's entry may go without its copy, so nothing
 *  does. */
// canon:yz1ber — There are no confidential docket entries
// canon:41fn5w — A public "Reactions elsewhere" entry shows date, source, links and a summary in the team's words, never the article whole
export function barsOf(state: DocketState, ctx: CallContext, one: Filing): readonly C.PlacingBar[] {
  if (one.kind === "court_order") return [];
  const { states, document } = one;
  if (states === null) return ["expunged"];
  const held = document === null ? null : heldNow(state, ctx, document);
  const bars: C.PlacingBar[] =
    document === null ? [] : [...documentBars(state, ctx, document, one.kind === "response")];
  if (one.namesPrivatePerson) bars.push("names_private_person");
  // canon:yq4kcs — Only the submitter redacts its own material
  if ("homeDetails" in states) {
    if (states.homeDetails === "not_to_show") bars.push("tells_home_details");
    if (states.homeDetails === "own_unasked") bars.push("sender_not_asked");
  }
  if (states.kind === "reaction") {
    if (held !== null && archivedCopy(state, ctx, held) === null) bars.push("archive_copy_missing");
    if (states.summary === null) bars.push("summary_missing");
  }
  if (states.origin === null && held !== null && held.address === null) bars.push("origin_missing");
  return bars;
}

export function pressureOn(state: DocketState, filing: string): C.Pressure | null {
  const row = state.row(
    sql`SELECT a.*, n.note FROM ${ACT} a LEFT JOIN ${NOTE} n ON n.act = a.act WHERE a.filing = ${filing} AND a.did IN ('marked_pressure', 'unmarked_pressure') ORDER BY a.act DESC LIMIT 1`,
  );
  return row === null || row.did === "unmarked_pressure"
    ? null
    : {
        kind: String(row.pressure) as C.PressureKind,
        note: textOrNull(row.note),
        by: String(row.by_actor) as Actor,
        at: String(row.at) as Instant,
      };
}

/** How a filing stood when read: its acts, and what the public docket did to it since. */
// canon:343836 — A write over a stale base is never silently applied
export const seenAs = (one: Filing, stands: C.FilingStands): C.FilingSeen =>
  sha256(JSON.stringify([one.id, one.acts, stands])).slice(0, 32) as C.FilingSeen;

// canon:cn9keg — The docket has three shelves
export function shownOf(state: DocketState, ctx: CallContext, one: Filing): C.FilingShown {
  const stands = standsOf(state, one);
  const held = one.document === null ? null : heldNow(state, ctx, one.document);
  return {
    filing: one.id,
    kind: one.kind,
    states: one.states as AsData<C.FilingStated> | null,
    removed: one.removed,
    document: one.document,
    item: one.item,
    grade: held === null ? null : gradeOf(held),
    archived: held === null ? null : archivedCopy(state, ctx, held),
    found: one.found,
    by: one.by,
    at: one.at,
    stands,
    bars: barsOf(state, ctx, one),
    owed: isOwed(one, stands),
    pressure: pressureOn(state, one.id),
    project: one.project,
    seen: seenAs(one, stands),
  };
}

// ---- keeping one ----

export type Did = C.FilingAct["did"];
type Kept = {
  readonly did: Did;
  readonly reason?: string | null;
  readonly note?: string | null;
  readonly pressure?: C.PressureKind | null;
};
/** Keeps an act on a filing, by whoever the call names, and answers its number. */
// canon:xx89t3 — Every authored act is attributed
// canon:2dg6xp — The record states both the signer and the session that delivered an attested act
export function keepAct(
  state: DocketState,
  tx: Transaction,
  by: { readonly caller: Actor; readonly session: string | null },
  filing: string,
  { did, reason = null, note = null, pressure = null }: Kept,
): number {
  const [last] = runIn(tx, sql`SELECT act, place FROM ${ACT} WHERE filing = ${filing} ORDER BY act DESC LIMIT 1`);
  const [made] = runIn(
    tx,
    sql`INSERT INTO ${ACT} (filing, place, base, did, by_actor, at, pressure) VALUES (${filing}, ${Number(last?.place ?? 0) + 1}, ${last?.act ?? null}, ${did}, ${by.caller}, ${state.instant()}, ${pressure}) RETURNING act`,
  );
  const act = Number(made?.act);
  if (reason !== null)
    runIn(tx, sql`INSERT INTO ${REASON} (act, filing, reason) VALUES (${act}, ${filing}, ${reason})`);
  if (note !== null) runIn(tx, sql`INSERT INTO ${NOTE} (act, filing, note) VALUES (${act}, ${filing}, ${note})`);
  if (by.session !== null)
    runIn(tx, sql`INSERT INTO ${SESSION} (thing, session) VALUES (${`${filing} ${act}`}, ${by.session})`);
  runIn(tx, sql`UPDATE ${FILING} SET acts = acts + 1 WHERE filing = ${filing}`);
  return act;
}

type Happened =
  | { readonly happened: "contests"; readonly stands: boolean }
  | { readonly happened: "pressure"; readonly kind: C.PressureKind | null };
/** Tells the packages above what others act on. */
// canon:3r4djs — How responses are found and placed after publication
export function tellMoved(
  state: DocketState,
  tx: Transaction,
  { filing, edition }: { readonly filing: string; readonly edition: number },
  moved: Happened,
): void {
  const [stands, kind] = moved.happened === "contests" ? [moved.stands ? 1 : 0, null] : [null, moved.kind];
  runIn(
    tx,
    sql`INSERT INTO ${MOVED} (position, at, filing, edition, happened, stands, kind) VALUES (${nextPosition(state, tx, MOVED)}, ${state.instant()}, ${filing}, ${edition}, ${moved.happened}, ${stands}, ${kind})`,
  );
}

/** Whether what is stated is one of what the first shelf owes: from the subject or a holder, something the case would
 *  have had to disclose, or an order to the team. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
export function isOwing(states: Stated): boolean {
  if (states.kind === "disclosure" || states.kind === "court_order") return true;
  return (states.kind === "response" || states.kind === "statement") && hasStanding(states.from);
}
// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
export const hasStanding = ({ who }: EntryFrom): boolean => who !== "other";

/** The columns that say again what a statement does, so that it can be expunged and they not. */
export const columnsOf = (states: Stated) => ({
  goes: "where" in states ? states.where.on : null,
  owes: isOwing(states) ? 1 : 0,
  contests: "contests" in states && states.contests ? 1 : 0,
  private: "namesPrivatePerson" in states && states.namesPrivatePerson ? 1 : 0,
});

// ---- the reads ----

// canon:cn9keg — The docket has three shelves
export const listRun: RunOf<typeof C.filings> = async (state, ctx, args) => {
  if (args.case !== null && caseOf(state, args.case) === null) return refuse("case_unknown");
  // A position is the id of a filing answered before. One the call may not see is refused as one that names nothing.
  const from = args.after === null ? null : filingSeen(state, ctx, args.after);
  const isOther = from !== null && args.case !== null && from.case !== args.case;
  if (args.after !== null && (from === null || isOther)) return refuse("position_malformed");
  const most = limitOf(args.limit, DOCKET_PAGE_MAX);
  const items: C.FilingShown[] = [];
  for (let n = from?.n ?? Number.MAX_SAFE_INTEGER; ; ) {
    const rows = state.rows(
      sql`SELECT * FROM ${FILING} WHERE n < ${n} AND (${args.case} IS NULL OR case_id = ${args.case}) ORDER BY n DESC LIMIT 100`,
    );
    for (const row of rows) {
      const one = filingRead(state, row);
      if (!seesFiling(state, ctx, one)) continue;
      if (args.stands !== null && standsOf(state, one).is !== args.stands) continue;
      if (items.length === most) return accept({ items, next: items.at(-1)?.filing ?? null });
      items.push(shownOf(state, ctx, one));
    }
    const last = rows.at(-1);
    if (last === undefined) return accept({ items, next: null });
    n = Number(last.n);
  }
};

export const readRun: RunOf<typeof C.readFiling> = async (state, ctx, { filing }) => {
  const one = filingSeen(state, ctx, filing);
  if (one === null) return refuse("filing_unknown");
  const history = state
    .rows(
      sql`SELECT a.*, r.reason, n.note FROM ${ACT} a LEFT JOIN ${REASON} r ON r.act = a.act LEFT JOIN ${NOTE} n ON n.act = a.act WHERE a.filing = ${one.id} ORDER BY a.act`,
    )
    .map(
      (row): C.FilingAct => ({
        did: String(row.did) as Did,
        by: String(row.by_actor) as Actor,
        at: String(row.at) as Instant,
        reason: textOrNull(row.reason ?? row.note),
      }),
    );
  return accept({ ...shownOf(state, ctx, one), history });
};
