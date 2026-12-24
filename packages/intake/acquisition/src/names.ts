// What a body is held to be and what it names, and the words that names are found by.
import type { Extent } from "@civicsmith/found-passages";
import { arrivalsOf } from "@civicsmith/intake-capture";
import { type Id, type Instant, instantAt, type JsonValue } from "@civicsmith/kernel-grammar";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { Reference } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { type DocumentRow, documentRow } from "./documents.ts";
import { WHOLE } from "./places.ts";
import {
  asFlag,
  asJson,
  flagIn,
  heldJson,
  jsonHeld,
  jsonIn,
  longJson,
  putLongJson,
  runIn,
  type State,
  textIn,
} from "./state.ts";
import { CONTENT, DOCUMENT, FOUND_BY, FOUND_WORD, LONG, NAME } from "./tables.ts";
import { type BodyOf, type UnitOrder, unitHeld } from "./units.ts";
import { foldedWords } from "./values.ts";

// ---- what it is, and what its kind's reader found ----

/** What a body is held to be, and what the reader of its kind found, `null` until that ran or was found not to run.
 *  `run` names the names that stand. `madeBy` is what the judgments and the reading were made with, by our own names and
 *  versions, by which it is told that this copy's readers are newer (`TextRepair`). */
export type ContentRow = {
  readonly profile: C.DocumentProfile;
  readonly content: {
    readonly type: string | null;
    readonly why: C.ContentUnread | null;
    readonly ofPart: boolean;
    readonly factsMachineRead: boolean;
    /** Where its reader was given the first part of the text alone: the last unit it was given, or that this can't be
     *  told. Absent where it was given all there is. */
    readonly through?: UnitOrder | "unknown";
    /** The pages read again since its reader ran, which will run once more as that reading ends. It stands here since the
     *  request they are of doesn't leave the copy. Absent where there are none. */
    readonly readSince?: readonly number[];
  } | null;
  readonly run: number;
  readonly madeBy: Readonly<Record<string, string>> | null;
};
export function contentRow(state: State, { document, body }: BodyOf): ContentRow | null {
  const row = state.row(sql`SELECT * FROM ${CONTENT} WHERE document = ${document} AND body = ${body}`);
  if (row === null) return null;
  return {
    profile: JSON.parse(String(row.profile)) as C.DocumentProfile,
    content: jsonIn(row.content),
    run: Number(row.run),
    madeBy: jsonIn(row.made_by),
  };
}
/** Writes the row, in place of the one before. With `content` and `run` it is written in the commit that ends the
 *  reading, once every name of that run has landed. */
export function putContent(tx: Transaction, { document, body }: BodyOf, one: ContentRow): void {
  const content = one.content === null ? null : asJson(one.content);
  const madeBy = one.madeBy === null ? null : asJson(one.madeBy);
  runIn(
    tx,
    sql`INSERT OR REPLACE INTO ${CONTENT} (document, body, profile, content, run, made_by) VALUES (${document}, ${body}, ${asJson(one.profile)}, ${content}, ${one.run}, ${madeBy})`,
  );
}
/** Notes that pages were read again since the kind's reader ran. */
export function putReadSince(state: State, tx: Transaction, of: BodyOf, pages: readonly number[]): void {
  const row = contentRow(state, of);
  if (row === null || row.content === null || pages.length === 0) return;
  const readSince = [...new Set([...(row.content.readSince ?? []), ...pages])];
  putContent(tx, of, { ...row, content: { ...row.content, readSince } });
}
/** The body, which is none, under which a document refused whole keeps what its bytes were told to be. */
export const OF_NO_BODY = 0;
/** What a document taken up is held to be as it stands: by the body that stands, or as it was refused; `null` before its
 *  first piece landed. */
export const contentStanding = (state: State, { document, body }: DocumentRow): ContentRow | null =>
  contentRow(state, { document, body: body ?? OF_NO_BODY });
type Facts = Readonly<Record<string, JsonValue>>;
/** The facts the reader found of the document whole, by the run that found them. */
export const factsFound = (state: State, { document, body }: BodyOf, run: number): Facts =>
  longJson<Facts>(state, LONG, document, `names:${body}:${run}`, "facts") ?? {};
export const putFactsFound = (state: State, tx: Transaction, of: BodyOf, run: number, facts: Facts): void =>
  putLongJson(state, tx, LONG, { ...of, owner: `names:${of.body}:${run}` }, "facts", facts);

// ---- names ----

