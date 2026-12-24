// Every text members wrote in a project, with the act to name to have it removed; and removing words for good. Each text
// is a row of its own, so its removal leaves a tombstone and no earlier version of anything holds it still.
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Writer } from "@civicsmith/kernel-record";
import {
  type Actor,
  askHold,
  type ExpungeGround,
  expunge,
  type HoldAnswer,
  type Row,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import type { DraftMark } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { foldAccount } from "./account.ts";
import { closedAccounts } from "./account-words.ts";
import { type Book, noteForgotten, readBook } from "./books.ts";
import type { BookKind } from "./ids.ts";
import { TEXT_MAX } from "./limits.ts";
import { accept, type Judged, refuse } from "./outcome.ts";
import { asItems, pageOf } from "./positions.ts";
import type { RunOf } from "./runs.ts";
import { actsAs, type Reading, readAs } from "./sight.ts";
import { foldStance } from "./stance.ts";
import { type ProjectsState, runIn, type Shelf } from "./state.ts";
import { HELD, OWN, OWN_WORDS, UNDER_HOLD, WORDS } from "./tables.ts";
import { idOf } from "./values.ts";
import { rowText } from "./words.ts";
import { abandoningHeld, closingHeld, foldWork } from "./work.ts";
import { reasonOf, stirred } from "./write.ts";

export type Gone = { readonly ground: ExpungeGround; readonly by: Actor };

const wordRowsOf = (shelf: Shelf): readonly Row[] =>
  shelf.rows(
    sql`SELECT w.*, h.kind, h.question, h.is_a FROM ${WORDS} AS w JOIN ${HELD} AS h ON h.project = w.project AND h.bundle = w.bundle WHERE w.project = ${shelf.project} ORDER BY w.n DESC`,
  );

/** Whether a call may see what a text is on: one on a question, or an account of one, only where it sees that. */
const seesRow = ({ eyes }: Reading, row: Row): boolean =>
  row.question === null || eyes.question(String(row.question)) !== null;

// ---- every text kept ----

// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export const wordsRun: RunOf<typeof C.projectWordsKept> = async (state, ctx, args) => {
  const read = readAs(state, ctx, args.project);
  if (!read.ok) return read;
  const reading = read.value;
  const { shelf } = reading;
  const all = wordRowsOf(shelf);
  const seen = all.filter((row) => seesRow(reading, row));
  const open = seen.filter((row) => !reading.tellsOfSource(String(row.act)));
  const page = pageOf(["words", args.project], open, ({ act, part }) => [act, part], args.after, args.limit);
  if (!page.ok) return page;
  const standing = new Standing(shelf);
  const isWithdrawn = closedAccounts(shelf);
  const items = page.value.items.map((row): C.WordsKept => {
    const { by, at, drafted } = rowText(row);
    const act = String(row.act) as C.ActId;
    const gone = isWithdrawn.gone(String(row.bundle));
    const written: C.Written =
      gone === null
        ? { act, drafted: drafted as DraftMark | null, words: String(row.words), gone: null }
        : { act, drafted: drafted as DraftMark | null, words: null, gone };
    return {
      on: String(row.topic) as C.WordsKept["on"],
      written,
      by,
      at,
      stands: gone === null && standing.has(row),
    };
  });
  return accept({
    items,
    next: page.value.next,
    withheld: seen.length < all.length,
    sourceWithheld: open.length < seen.length,
  });
};

/** Which acts' texts still say how something stands now, a bundle's read once. */
class Standing {
  readonly #shelf: Shelf;
  readonly #acts = new Map<string, ReadonlySet<string>>();

  constructor(shelf: Shelf) {
    this.#shelf = shelf;
  }
  has(row: Row): boolean {
    const id = String(row.bundle);
    const known = this.#acts.get(id) ?? standingActs(readBook(this.#shelf, String(row.kind) as BookKind, idOf(id)));
    this.#acts.set(id, known);
    return known.has(String(row.act));
  }
}
function standingActs({ kind, id, acts }: Book): ReadonlySet<string> {
  const named = (list: readonly ({ readonly act: string } | null | undefined)[]): ReadonlySet<string> =>
    new Set(list.flatMap((one) => (one == null ? [] : [one.act])));
  switch (kind) {
    case "stance": {
      const { conclusion, aside, stands } = foldStance(acts);
      const looked = conclusion === null ? [] : acts.filter(({ did }) => did === "looked_again");
      return named([conclusion, aside, stands?.by, ...looked]);
    }
    case "account":
      return foldAccount({ id, acts }).withdrawn === null ? named(acts) : new Set();
    case "selection":
      return named(acts);
    case "work": {
      const { objective, condition, bar, milestones, watched } = foldWork(acts);
      const dated = [...milestones.values()].flatMap(({ set, off, took }) =>
        off === null ? [set, ...took.map(({ by }) => by)] : [],
      );
      return named([objective, condition, bar, watched?.act, closingHeld(acts), abandoningHeld(acts), ...dated]);
    }
  }
}

// ---- removing words ----

type Refused = "ground_incomplete" | C.DemandKindUnlisted;
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
function groundRefused({ given }: ProjectsState, ground: ExpungeGround): Refused | null {
  if (ground.ground === "court_order" && ground.order.trim() === "") return "ground_incomplete";
  if (ground.ground !== "lawful_demand") return null;
  if (ground.demand.trim() === "" || ground.demandKind.trim() === "") return "ground_incomplete";
  return given.demandKinds().includes(ground.demandKind) ? null : "demand_kind_unlisted";
}

