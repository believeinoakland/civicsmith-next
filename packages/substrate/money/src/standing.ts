// How settled a fact's source says that its figure is: read from outside, held beside the fact or with what a member said
// of it since, and answered to a call by the one function here, which every read, label and search asks.
import { type FigureStanding, figureStandings } from "@civicsmith/found-calc";
import { contactFinder } from "@civicsmith/found-jurisdictions";
import type { Id, Instant, Outcome, Refused } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import { bundlesGaveWay } from "@civicsmith/kernel-record";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { HeldPassage } from "@civicsmith/substrate-contracts";
import type * as C from "../contract.ts";
import type { CitationRefused, ContactInText, FactStanding, MoneyFactId, StandingSaid } from "../contract.ts";
import { inTransaction, isMember } from "./acts.ts";
import { citePassage, documentsInUse, type OfNow } from "./citations.ts";
import { oneOf, parseStateStanding } from "./declare.ts";
import { actsTold, boundOf, isUnquoted, seenRow, withdrawnOf } from "./facts.ts";
import { hypothesisFence, type Judging, refused } from "./judge.ts";
import { standingTold } from "./kept.ts";
import { accept, refuse } from "./outcome.ts";
import { type Read, saidRemoved } from "./removed.ts";
import { isObject, json, keysAre, memberText, passage as passageOf, text, textOrNull } from "./shapes.ts";
import { MoneyState, runIn, type Standing } from "./state.ts";
import { STANDING_SAID } from "./tables.ts";
import { type Field, field, tells, textTold } from "./told.ts";

/** The standings a source states: every one but `undetermined`, which is said where it states none. */
type Stated = Exclude<FigureStanding, "undetermined">;
const STATED: readonly Stated[] = figureStandings.filter((one): one is Stated => one !== "undetermined");

/** Why a standing is refused. */
export type StandingCode =
  "arguments_malformed" | "vocabulary_unknown" | "text_malformed" | ContactInText | CitationRefused;

/** A refusal of the passage a standing's words stand in, told apart from one of the fact's own source. */
const ofPassage = <C extends string>(refusal: Refused<C, OffendingItems>): Refused<C, OffendingItems> => ({
  ...refusal,
  facts: [field("standing_passage"), ...(refusal.facts ?? [])],
});

/** A standing judged, as it is held. */
export type StandingJudged = OfNow & { readonly standing: FactStanding };

/** A standing from outside, judged: one of the four with the source's words and the passage they stand in, judged as a
 *  fact's source is; or `undetermined` alone, which says that the source was looked at and says nothing. Words that
 *  stand in the fact's own row of a table (`inRow`) need no passage; and of a machine's none may be given (`mayBeSilent`). */
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export async function readStanding(
  state: MoneyState,
  ctx: CallContext,
  value: unknown,
  inRow: boolean,
  mayBeSilent = false,
): Promise<Judging<StandingJudged, StandingCode>> {
  const malformed = (code: Field) => refuse("arguments_malformed", tells(field(code)));
  if (!isObject(value) || typeof value.standing !== "string") return malformed("standing");
  if (value.standing === "undetermined")
    return keysAre(value, ["standing"])
      ? { standing: { standing: "undetermined", why: "not_stated" }, isOfNow: () => true }
      : malformed("standing");
  if (!oneOf(STATED, value.standing)) return refuse("vocabulary_unknown", tells(field("standing")));
  if (!keysAre(value, ["standing"], ["words", "passage"])) return malformed("standing");
  const words = mayBeSilent && value.words === "" ? "" : memberText(value.words);
  if (words === null) return refuse("text_malformed", textTold("standing_words", value.words));
  const [contact] = contactFinder(state.jurisdiction().view).in(words);
  if (contact !== undefined) return refuse(`${contact.is}_in_text` as const, tells(field("standing_words")));
  const given = value.passage ?? null;
  if (given === null)
    return inRow
      ? { standing: { standing: value.standing, words, passage: null }, isOfNow: () => true }
      : malformed("standing_passage");
  const asked = passageOf(given);
  if (asked === null) return malformed("standing_passage");
  const cited = await citePassage(state, ctx, asked);
  if (!cited.ok) return ofPassage(cited);
  const { passage, isOfNow } = cited.value;
  return { standing: { standing: value.standing, words, passage }, isOfNow };
}

/** What the cell of a table's row says of its figure's standing: a standing's name, but for case and spacing, in the
 *  cell's own words; nothing, where it is empty; or something else. `null` where the row gives no such cell. */
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
export function standingInRow(cell: string | undefined): FactStanding | null {
  if (cell === undefined) return null;
  const said = cell.replace(/\s+/g, "").toLowerCase();
  if (said === "") return { standing: "undetermined", why: "not_stated" };
  return oneOf(STATED, said)
    ? { standing: said, words: cell.trim(), passage: null }
    : { standing: "undetermined", why: "row_says_other" };
}

