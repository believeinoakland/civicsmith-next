// How settled a fact's source says that its figure is: read from outside, held beside the fact or with what a member said
// of it since, and answered to a call by the one function here, which every read, label and search asks.
import { type FigureStanding, figureStandings } from "@civicsmith/found-calc";
import { contactFinder } from "@civicsmith/found-jurisdictions";
import type { Instant, Outcome, Refused } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { HeldPassage } from "@civicsmith/substrate-contracts";
import type * as C from "../contract.ts";
import type { CitationRefused, ContactInText, FactStanding, MoneyFactId, StandingSaid } from "../contract.ts";
import { inTransaction, isMember } from "./acts.ts";
import { citePassage, documentsInUse } from "./citations.ts";
import { oneOf, parseStateStanding } from "./declare.ts";
import { boundOf, factRow, isUnquoted, seenRow, withdrawnOf } from "./facts.ts";
import { hypothesisFence, type Judging, refused } from "./judge.ts";
import { standingTold } from "./kept.ts";
import { accept, refuse } from "./outcome.ts";
import { isObject, json, keysAre, memberText, passage as passageOf, text, textOrNull } from "./shapes.ts";
import { MoneyState, runIn } from "./state.ts";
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

/** A standing from outside, judged: one of the four with the source's words and the passage they stand in, judged as a
 *  fact's source is; or `undetermined` alone, which says that the source was looked at and says nothing. Words that
 *  stand in the fact's own row of a table (`inRow`) need no passage. */
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export async function readStanding(
  state: MoneyState,
  ctx: CallContext,
  value: unknown,
  inRow: boolean,
): Promise<Judging<FactStanding, StandingCode>> {
  const malformed = (code: Field) => refuse("arguments_malformed", tells(field(code)));
  if (!isObject(value) || typeof value.standing !== "string") return malformed("standing");
  if (value.standing === "undetermined")
    return keysAre(value, ["standing"]) ? { standing: "undetermined", why: "not_stated" } : malformed("standing");
  if (!oneOf(STATED, value.standing)) return refuse("vocabulary_unknown", tells(field("standing")));
  if (!keysAre(value, ["standing"], ["words", "passage"])) return malformed("standing");
  const words = memberText(value.words);
  if (words === null) return refuse("text_malformed", textTold("standing_words", value.words));
  const [contact] = contactFinder(state.jurisdiction().view).in(words);
  if (contact !== undefined) return refuse(`${contact.is}_in_text` as const, tells(field("standing_words")));
  const given = value.passage ?? null;
  if (given === null) return inRow ? { standing: value.standing, words, passage: null } : malformed("standing_passage");
  const asked = passageOf(given);
  if (asked === null) return malformed("standing_passage");
  const cited = await citePassage(state.record, ctx, asked);
  return cited.ok ? { standing: value.standing, words, passage: cited.value } : ofPassage(cited);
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
  const document = passageIn(standing)?.document;
  const used = documentsInUse(state.record, ctx, document === undefined ? [] : [document]);
  return used.ok ? used : ofPassage(used);
}

const passageIn = (standing: FactStanding | null): HeldPassage | null =>
  standing === null || standing.standing === "undetermined" ? null : standing.passage;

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

/** Everything members said of a fact's standing, oldest first. */
const saidRows = (state: MoneyState, fact: string): readonly Row[] =>
  state.rows(sql`SELECT * FROM ${STANDING_SAID} WHERE fact = ${fact} ORDER BY seq`);

/** Whether a fact's own source is a row of a table, so that its standing may stand in that row. */
const isRow = (row: Row): boolean => row.source_fact === null && row.sight_table !== null;

/** The standing that a table's binding gives a fact whose own source is a row of it, or `null`. */
const ofTable = (state: MoneyState, ctx: CallContext, row: Row): FactStanding | null =>
  isRow(row) ? (boundOf(state, ctx, row)?.standing ?? null) : null;

