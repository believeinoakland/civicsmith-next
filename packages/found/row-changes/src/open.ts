// Which form a text is in, and its rows. The text's own beginning says what to try; one reading of the whole settles
// it, so that what only began as JSON or markup is read as what it is; and each reading of the rows is one more.

import type { NoRows, RowOver, RowsGiven, RowsOpened, RowsText, SourceRow } from "../contract.ts";
import { JsonProbe } from "./json.ts";
import { Markup, type MarkupMeets } from "./markup.ts";
import { PlainProbe } from "./plain.ts";
import { TableProbe } from "./table.ts";
import { headOf, isUtf8, newTally, OTHERWISE, slicesOf, type Tally } from "./text.ts";
import type { OfTables, Plan, Reading, Stand, TableTold, Way } from "./walk.ts";
import { XmlProbe } from "./xml.ts";

/** What a first reading came to: how the text is read; that it is of this form and holds no rows; or that it is not of
 *  this form at all. */
type Tried = Plan | "no_rows" | "another_form";

type Probe = { push(slice: string): void; end(): unknown };

/** One form to try: its first reading, and what that came to. */
type Try = () => { readonly probe: Probe; readonly came: () => Tried };

/** The elements whose name at a text's head says that it is a web page, or a piece of one. */
const PAGE: ReadonlySet<string> = new Set(
  "html head body table div p section main article header span ul h1 h2 center form meta title".split(" "),
);

/** What a text begins with: its first character that is no blank; and of markup its document type and its first element,
 *  past its declaration and its comments, however long those are. */
class Beginning implements MarkupMeets {
  first = "";
  type = "";
  element = "";
  #isOver = false;
  readonly #markup = new Markup("xml", this);

  /** Takes a slice, and answers whether more is needed. */
  push(slice: string): boolean {
    this.first ||= slice.trimStart()[0] ?? "";
    if (this.first !== "" && this.first !== "<") return false;
    this.#markup.push(slice);
    return !this.#isOver && !this.#markup.broken;
  }

  end(): void {
    this.#markup.end();
  }