/** Removes the texts of the acts, or of the one bundle, named, and says on each bundle that held one that they are gone.
 *  A claim quoted from an account goes with it. A refusal of the store's is thrown, since each was judged before. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export function removeWords(
  shelf: Shelf,
  tx: Transaction,
  ctx: CallContext,
  what: { readonly bundle: string } | { readonly acts: readonly string[] },
  { ground, by }: Gone,
  hold: HoldAnswer,
  writer: Writer = { writer: "authored" },
): void {
  const { project, state } = shelf;
  const rows = wordRowsOf(shelf);
  const going = new Set(
    rows.filter((row) => ("bundle" in what ? row.bundle === what.bundle : what.acts.includes(String(row.act)))),
  );
  const accounts = new Set([...going].flatMap(({ kind, bundle }) => (kind === "account" ? [String(bundle)] : [])));
  for (const row of rows) {
    if (row.is_a !== "claim" || accounts.has(String(row.bundle))) continue;
    const { kept } = foldAccount(readBook(shelf, "account", idOf(row.bundle)));
    if (kept.from !== null && accounts.has(kept.from)) going.add(row);
  }
  const touched = new Map<string, BookKind>();
  for (const { act = null, part = null, bundle, kind } of going) {
    const gone = expunge(tx, WORDS, { project, act, part }, ground, by, hold);
    if (!gone.ok) throw new TypeError(`projects: an expunging was refused (${gone.code})`);
    touched.set(String(bundle), String(kind) as BookKind);
  }
  for (const [bundle, kind] of touched) noteForgotten(shelf, tx, ctx, readBook(shelf, kind, idOf(bundle)), writer);
  noteHold(shelf, tx, { ground, by }, hold);
  shelf.tell(tx, by, state.instant(), "expunged");
}

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function noteHold({ project, state }: Shelf, tx: Transaction, { ground, by }: Gone, hold: HoldAnswer): void {
  if (hold.stands === false) return;
  const [last] = runIn(tx, sql`SELECT max(position) AS n FROM ${UNDER_HOLD} WHERE project = ${project}`);
  const position = Math.max(Number(last?.n ?? 0) + 1, state.now());
  runIn(
    tx,
    sql`INSERT INTO ${UNDER_HOLD} (project, position, ground, by_actor, at, hold) VALUES (${project}, ${position}, ${ground.ground}, ${by}, ${state.instant()}, ${hold.stands === null ? "unknown" : "in_place"})`,
  );
}

/** Which of the acts named wrote words here that the caller may have removed: the project's, of what they may see, and
 *  their own that were checked. */
function goingOf(
  reading: Reading,
  acts: readonly string[],
): Judged<{ readonly shared: readonly string[]; readonly own: readonly string[] }, C.NothingThere> {
  const { shelf, ctx } = reading;
  const seen = new Set(
    wordRowsOf(shelf)
      .filter((row) => seesRow(reading, row))
      .map(({ act }) => String(act)),
  );
  const own = new Set(
    shelf
      .rows(
        sql`SELECT DISTINCT o.act FROM ${OWN} AS o JOIN ${OWN_WORDS} AS w ON w.project = o.project AND w.act = o.act WHERE o.project = ${shelf.project} AND o.member = ${ctx.caller}`,
      )
      .map(({ act }) => String(act)),
  );
  const absent = acts.filter((act) => !seen.has(act) && !own.has(act));
  if (acts.length === 0 || absent.length > 0) return refuse("nothing_there", { items: asItems(absent) });
  return accept({ shared: acts.filter((act) => seen.has(act)), own: acts.filter((act) => own.has(act)) });
}

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
export const expungeRun: RunOf<typeof C.expungeFromProject> = async (state, ctx, args) => {
  const first = actsAs(state, ctx, args.project);
  if (!first.ok) return first;
  const { shelf } = first.value;
  const found = goingOf(first.value, args.acts);
  if (!found.ok) return found;
  const ground = args.ground as ExpungeGround;
  const wrong = groundRefused(state, ground);
  if (wrong !== null) return refuse(wrong);
  if (reasonOf(args.reason, TEXT_MAX.reason) === null) return refuse("text_malformed");
  type Done = Judged<
    true,
    "hold_in_place" | "hold_unknown" | "nothing_there" | C.NotForYou | "not_a_session" | "capability_missing"
  >;
  const done = await askHold(shelf.store, { form: "bundle", bundle: shelf.project }, (hold): Done => {
    if (ground.ground === "confidential" && hold.stands !== false)
      return refuse(hold.stands === null ? "hold_unknown" : "hold_in_place");
    const now = actsAs(state, ctx, args.project);
    if (!now.ok) return now;
    const going = goingOf(now.value, args.acts);
    if (!going.ok) return going;
    const { shared, own } = going.value;
    return shelf.transact(ctx.caller, (tx) => {
      const gone: Gone = { ground, by: ctx.caller };
      for (const act of own) {
        const removed = expunge(tx, OWN_WORDS, { project: shelf.project, act }, ground, ctx.caller, hold);
        if (!removed.ok) throw new TypeError(`projects: an expunging was refused (${removed.code})`);
      }
      if (shared.length > 0) removeWords(shelf, tx, ctx, { acts: shared }, gone, hold);
      // That a member had words of their own removed is told in no feed but the one of what a hold covered.
      else noteHold(shelf, tx, gone, hold);
      return accept(true);
    }) as Done;
  });
  if (!done.ok) return done;
  return accept(await stirred(first.value, { expunged: true }));
};