type Placed = { readonly place: number; readonly said: FactStanding };
/** What is said of a fact's standing, in the order in which each holds before the next, by its place: what members said,
 *  the latest first; what it was recorded with; and what its table says of its data as a whole. */
function* standings(state: MoneyState, ctx: CallContext, row: Row): Iterable<Placed> {
  for (const said of [...saidRows(state, text(row.id))].reverse())
    yield { place: Number(said.seq), said: standingHeld(said) as FactStanding };
  const [recorded, table] = [standingHeld(row), ofTable(state, ctx, row)];
  if (recorded !== null) yield { place: 0, said: recorded };
  if (table !== null) yield { place: -1, said: table };
}

/** Whether the call may see the document of a standing's passage. */
const isSeen = (state: MoneyState, ctx: CallContext, standing: FactStanding): boolean => {
  const passage = passageIn(standing);
  return passage === null || state.sees(ctx, passage.document);
};

/** A fact's standing for a call: the first of what is said of it whose passage the call may see, else that nobody has
 *  said. With `all`, its words are given though they are kept from the call. */
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function standingOf(state: MoneyState, ctx: CallContext, row: Row, words?: "all"): FactStanding {
  for (const { said: one } of standings(state, ctx, row))
    if (isSeen(state, ctx, one))
      return words === "all" ? one : standingTold(state, ctx, one, () => isUnquoted(state, ctx, row));
  return { standing: "undetermined", why: "not_read" };
}

// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
export const standingsPlaced: typeof C.standingsPlaced = (money, ctx, fact) => {
  const state = MoneyState.of(money).serve();
  const row = seenRow(state, ctx, fact);
  if (row === null) return [];
  return [...standings(state, ctx, row)]
    .filter(({ said }) => isSeen(state, ctx, said))
    .map(({ place, said }) => ({
      ...{ place, standing: said.standing, why: "why" in said ? said.why : null },
      document: passageIn(said)?.document ?? null,
    }));
};

/** What members said of a fact's standing since it was recorded, oldest first, as far as the call may see it. */
export function standingsSaid(state: MoneyState, ctx: CallContext, fact: string): readonly StandingSaid[] {
  return saidRows(state, fact)
    .map((row) => ({
      standing: standingHeld(row) as FactStanding,
      by: text(row.author) as StandingSaid["by"],
      at: text(row.made_at) as Instant,
    }))
    .filter((one) => isSeen(state, ctx, one.standing))
    .map((one) => ({
      ...one,
      standing: standingTold(state, ctx, one.standing, () => {
        const row = factRow(state, fact);
        return row === null || isUnquoted(state, ctx, row);
      }),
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
  const own = [...saidRows(state, text(row.id)), row]
    .flatMap((one) => standingHeld(one) ?? [])
    .map((one) => passageIn(one)?.document ?? null);
  const table = own.every((document) => document !== null && unseen(document)) ? ofTable(state, whole, row) : null;
  return [...own, passageIn(table)?.document ?? null].filter((document) => document !== null);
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
  const standing = await readStanding(state, ctx, args.value.standing, isRow(row));
  if (refused(standing)) return standing;
  type Written = { readonly fact: MoneyFactId; readonly standing: FactStanding };
  return inTransaction<Written, StandingCode | "fact_withdrawn">(state, ctx, (tx) => {
    const used = standingInUse(state, ctx, standing);
    if (!used.ok) return used;
    // The fact may have been withdrawn while the passage was judged.
    if (withdrawnOf(state, fact) !== null) return refuse("fact_withdrawn");
    const [name, why, words, passage] = standingColumns(standing);
    runIn(
      tx,
      sql`INSERT INTO ${STANDING_SAID} (fact, standing, standing_why, standing_words, standing_passage, author, made_at) VALUES (${fact}, ${name}, ${why}, ${words}, ${passage}, ${ctx.caller}, ${state.now()})`,
    );
    return accept({ fact, standing });
  });
}