export type NameRow = C.Named & { readonly at: number };
const ownerOf = (body: number, run: number, at: number): string => `name:${body}:${run}:${at}`;
function nameIn(state: State, row: Row): NameRow {
  const document = String(row.document);
  const owner = ownerOf(Number(row.body), Number(row.run), Number(row.at));
  return {
    at: Number(row.at),
    kind: String(row.kind),
    key: textIn(row.key),
    label: textIn(row.label),
    facts: jsonHeld<Facts>(state, LONG, row.facts, document, owner, "facts"),
    places: jsonHeld<C.Named["places"]>(state, LONG, row.places, document, owner, "places"),
    machineRead: flagIn(row.machine_read),
  };
}
/** Where an agenda's item stands, as `found/recognisers` tells it (`Stretch`), each place by the unit it is in and the
 *  character there; `null` where nothing tells it. */
export type NameStretch = {
  readonly opens: UnitCharacter | null;
  readonly keyed: UnitCharacter | null;
  readonly ends?: UnitCharacter | null;
};
type UnitCharacter = { readonly unit: C.UnitNumber; readonly at: number };
/** Words by where they stand: in each unit that holds some of them, in order, from one character up to another. */
export type WordsAt = readonly { readonly unit: C.UnitNumber; readonly from: number; readonly to: number }[];
/** A name as it lands. Neither its stretches nor where its label stands uncut is any part of what an answer gives
 *  (`stretchesIn`, `uncutOf`). */
export type NameFound = C.Named & { readonly stretches?: readonly NameStretch[]; readonly uncut?: WordsAt };
/** Lands a batch of names under a run, the first of them being the `from`th, with the words they are found by. They are
 *  found once the document's content says that the run stands. */
export function landNames(
  state: State,
  tx: Transaction,
  of: BodyOf & { readonly run: number },
  from: number,
  names: readonly NameFound[],
): void {
  const { document, body, run } = of;
  const newest = newestOf(state, document);
  for (const [i, one] of names.entries()) {
    const at = from + i;
    const owned = { document, body, owner: ownerOf(body, run, at) };
    const facts = heldJson(state, tx, LONG, owned, "facts", one.facts as JsonValue);
    const places = heldJson(state, tx, LONG, owned, "places", one.places as unknown as JsonValue);
    const stretches = one.stretches === undefined ? null : asJson(one.stretches);
    const uncut = one.uncut === undefined ? null : asJson(one.uncut);
    runIn(
      tx,
      sql`INSERT OR REPLACE INTO ${NAME} (document, body, run, at, kind, key, label, facts, places, stretches, uncut, machine_read) VALUES (${document}, ${body}, ${run}, ${at}, ${one.kind}, ${one.key}, ${one.label}, ${facts}, ${places}, ${stretches}, ${uncut}, ${asFlag(one.machineRead)})`,
    );
    findable(tx, { document, source: "read", rowOf: `${body}:${run}`, at, newest, key: one.key, label: one.label });
  }
}
export const namesAfter = (
  state: State,
  { document, body }: BodyOf,
  run: number,
  after: number,
  most: number,
): readonly NameRow[] =>
  state
    .rows(
      sql`SELECT * FROM ${NAME} WHERE document = ${document} AND body = ${body} AND run = ${run} AND at > ${after} ORDER BY at LIMIT ${most}`,
    )
    .map((row) => nameIn(state, row));
/** Where the items of an agenda stand, those of each with the first place the item was read at, `null` for none known. */
export const stretchesIn = (
  state: State,
  { document, body }: BodyOf,
  run: number,
): readonly { readonly place: Extent | null; readonly stretches: readonly NameStretch[] }[] =>
  state
    .rows(
      sql`SELECT * FROM ${NAME} WHERE document = ${document} AND body = ${body} AND run = ${run} AND stretches IS NOT NULL ORDER BY at`,
    )
    .map((row) => ({
      place: (nameIn(state, row).places[0] as Extent | undefined) ?? null,
      stretches: JSON.parse(String(row.stretches)) as readonly NameStretch[],
    }));
