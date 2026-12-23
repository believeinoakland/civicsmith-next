// Removing for good what may not be held of an imported case: an edition whole; what a member wrote on one; or what its
// publisher said beside its editions. That it was done stays, by whom, when and on what ground.
import { type DemandKindUnlisted, documentFacts, type InformationId } from "@civicsmith/intake-capture";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import {
  type Actor,
  askHold,
  type ExpungeGround,
  expunge,
  type GroundIncomplete,
  type HoldAnswer,
  type HoldInPlace,
  type HoldUnknown,
  type Row,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type Edition, editionAsked, type Imported, importAsked } from "./editions.ts";
import { mayDrop } from "./files.ts";
import { doneOn, Eyes, flagRow } from "./flags.ts";
import { drawn } from "./ids.ts";
import { saidKey } from "./keeping.ts";
import { movesOfEntry, movesOfText, tellingOf } from "./moves.ts";
import { type Answer, accept, type Judged, refuse } from "./outcome.ts";
import { actRefused, type ImportState, isSession, runIn } from "./state.ts";
import {
  ACCEPTED,
  APPLIED,
  APPLIED_WORDS,
  CHECKING,
  ENTRY,
  ENTRY_SAYS,
  FILING,
  GONE_EDITION,
  GONE_WORDS,
  HELD,
  MATERIAL,
  OF_ONE,
  PROGRESS,
  SAYS,
  UNDER_HOLD,
  UNSAID,
  WORDS,
} from "./tables.ts";
import { keepDone, moved, nextPosition, tell } from "./telling.ts";
import { clearOf, keepWords } from "./texts.ts";
import { json, wordsOf, written } from "./values.ts";
import { applicationSeen } from "./weighing.ts";