  typed(name: string): void {
    if (!this.#isOver) this.type = name.toLowerCase();
  }

  opened(name: string): void {
    if (!this.#isOver) this.element = name.toLowerCase();
    this.#isOver = true;
  }

  closed(): void {
    this.#isOver = true;
  }

  text(text: string): void {
    if (text.trim() !== "") this.#isOver = true;
  }
}

async function beginningOf(text: RowsText, encoding: string): Promise<Beginning> {
  const beginning = new Beginning();
  for await (const slice of slicesOf(text, encoding, newTally())) if (!beginning.push(slice)) return beginning;
  beginning.end();
  return beginning;
}

function tries(head: string, { first, type, element }: Beginning, key: string | null): readonly Try[] {
  const json: Try = () => {
    const probe = new JsonProbe(key);
    let isJson = false;
    return {
      probe: { push: (slice) => probe.push(slice), end: () => (isJson = probe.end()) },
      came: () => (isJson ? planned("json", probe.chosen()) : "another_form"),
    };
  };
  const xml: Try = () => {
    const probe = new XmlProbe(key);
    let isXml = false;
    return {
      probe: { push: (slice) => probe.push(slice), end: () => (isXml = probe.end()) },
      came: () => (isXml ? planned("xml", probe.chosen()) : "another_form"),
    };
  };
  const table =
    (isPage: boolean): Try =>
    () => {
      const probe = new TableProbe(key);
      return {
        probe,
        came: () => {
          if (probe.isOver) return "no_rows";
          const reading = probe.chosen();
          if (reading === null) return isPage ? "no_rows" : "another_form";
          return { form: "table", ...reading };
        },
      };
    };
  const plain: Try = () => {
    const probe = new PlainProbe(key);
    return { probe, came: () => probe.chosen() ?? "no_rows" };
  };
  if (first === "{" || first === "[") return [json, plain];
  if (first !== "<") return [plain];
  // What declares itself XML may name its elements as a page does.
  const isDeclaredXml = /^\s*<\?xml\s/i.test(head);
  const isPage = type === "html" || element === "html" || (!isDeclaredXml && PAGE.has(element));
  return isPage ? [table(true)] : [xml, table(false), plain];
}

const planned = (form: Plan["form"], reading: Reading | null): Tried =>
  reading === null ? "no_rows" : { form, ...reading };

const stands = new WeakMap<RowsGiven["rows"], Stand | OfTables>();

/** Whether the rows of one version stand nowhere in the other: within what that one gives as its only row, which is then
 *  no row of theirs but what was around them; or in a list that it has too, but passed by for another, since it is empty
 *  there or the other has more; or in a table of a page that can't be shown to be the one read of the other. A key that
 *  both have is then no key in common. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function areApart(one: RowsGiven, other: RowsGiven): boolean {
  const [a, b] = [stands.get(one.rows), stands.get(other.rows)];
  if (a === undefined || b === undefined) return false;
  if ("tables" in a) return "tables" in b && !isOneTable(a, b);
  return !("tables" in b) && (lacks(a, b.way) || lacks(b, a.way));
}

/** Whether the table read of one page is shown to be the one read of the other: by its words, all the same; by headings
 *  or words before it that no other table has, unless the other of the two tells of another table; or, where both have
 *  the same words before them or none, by the tables around it, which stand as they did. */
// canon:8ghvb1 — Undetermined is a first-class answer
function isOneTable(a: OfTables, b: OfTables): boolean {
  if (a.read.words === b.read.words) return true;
  const isHeadedAlike = a.read.headings === b.read.headings;
  const isTitledAlike = a.read.title === b.read.title;
  if (isHeadedAlike && isTitledAlike) return isAmongTheSame(a, b, (one) => isToldAlike(one, a.read));
  if (isHeadedAlike) return isAlone("headings", a, b) && !isElsewhere("title", a, b) && !isElsewhere("title", b, a);
  if (!isTitledAlike) return false;
  const isTitleItsOwn = a.read.title !== "" && isAlone("title", a, b);
  if (isTitleItsOwn && !isElsewhere("headings", a, b) && !isElsewhere("headings", b, a)) return true;
  return isAmongTheSame(a, b, () => true);
}

const isToldAlike = (one: TableTold, other: TableTold): boolean =>
  one.headings === other.headings && one.title === other.title;

/** Whether no other table of either page has the headings, or the title, of the one read. */
const isAlone = (by: "headings" | "title", ...pages: readonly OfTables[]): boolean =>
  pages.every(({ tables, read }) => tables.every((one) => one === read || one[by] !== read[by]));

/** Whether another table of the later page has the headings, or the title, of the one read of the earlier, and is none
 *  that stood beside it there already; and so the other way about. */
const isElsewhere = (by: "headings" | "title", { tables, read }: OfTables, other: OfTables): boolean =>
  read[by] !== "" &&
  other.tables.some(
    (one) =>
      one !== other.read &&
      one[by] === read[by] &&
      !tables.some((before) => before !== read && isToldAlike(before, one)),
  );

/** Whether the two read stand at one place among as many tables, and each of the others is told alike on both pages.
 *  One that nothing tells from those read but its rows must have the same words too: otherwise it could be either. */
function isAmongTheSame(a: OfTables, b: OfTables, isCounted: (one: TableTold) => boolean): boolean {
  const [ofA, ofB] = [a.tables.filter(isCounted), b.tables.filter(isCounted)];
  return (
    ofA.length === ofB.length &&
    ofA.every((one, at) => {
      const other = ofB[at] as TableTold;
      if (one === a.read || other === b.read) return one === a.read && other === b.read;
      const isLikeThoseRead = isToldAlike(one, a.read) || isToldAlike(one, b.read);
      return isToldAlike(one, other) && (!isLikeThoseRead || one.words === other.words);
    })
  );
}

function lacks({ way, isAlone, passesBy }: Stand, rows: Way): boolean {
  const isWithin = typeof rows[way.length] === "string" && way.every((step, at) => step === rows[at]);
  return (isAlone && isWithin) || passesBy(rows);
}

// canon:v4vvtc — What is followed, and how each is read
export async function openRows(text: RowsText, key: string | null): Promise<RowsOpened | NoRows> {
  const head = await headOf(text);
  let encoding = head.encoding;
  const beginning = await beginningOf(text, encoding ?? "utf-8");
  for (const attempt of tries(head.text, beginning, key)) {
    let { tried, tally } = await firstReading(text, encoding ?? "utf-8", attempt);
    if (encoding === null) {
      encoding = isUtf8(tally) ? "utf-8" : OTHERWISE;
      if (encoding === OTHERWISE) ({ tried, tally } = await firstReading(text, encoding, attempt));
    }
    // Bytes that are no text at all have no lines either.
    if (tally.nul || tried === "no_rows") return { ok: false, code: "no_rows" };
    if (tried === "another_form") continue;
    const { form, walk, stand } = tried;
    const known = encoding;
    const rows = () => rowsOf(text, known, walk);
    if (stand !== null) stands.set(rows, stand);
    return { ok: true, form, rows };
  }
  return { ok: false, code: "no_rows" };
}

async function firstReading(text: RowsText, encoding: string, attempt: Try): Promise<{ tried: Tried; tally: Tally }> {
  const { probe, came } = attempt();
  const tally = newTally();
  for await (const slice of slicesOf(text, encoding, tally)) probe.push(slice);
  probe.end();
  return { tried: came(), tally };
}

/** The rows as the text is read once more. One over the bound ends them. */
// canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
async function* rowsOf(
  text: RowsText,
  encoding: string,
  walk: Plan["walk"],
): AsyncGenerator<SourceRow | RowOver, void> {
  const reading = walk();
  for await (const slice of slicesOf(text, encoding, newTally())) {
    reading.push(slice);
    for (const row of reading.out) {
      yield row;
      if ("ok" in row) return;
    }
    reading.out.length = 0;
  }
  reading.end();
  for (const row of reading.out) {
    yield row;
    if ("ok" in row) return;
  }
}
