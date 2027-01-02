// The program's half: the file written as its entries come.
import type {
  LawyersAbout,
  LawyersCopy,
  LawyersEntry,
  LawyersFileNamed,
  LawyersLeft,
  LawyersSeal,
  LawyersValue,
} from "../contract.ts";
import {
  base64Of,
  boundOf,
  type CopyLine,
  FORM,
  type Head,
  hexOf,
  joined,
  MARK,
  OPEN_ID,
  OPEN_TYPE,
  type Run,
  SEALED_TYPE,
  utf8,
  writingOf,
} from "./form.ts";

const headLine = (head: Head): Uint8Array => utf8(`${JSON.stringify(head)}\n`);

/** The sizes of pages, so that none tells what is in it (the contract's rule: what the file gives away unopened). */
const LEAST = 64 * 1024;
const FULL = 4 * 1024 * 1024;

/** What of a full page is left for bytes, beside its line. */
const ROOM = FULL - headLine({ is: "held" }).length;

/** A page with zeros after it, up to the next of the sizes, each twice the one before, and to no less than `least`. */
function filled(page: Uint8Array, least: number): Uint8Array {
  let size = least;
  while (size < page.length) size *= 2;
  const all = new Uint8Array(size);
  all.set(page);
  return all;
}

/** Gathers bytes, and gives them out by the page: each that is full as it fills, and the rest when asked, which may be
 *  nothing. */
function gathering() {
  let held: Uint8Array[] = [];
  let size = 0;
  const out = (): Uint8Array => {
    const page = joined(held);
    held = [];
    size = 0;
    return page;
  };
  return {
    *add(bytes: Uint8Array): Generator<Uint8Array, void, void> {
      for (let from = 0; from < bytes.length; ) {
        const some = bytes.subarray(from, from + ROOM - size);
        held.push(some);
        size += some.length;
        from += some.length;
        if (size === ROOM) yield out();
      }
    },
    rest: out,
  };
}

const shown = (value: LawyersValue): string | null =>
  value === null ? null : value instanceof Uint8Array ? hexOf(value) : String(value);

const lineOf = ({ day, table, row, files }: LawyersCopy): Uint8Array => {
  const line: CopyLine = {
    day,
    table,
    row: Object.entries(row).map(([column, value]) => [column, shown(value)]),
    files: files.map(({ digest, name }) => ({ digest, name })),
  };
  return utf8(`${JSON.stringify(line)}\n`);
};

// canon:91ph0h — `found/lawyer-file`: the sealed file for a lawyer, and the page that opens it
export async function* writeLawyersFile(
  shell: string,
  named: LawyersFileNamed,
  seal: LawyersSeal,
  about: LawyersAbout,
  entries: AsyncIterable<LawyersEntry>,
): AsyncGenerator<Uint8Array, void, void> {
  const { taking, part } = named;
  const [before, after, ...more] = shell.split(MARK);
  if (before === undefined || after === undefined || more.length > 0)
    throw new Error("the shell of a lawyer's file has not the one mark");
  // These two stand in the open, in the middle of a web page.
  if (!/^[\w-]+$/.test(taking) || !Number.isSafeInteger(part) || part < 1)
    throw new Error("a lawyer's file is named in another form");

  let pages = 0;
  let writing = "";
  const page = async (head: Head, bytes: Uint8Array = new Uint8Array(), least = LEAST): Promise<Uint8Array> => {
    pages += 1;
    const sealed = await seal(boundOf(named, pages, writing), filled(joined([headLine(head), bytes]), least));
    if (pages === 1) writing = writingOf(sealed);
    return utf8(`<script type="${SEALED_TYPE}">${base64Of(sealed)}</script>\n`);
  };

  yield utf8(
    `${before}<script id="${OPEN_ID}" type="${OPEN_TYPE}">${JSON.stringify({ form: FORM, taking, part })}</script>\n`,
  );
  yield await page({ is: "about", about });

  // Copies and files follow one another as they come, wherever a page ends, and only the last page tells where each is.
  let copies = 0;
  const held = gathering();
  const runs: Run[] = [];
  const given = new Set<string>();
  let left: LawyersLeft | null = null;
  for await (const entry of entries) {
    if (left !== null) throw new Error("something follows the end of a lawyer's file");
    if (entry.is === "left") left = entry;
    else if (entry.is === "copy") {
      copies += 1;
      const line = lineOf(entry);
      // Copies that follow one another are one run, however many.
      const begun = runs.at(-1)?.digest === null ? (runs.pop()?.size ?? 0) : 0;
      runs.push({ digest: null, size: begun + line.length });
      for (const full of held.add(line)) yield await page({ is: "held" }, full);
    } else {
      const { digest, bytes } = entry;
      if (given.has(digest)) throw new Error("a file is given twice for a lawyer's file");
      given.add(digest);
      let size = 0;
      for await (const some of bytes) {
        size += some.length;
        for (const full of held.add(some)) yield await page({ is: "held" }, full);
      }
      runs.push({ digest, size });
    }
  }
  if (left === null) throw new Error("the entries of a lawyer's file have no end");
  // After a full page this one is as long as it, and it stands there though nothing is held.
  yield await page({ is: "held" }, held.rest(), pages > 1 ? FULL : LEAST);
  yield await page({
    is: "end",
    end: { pages: pages + 1, copies, held: runs, elsewhere: left.files, counts: left.counts },
  });
  yield utf8(after);
}