/** The words of the text that a name was read as, where its label was cut: read from the text each time, since the row
 *  says only where they stand. `null` for one that was not cut, or whose words the text doesn't have as they are. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
export function uncutOf(state: State, of: BodyOf, run: number, at: number): string | null {
  const row = state.row(
    sql`SELECT uncut FROM ${NAME} WHERE document = ${of.document} AND body = ${of.body} AND run = ${run} AND at = ${at}`,
  );
  const stands = jsonIn<WordsAt>(row?.uncut ?? null);
  if (stands === null) return null;
  let words = "";
  let element: number | null = null;
  for (const { unit, from, to } of stands) {
    const held = unitHeld(state, of, unit);
    if (held === null) return null;
    const [seq] = held.order;
    words += `${element === null || element === seq ? "" : "\n"}${held.text.slice(from, to)}`;
    element = seq;
  }
  return words;
}
/** Removes a batch of the names of a run that doesn't stand, and answers whether more are left. */
export function clearNames(state: State, tx: Transaction, of: BodyOf, run: number, most: number): boolean {
  const { document, body } = of;
  const rows = state.rows(
    sql`SELECT at FROM ${NAME} WHERE document = ${document} AND body = ${body} AND run = ${run} LIMIT ${most}`,
  );
  for (const { at } of rows) {
    const own = Number(at);
    unfindable(tx, document, "read", `${body}:${run}`, own);
    runIn(
      tx,
      sql`DELETE FROM ${NAME} WHERE document = ${document} AND body = ${body} AND run = ${run} AND at = ${own}`,
    );
    runIn(tx, sql`DELETE FROM ${LONG} WHERE document = ${document} AND owner = ${ownerOf(body, run, own)}`);
  }
  if (rows.length === most) return true;
  runIn(tx, sql`DELETE FROM ${LONG} WHERE document = ${document} AND owner = ${`names:${body}:${run}`}`);
  return false;
}
/** The runs of a body that names are held of, for clearing. */
export const runsHeld = (state: State, { document, body }: BodyOf): readonly number[] =>
  state
    .rows(sql`SELECT DISTINCT run FROM ${NAME} WHERE document = ${document} AND body = ${body} ORDER BY run`)
    .map((row) => Number(row.run));

// ---- what a name is looked up by ----

/** The words a name is looked up by, in the log's look (`parts/`) and in the frontier's channel (`standing/`) alike;
 *  `null` for one with neither. */
export const lookedUpAs = ({ key, label }: Pick<C.Named, "key" | "label">): string | null => key ?? label;
/** A name that a document's reading carries, by the words it is looked up by: `null` for one that has none, or whose
 *  words an earlier name of the same reading has. */
export type Mention = {
  readonly n: number;
  readonly document: Id<string>;
  readonly words: string | null;
  readonly references: readonly Reference[];
};
/** The names of every document's standing reading, after a number of their own. It applies no sight. */
export function mentionsAfter(state: State, after: number, most: number): readonly Mention[] {
  const firsts = new Map<string, ReadonlySet<number>>();
  return state
    .rows(
      sql`SELECT n.* FROM ${NAME} n JOIN ${DOCUMENT} d ON d.document = n.document AND d.body = n.body JOIN ${CONTENT} c ON c.document = n.document AND c.body = n.body AND c.run = n.run WHERE n.n > ${after} ORDER BY n.n LIMIT ${most}`,
    )
    .map((row) => {
      const document = String(row.document) as Id<string>;
      const name = nameIn(state, row);
      const words = lookedUpAs(name);
      let first = firsts.get(document);
      if (first === undefined) {
        const found = state.rows(
          sql`SELECT min(n) AS n FROM ${NAME} WHERE document = ${document} AND body = ${Number(row.body)} AND run = ${Number(row.run)} GROUP BY coalesce(key, label)`,
        );
        first = new Set(found.map(({ n }) => Number(n)));
        firsts.set(document, first);
      }
      const n = Number(row.n);
      return { n, document, words: first.has(n) ? words : null, references: referencesOf(document, name) };
    });
}
/** Whether a document's standing reading carries a name looked up by these words. */
export function isNamed(state: State, of: BodyOf, words: string): boolean {
  const run = contentRow(state, of)?.run ?? null;
  const { document, body } = of;
  return (
    state.row(
      sql`SELECT 1 FROM ${NAME} WHERE document = ${document} AND body = ${body} AND run = ${run} AND coalesce(key, label) = ${words} LIMIT 1`,
    ) !== null
  );
}
/** A name as it is given to entities, once for each place it stands at, or of the document whole where none is known. Its
 *  text is its label or key, and never the quote a member gave, in which a person's telephone number or street may stand. What was given is given back exactly so, to be marked
 *  or asked about, the places' own `ref` with it. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
export function referencesOf(
  document: Id<string>,
  { key, label, places }: Pick<C.Named, "key" | "label" | "places">,
): readonly Reference[] {
  const text = label ?? key;
  if (text === null) return [];
  const at = places.length === 0 ? [WHOLE] : places;
  return at.map((extent) => ({ passage: { document, extent } as Reference["passage"], text, key, name: label }));
}

// ---- finding documents by what they name ----

/** The instant a document's own names are ordered by: when it came into the record. A stated name goes by when it was
 *  stated. */
export function newestOf(state: State, document: Id<string>): Instant {
  const [first] = arrivalsOf(state.given.capturing, document);
  if (first === undefined) throw new TypeError("acquisition: names were to land of a document that never arrived");
  return first.at;
}

