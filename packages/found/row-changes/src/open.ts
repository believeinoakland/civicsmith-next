// Which form a text is in, and its rows. The text's own beginning says what to try; one reading of the whole settles
// it, so that what only began as JSON or markup is read as what it is; and each reading of the rows is one more.

import type { NoRows, RowOver, RowsOpened, RowsText, SourceRow } from "../contract.ts";
import { JsonProbe } from "./json.ts";
import { PlainProbe } from "./plain.ts";
import { TableProbe } from "./table.ts";
import { headOf, isUtf8, newTally, OTHERWISE, slicesOf, type Tally } from "./text.ts";
import type { Plan } from "./walk.ts";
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

/** The first element of a markup's head: past its declaration, its comments and its document type. */
const FIRST =
  /^\s*(?:<\?[\s\S]*?\?>\s*|<!--[\s\S]*?-->\s*|<!doctype\s+([^\s>[]+)[^>[]*(?:\[[\s\S]*?\]\s*)?>\s*)*<([^\s/>!?]+)/i;

function tries(head: string, key: string | null): readonly Try[] {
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
          const walk = probe.chosen();
          return walk === null && !isPage ? "another_form" : planned("table", walk);
        },
      };
    };
  const plain: Try = () => {
    const probe = new PlainProbe(key);
    return { probe, came: () => probe.chosen() ?? "no_rows" };
  };
  const first = head.trimStart()[0];
  if (first === "{" || first === "[") return [json, plain];
  if (first !== "<") return [plain];
  const [, type, element = ""] = FIRST.exec(head) ?? [];
  const name = element.toLowerCase();
  // What declares itself XML may name its elements as a page does.
  const isDeclaredXml = /^\s*<\?xml\s/i.test(head);
  const isPage = type?.toLowerCase() === "html" || name === "html" || (!isDeclaredXml && PAGE.has(name));
  return isPage ? [table(true)] : [xml, table(false), plain];
}

const planned = (form: Plan["form"], walk: Plan["walk"] | null): Tried => (walk === null ? "no_rows" : { form, walk });

// canon:v4vvtc — What is followed, and how each is read
export async function openRows(text: RowsText, key: string | null): Promise<RowsOpened | NoRows> {
  const head = await headOf(text);
  let encoding = head.encoding;
  for (const attempt of tries(head.text, key)) {
    let { tried, tally } = await firstReading(text, encoding ?? "utf-8", attempt);
    if (encoding === null) {
      encoding = isUtf8(tally) ? "utf-8" : OTHERWISE;
      if (encoding === OTHERWISE) ({ tried, tally } = await firstReading(text, encoding, attempt));
    }
    // Bytes that are no text at all have no lines either.
    if (tally.nul || tried === "no_rows") return { ok: false, code: "no_rows" };
    if (tried === "another_form") continue;
    const { form, walk } = tried;
    const known = encoding;
    return { ok: true, form, rows: () => rowsOf(text, known, walk) };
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