/** Whether the document a standing's passage lies in, if it has one, may still be cited as the act writes. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export function standingInUse(
  state: MoneyState,
  ctx: CallContext,
  standing: FactStanding | null,
): ReturnType<typeof documentsInUse> {
  const document = standingDocument(standing);
  const used = documentsInUse(state.record, ctx, document === null ? [] : [document]);
  return used.ok ? used : ofPassage(used);
}

const passageIn = (standing: FactStanding | null): HeldPassage | null =>
  standing === null || standing.standing === "undetermined" ? null : standing.passage;

/** The document a standing's words stand in, `null` where they name none. */
export const standingDocument = (standing: FactStanding | null): string | null => passageIn(standing)?.document ?? null;

/** A standing as the columns that hold it: `standing`, `standing_why`, `standing_words` and `standing_passage`. */
export const standingColumns = (
  standing: FactStanding | null,
): readonly [string | null, string | null, string | null, string | null] => {
  if (standing === null) return [null, null, null, null];
  if (standing.standing === "undetermined") return [standing.standing, standing.why, null, null];
  const { words, passage } = standing;
  return [standing.standing, null, words, passage === null ? null : JSON.stringify(passage)];
};

/** The standing a row's columns hold, or `null` where they hold none. */
function standingHeld(row: Row): FactStanding | null {
  const standing = textOrNull(row.standing);
  if (standing === null) return null;
  if (standing === "undetermined")
    return { standing, why: text(row.standing_why) as "not_stated" | "not_read" | "row_says_other" };
  return {
    standing: standing as Stated,
    words: text(row.standing_words),
    passage: row.standing_passage === null ? null : json<HeldPassage>(row.standing_passage),
  };
}

/** Everything members said of a fact's standing that the call is told of, by when it was said (`actsTold`), oldest first. */
function saidRows(state: MoneyState, ctx: CallContext, row: Row): readonly Row[] {
  const said = state.rows(sql`SELECT * FROM ${STANDING_SAID} WHERE fact = ${text(row.id)} ORDER BY seq`);
  return actsTold(state, ctx, row, said);
}

/** Whether a fact's own source is a row of a table, so that its standing may stand in that row. */
const isRow = (row: Row): boolean => row.source_fact === null && row.sight_table !== null;

/** The standing that a table's binding gives a fact whose own source is a row of it, or `null`. */
const ofTable = (state: MoneyState, ctx: CallContext, row: Row): FactStanding | null =>
  isRow(row) ? (boundOf(state, ctx, row)?.standing ?? null) : null;

/** A standing as said of a fact, by its place, the higher holding before the lower, and when it was read; `null` for a
 *  table's, which `substrate/datasets` answers as it stands. */
type Said = { readonly place: number; readonly standing: FactStanding; readonly at: Instant | null };

/** What the rows given say of a standing, each as old as its row. */
const saidIn = (rows: readonly Row[]): readonly Said[] =>
  rows.flatMap((row) => {
    const standing = standingHeld(row);
    return standing === null ? [] : [{ place: Number(row.seq ?? 0), standing, at: text(row.made_at) as Instant }];
  });

/** What is said of a fact's standing, in the order in which each holds before the next: what members said, the latest
 *  first; what it was recorded with; and what its table says of its data as a whole. */
function* standings(state: MoneyState, ctx: CallContext, row: Row): Iterable<Said> {
  yield* saidIn([...[...saidRows(state, ctx, row)].reverse(), row]);
  const standing = ofTable(state, ctx, row);
  if (standing !== null) yield { place: -1, standing, at: null };
}

/** Whether the words of a standing are still where they were read. */
const isStanding = (stands: Standing, { standing, at }: Said): boolean => {
  const document = standingDocument(standing);
  return document === null || at === null || stands(document, at);
};

/** Whether the call may see the document of a standing's passage, and it still says so. */
const isSeen = (state: MoneyState, ctx: CallContext, stands: Standing, said: Said): boolean => {
  const document = standingDocument(said.standing);
  return isStanding(stands, said) && (document === null || state.sees(ctx, document));
};

/** A fact's standing for a call: the first of what is said of it whose passage the call may see, else that nobody has
 *  said. With `all`, its words are given though they are kept from the call. */
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function standingOf(state: MoneyState, ctx: CallContext, row: Row, words?: "all"): FactStanding {
  const stands = state.standing();
  for (const one of standings(state, ctx, row))
    if (isSeen(state, ctx, stands, one))
      return words === "all" ? one.standing : standingTold(state, ctx, one.standing, () => isUnquoted(state, ctx, row));
  return { standing: "undetermined", why: "not_read" };
}

/** What the call is told went from a fact's standing: what was said of it later than what governs now for the call, till
 *  somebody says something later; and, where its table's own standing would govern, what went from that. */