/** Where a name that can be found stands: in a run of a body (`<body>:<run>`), or in a stated reading (its id); and which
 *  of that it is. */
export type FoundRow = {
  readonly document: Id<string>;
  readonly source: "read" | "stated";
  readonly rowOf: string;
  readonly at: number;
  readonly newest: Instant;
};
/** Has a name found, by its key exactly and by the words of its label. One with neither is not. */
export function findable(
  tx: Transaction,
  one: FoundRow & { readonly key: string | null; readonly label: string | null },
): void {
  const { document, source, rowOf, at, key, label } = one;
  // Compared as text, so all in one precision.
  const newest = instantAt(Date.parse(one.newest), "millisecond");
  unfindable(tx, document, source, rowOf, at);
  const words = foldedWords(label ?? "");
  if (key === null && words.length === 0) return;
  const [row] = runIn(
    tx,
    sql`INSERT INTO ${FOUND_BY} (document, source, row_of, newest, at, key, words) VALUES (${document}, ${source}, ${rowOf}, ${newest}, ${at}, ${key}, ${asJson(words)}) RETURNING n`,
  );
  for (const word of words)
    runIn(
      tx,
      sql`INSERT INTO ${FOUND_WORD} (word, newest, n, document) VALUES (${word}, ${newest}, ${Number(row?.n)}, ${document}) ON CONFLICT DO NOTHING`,
    );
}
/** Has a name found no longer, or, for no `at`, all that stand in one place, as of a stated reading withdrawn. */
export function unfindable(
  tx: Transaction,
  document: string,
  source: FoundRow["source"],
  rowOf: string,
  at: number | null = null,
): void {
  runIn(
    tx,
    sql`DELETE FROM ${FOUND_WORD} WHERE document = ${document} AND n IN (SELECT n FROM ${FOUND_BY} WHERE document = ${document} AND source = ${source} AND row_of = ${rowOf} AND at = coalesce(${at}, at))`,
  );
  runIn(
    tx,
    sql`DELETE FROM ${FOUND_BY} WHERE document = ${document} AND source = ${source} AND row_of = ${rowOf} AND at = coalesce(${at}, at)`,
  );
}

/** Where a search stopped: the newest first, and within one instant in the order named. */
export type FoundOrder = readonly [newest: string, n: number];
export type Found = FoundRow & { readonly order: FoundOrder; readonly matches: boolean };
/** The rows a search passes over after a place in its order, each with whether it matches: a key exactly; a label by all
 *  the words, in one name. It applies no sight. A row of a run that no longer stands doesn't match. */
export function foundAfter(
  state: State,
  asked: { readonly key: string } | { readonly words: readonly string[] },
  after: FoundOrder | null,
  most: number,
): readonly Found[] {
  const [newest, n] = after ?? ["~", 0];
  // The longest word is likeliest the rarest, so the fewest rows are passed over for the others.
  const words = "words" in asked ? asked.words : [];
  const [word] = [...words].sort((a, b) => b.length - a.length);
  if (!("key" in asked) && word === undefined) return [];
  const rows = state.rows(
    "key" in asked
      ? sql`SELECT * FROM ${FOUND_BY} WHERE key = ${asked.key} AND (newest < ${newest} OR (newest = ${newest} AND n > ${n})) ORDER BY newest DESC, n LIMIT ${most}`
      : sql`SELECT f.* FROM ${FOUND_WORD} w JOIN ${FOUND_BY} f ON f.n = w.n WHERE w.word = ${word ?? ""} AND (w.newest < ${newest} OR (w.newest = ${newest} AND w.n > ${n})) ORDER BY w.newest DESC, w.n LIMIT ${most}`,
  );
  return rows.map((row) => {
    const held: FoundRow = {
      document: String(row.document) as Id<string>,
      source: String(row.source) as FoundRow["source"],
      rowOf: String(row.row_of),
      at: Number(row.at),
      newest: String(row.newest) as Instant,
    };
    const has = new Set(JSON.parse(String(row.words)) as readonly string[]);
    const matches = words.every((one) => has.has(one)) && doesStand(state, held);
    return { ...held, order: [held.newest, Number(row.n)], matches };
  });
}
/** Whether a name found is of the body and the run that stand. A stated one's rows go as it is withdrawn. */
function doesStand(state: State, found: FoundRow): boolean {
  if (found.source === "stated") return true;
  const body = documentRow(state, found.document)?.body ?? null;
  if (body === null) return false;
  const run = contentRow(state, { document: found.document as BodyOf["document"], body })?.run;
  return found.rowOf === `${body}:${run}`;
}