/** Why a ground is none the record knows. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
function groundRefused(state: ImportState, ground: ExpungeGround): GroundIncomplete | DemandKindUnlisted | null {
  if (ground.ground === "court_order") return ground.order.trim() === "" ? "ground_incomplete" : null;
  if (ground.ground !== "lawful_demand") return null;
  if (ground.demand.trim() === "" || ground.demandKind.trim() === "") return "ground_incomplete";
  return state.given.demandKnown(ground.demandKind) ? null : "demand_kind_unlisted";
}

type Held = HoldInPlace | HoldUnknown | GroundIncomplete;
/** One removing under way: each row that goes leaves its tombstone, on one ground and under one answer of the hold. */
class Clearing {
  readonly state: ImportState;
  readonly tx: Transaction;
  readonly by: Actor;
  readonly at: Instant;
  readonly #ground: ExpungeGround;
  readonly #hold: HoldAnswer;
  /** Why the removing is refused, once it is. */
  refused: Held | null = null;
  constructor(state: ImportState, tx: Transaction, by: Actor, ground: ExpungeGround, hold: HoldAnswer) {
    this.state = state;
    this.tx = tx;
    this.by = by;
    this.at = state.instant();
    this.#ground = ground;
    this.#hold = hold;
  }
  get ground(): ExpungeGround["ground"] {
    return this.#ground.ground;
  }
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  rows(table: TableDeclaration, key: Row): void {
    if (this.refused !== null) return;
    const left = expunge(this.tx, table, key, this.#ground, this.by, this.#hold);
    if (left.ok || left.code === "nothing_to_expunge") return;
    const { code } = left;
    if (code !== "hold_in_place" && code !== "hold_unknown" && code !== "ground_incomplete")
      throw new TypeError(`import: an expunging was refused (${code})`);
    this.refused = code;
  }
  /** Removes every word an act wrote, and keeps that they were removed. */
  words(home: string, act: string): void {
    this.rows(WORDS, { home, act });
    if (this.refused !== null) return;
    runIn(
      this.tx,
      sql`INSERT OR REPLACE INTO ${GONE_WORDS} (home, act, by_actor, at, ground) VALUES (${home}, ${act}, ${this.by}, ${this.at}, ${this.ground})`,
    );
  }
  /** What a row says of the removing, where the row itself stays. */
  mark(): string {
    return written({ by_actor: this.by, at: this.at, ground: this.ground });
  }
  /** Keeps, for the package that keeps the holds, that something went while one stood or could not be asked. */
  underHold(imported: string, number: number | null): void {
    if (this.#hold.stands === false) return;
    const hold = this.#hold.stands === null ? "unknown" : "in_place";
    runIn(
      this.tx,
      sql`INSERT INTO ${UNDER_HOLD} (position, imported, number, ground, by_actor, at, hold) VALUES (${nextPosition(this.state, this.tx, "under_hold")}, ${imported}, ${number}, ${this.ground}, ${this.by}, ${this.at}, ${hold})`,
    );
  }
}

// ---- what is named ----

/** Something held at the place named, with how it is removed. */
type Found = {
  readonly imported: Imported;
  readonly edition: Edition | null;
  /** The flag it is of, by which alone its removing is seen. */
  readonly flag?: string;
  /** The applied statement it is of, whose removing is said there alone. */
  readonly applied?: Row;
  readonly remove: (clearing: Clearing) => void;
};

// canon:yw3b6b — A hidden project answers as an id that names nothing
function foundAt(
  state: ImportState,
  ctx: CallContext,
  at: { readonly imported: string; readonly edition: number | null },
  what: C.ExpungedPlace,
  isCiting: boolean,
): Judged<Found, C.EditionRefused | C.NothingThere> {
  const held = importAsked(state, at.imported);
  if (!held.ok) return held;
  const imported = held.value;
  if (what.at === "docket_entry" || what.at === "publisher_says") {
    const remove = at.edition !== null ? null : besideEditions(state, imported, what);
    return remove === null ? refuse("nothing_there") : accept({ imported, edition: null, remove });
  }
  if (at.edition === null) return refuse("nothing_there");
  const asked = editionAsked(state, { imported: at.imported, edition: at.edition });
  if (!asked.ok) return asked;
  const edition = asked.value;
  const found = (remove: Found["remove"], more: Partial<Found> = {}): Judged<Found, never> =>
    accept({ imported, edition, remove, ...more });
  switch (what.at) {
    case "edition":
      return found((clearing) => removeEdition(clearing, edition));
    case "acceptance": {
      const acts = actsOf(state, edition.id, what.acceptance);
      return acts.length === 0
        ? refuse("nothing_there")
        : found((clearing) => {
            for (const act of acts) clearing.words(edition.id, act);
          });
    }
    case "flag": {
      const row = flagRow(state, what.flag);
      const isSeen = row !== null && row.edition === edition.id && (isCiting || row.by_actor === ctx.caller);
      return isSeen && hasWords(state, edition.id, what.flag)
        ? found((clearing) => clearing.words(edition.id, what.flag), { flag: what.flag })
        : refuse("nothing_there");
    }
    case "applied": {
      const { application } = what;
      const row = applicationSeen(state, ctx, application);
      if (row === null || row.edition !== edition.id || row.gone !== null) return refuse("nothing_there");
      return found(
        (clearing) => {
          clearing.rows(APPLIED_WORDS, { application, edition: edition.id });
          runIn(clearing.tx, sql`UPDATE ${APPLIED} SET gone = ${clearing.mark()} WHERE application = ${application}`);
        },
        { applied: row },
      );
    }
  }
}
const hasWords = (state: ImportState, home: string, act: string): boolean =>
  state.has(sql`SELECT 1 AS held FROM ${WORDS} WHERE home = ${home} AND act = ${act} LIMIT 1`);
/** The acts whose words an acceptance has: the one that gave it, those that kept it, and the one that ended it. */
function actsOf(state: ImportState, edition: string, acceptance: string): readonly string[] {
  const rows = state.rows(sql`SELECT * FROM ${ACCEPTED} WHERE edition = ${edition} AND act = ${acceptance}`);
  const acts = rows.flatMap(({ act, kept, withdrawn }) => [
    String(act),
    ...json<readonly string[]>(kept),
    ...(withdrawn === null ? [] : [String(withdrawn)]),
  ]);
  return [...new Set(acts)].filter((act) => hasWords(state, edition, act));
}

/** What removes something a publisher said beside its editions, `null` where nothing of it is held. */
function besideEditions(
  state: ImportState,
  { id }: Imported,
  what: Extract<C.ExpungedPlace, { readonly at: "docket_entry" | "publisher_says" }>,
): Found["remove"] | null {
  if (what.at === "publisher_says") {
    const row = state.row(sql`SELECT * FROM ${SAYS} WHERE imported = ${id}`);
    if (row === null) return null;
    return (clearing) => {
      clearing.rows(SAYS, { imported: id });
      const words = saidKey(String(row.identity), String(row.stake));
      runIn(
        clearing.tx,
        sql`INSERT OR IGNORE INTO ${UNSAID} (imported, words, at) VALUES (${id}, ${words}, ${clearing.at})`,
      );
    };
  }
  const { entry } = what;
  if (!state.has(sql`SELECT 1 AS held FROM ${ENTRY_SAYS} WHERE imported = ${id} AND entry = ${entry} LIMIT 1`))
    return null;
  return (clearing) => {
    clearing.rows(ENTRY_SAYS, { imported: id, entry });
    runIn(
      clearing.tx,
      sql`UPDATE ${ENTRY} SET gone = ${clearing.mark()} WHERE imported = ${id} AND entry = ${entry} AND state = 'verified'`,
    );
    for (const act of movesOfEntry(state, id, entry)) clearing.words(id, act);
  };
}

/** Removes an edition whole: its text, its files, its check and every word written on it. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:tnxf4b — The removal of cited material is never silent
function removeEdition(clearing: Clearing, edition: Edition): void {
  const { state, tx, by, at, ground } = clearing;
  const { id, imported, number, manifest } = edition;
  const digests = state.rows(sql`SELECT sha FROM ${HELD} WHERE edition = ${id}`).map((row) => String(row.sha));
  const acts = state.rows(sql`SELECT DISTINCT act FROM ${WORDS} WHERE home = ${id}`).map((row) => String(row.act));
  for (const act of acts) clearing.words(id, act);
  for (const act of movesOfText(state, imported, number)) clearing.words(imported, act);
  for (const table of OF_ONE) clearing.rows(table, { edition: id });
  if (clearing.refused !== null) return;
  for (const table of [CHECKING, PROGRESS, FILING]) clearOf(tx, table, id);
  mayDrop(state, tx, [...digests, manifest]);
  runIn(
    tx,
    sql`INSERT INTO ${GONE_EDITION} (edition, imported, number, by_actor, at, ground) VALUES (${id}, ${imported}, ${number}, ${by}, ${at}, ${ground})`,
  );
  tell(state, tx, tellingOf(edition), "expunged", null);
}
/** The documents filed from an edition that the team holds still. */
function filedFrom(state: ImportState, edition: Edition): readonly InformationId[] {
  const documents = state
    .rows(sql`SELECT DISTINCT document FROM ${MATERIAL} WHERE edition = ${edition.id} AND document IS NOT NULL`)
    .map((row) => String(row.document) as Id<string>);
  const still: InformationId[] = [];
  for (let at = 0; at < documents.length; at += 200)
    for (const facts of documentFacts(state.given.capturing, documents.slice(at, at + 200)))
      if (facts !== null && facts.limitedTo === null) still.push(facts.document);
  return still;
}

// ---- the act ----

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export async function expungeRun(
  state: ImportState,
  ctx: CallContext,
  args: {
    readonly at: { readonly imported: string; readonly edition: number | null };
    readonly what: C.ExpungedPlace;
    readonly ground: ExpungeGround;
    readonly reason: string;
  },
): Answer<
  { readonly expunged: C.ExpungedPlace["at"]; readonly stillFiled: readonly InformationId[] },
  | "not_a_session"
  | "capability_missing"
  | C.EditionRefused
  | C.NothingThere
  | DemandKindUnlisted
  | Held
  | C.TextMalformed
> {
  type Done = Awaited<ReturnType<typeof expungeRun>>;
  const { at, what } = args;
  const flagged = what.at === "flag" && isSession(ctx) ? flagRow(state, what.flag) : null;
  const isCiting = flagged !== null && (await new Eyes(state, ctx).citing(String(flagged.edition)));
  const judge = () => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const found = foundAt(state, ctx, at, what, isCiting);
    if (!found.ok) return found;
    const ground = groundRefused(state, args.ground);
    if (ground !== null) return refuse(ground);
    const reason = wordsOf(args.reason);
    return reason === null ? refuse("text_malformed") : accept({ ...found.value, reason });
  };
  const first = judge();
  if (!first.ok) return first;
  const done = await askHold(state.given.store, { form: "whole" }, (hold) =>
    state.transact(ctx, (tx): Done => {
      const again = judge();
      if (!again.ok) return again;
      const { imported, edition, flag = null, applied = null, remove, reason } = again.value;
      const stillFiled = what.at === "edition" && edition !== null ? filedFrom(state, edition) : [];
      const clearing = new Clearing(state, tx, ctx.caller, args.ground, hold);
      remove(clearing);
      if (clearing.refused !== null) return refuse(clearing.refused);
      const of = edition === null ? { imported: imported.id, edition: null, number: null } : doneOn(edition);
      if (applied !== null)
        runIn(
          tx,
          sql`INSERT INTO ${APPLIED_WORDS} (application, kind, edition, project, words) VALUES (${applied.application ?? null}, 'expunged', ${applied.edition ?? null}, ${applied.project ?? null}, ${reason})`,
        );
      else {
        const act = drawn(state.given.randomness);
        keepWords(tx, edition?.id ?? imported.id, act, "reason", reason);
        const said = { what: what.at, ground: args.ground.ground };
        keepDone(tx, of, { did: "expunged", by: ctx.caller, at: clearing.at, said, act, flag });
      }
      if (what.at === "acceptance" && edition !== null) moved(tx, edition.id);
      clearing.underHold(imported.id, of.number);
      return accept({ expunged: what.at, stillFiled });
    }),
  );
  if (done.ok) await arm(state.given.scheduler);
  return done;
}