// canon:tnxf4b — The removal of cited material is never silent
export function standingRemoved(state: MoneyState, ctx: CallContext, row: Row): readonly RemovedNote[] {
  if (bundlesGaveWay(state.record, ctx).size === 0) return [];
  const stands = state.standing();
  const gone: Read[] = [];
  for (const one of saidIn([...[...saidRows(state, ctx, row)].reverse(), row])) {
    const document = standingDocument(one.standing);
    if (isSeen(state, ctx, stands, one)) return saidRemoved(state, ctx, row, gone);
    if (document !== null && one.at !== null && !isStanding(stands, one)) gone.push({ document, at: one.at });
  }
  const own = saidRemoved(state, ctx, row, gone);
  const ofIts = isRow(row) ? (boundOf(state, ctx, row)?.standingRemoved ?? []) : [];
  const told = new Set(own.map((one) => one.document));
  return ofIts.length === 0 ? own : [...own, ...ofIts.filter((one) => !told.has(one.document))];
}

// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
export const standingsPlaced: typeof C.standingsPlaced = (money, ctx, fact) => {
  const state = MoneyState.of(money).serve();
  const row = seenRow(state, ctx, fact);
  if (row === null) return [];
  const stands = state.standing();
  return [...standings(state, ctx, row)]
    .filter((said) => isSeen(state, ctx, stands, said))
    .map(({ place, standing }) => ({
      ...{ place, standing: standing.standing, why: "why" in standing ? standing.why : null },
      document: standingDocument(standing) as Id<string> | null,
    }));
};

/** What members said of a fact's standing since it was recorded, oldest first, as far as the call may see it. */
export function standingsSaid(state: MoneyState, ctx: CallContext, fact: Row): readonly StandingSaid[] {
  const stands = state.standing();
  return saidRows(state, ctx, fact)
    .map((row) => ({
      place: Number(row.seq),
      standing: standingHeld(row) as FactStanding,
      by: text(row.author) as StandingSaid["by"],
      at: text(row.made_at) as Instant,
    }))
    .filter((one) => isSeen(state, ctx, stands, one))
    .map((one) => ({
      ...{ by: one.by, at: one.at },
      standing: standingTold(state, ctx, one.standing, () => isUnquoted(state, ctx, fact)),
    }));
}

/** The documents by whose passages a fact's standing is said to one reader or another: each that is named by what members
 *  said or by what the fact was recorded with; and its table's, where some reader of the fact may not see any of those,
 *  as `unseen` tells of each, and so is answered by the table. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function standingDocuments(
  state: MoneyState,
  whole: CallContext,
  row: Row,
  unseen: (document: string) => boolean,
): readonly string[] {
  const stands = state.standing();
  const own = saidIn([...saidRows(state, whole, row), row])
    .filter((one) => isStanding(stands, one))
    .map(({ standing }) => standingDocument(standing));
  const table = own.every((document) => document !== null && unseen(document)) ? ofTable(state, whole, row) : null;
  return [...own, standingDocument(table)].filter((document) => document !== null);
}

/** Records what a member found that a fact's source says of its standing; the latest governs, and every one is kept. */
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
export async function stateStandingRun(
  state: MoneyState,
  ctx: CallContext,
  given: unknown,
): Promise<
  Outcome<
    { readonly fact: MoneyFactId; readonly standing: FactStanding },
    StandingCode | "not_a_member" | "fact_unknown" | "fact_withdrawn" | "hypothesis_cited" | "hypotheses_unreadable",
    OffendingItems
  >
> {
  const args = parseStateStanding(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const fence = hypothesisFence(state, Object.values(args.value));
  if (fence !== null) return fence;
  const row = seenRow(state, ctx, args.value.fact);
  if (row === null) return refuse("fact_unknown");
  const fact = text(row.id) as MoneyFactId;
  if (withdrawnOf(state, fact) !== null) return refuse("fact_withdrawn");
  const judged = await readStanding(state, ctx, args.value.standing, isRow(row));
  if (refused(judged)) return judged;
  if (!judged.isOfNow()) return stateStandingRun(state, ctx, given);
  const { standing } = judged;
  type Written = { readonly fact: MoneyFactId; readonly standing: FactStanding };
  return inTransaction<Written, StandingCode | "fact_unknown" | "fact_withdrawn">(state, ctx, (tx) => {
    const used = standingInUse(state, ctx, standing);
    if (!used.ok) return used;
    // The fact may have gone, or been withdrawn, while the passage was judged.
    if (seenRow(state, ctx, fact) === null) return refuse("fact_unknown");
    if (withdrawnOf(state, fact) !== null) return refuse("fact_withdrawn");
    const [name, why, words, passage] = standingColumns(standing);
    runIn(
      tx,
      sql`INSERT INTO ${STANDING_SAID} (fact, standing, standing_why, standing_words, standing_passage, author, made_at) VALUES (${fact}, ${name}, ${why}, ${words}, ${passage}, ${ctx.caller}, ${state.readAt(standingDocument(standing))})`,
    );
    return accept({ fact, standing });
  });
}
