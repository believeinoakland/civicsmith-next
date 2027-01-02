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
  SEALED_TYPE,
  utf8,
  writingOf,
} from "./form.ts";

/** What of a page's 4 MiB is left for bytes, beside the longest line that stands before any. */
const ROOM = 4 * 1024 * 1024 - 256;

/** Gathers bytes, and gives them out by the page: each that is full as it fills, and the rest when asked. */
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
    rest: (): Uint8Array | null => (size === 0 ? null : out()),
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
  const page = async (head: Head, bytes: Uint8Array = new Uint8Array()): Promise<Uint8Array> => {
    pages += 1;
    const sealed = await seal(boundOf(named, pages, writing), joined([utf8(`${JSON.stringify(head)}\n`), bytes]));
    if (pages === 1) writing = writingOf(sealed);
    return utf8(`<script type="${SEALED_TYPE}">${base64Of(sealed)}</script>\n`);
  };

  yield utf8(
    `${before}<script id="${OPEN_ID}" type="${OPEN_TYPE}">${JSON.stringify({ form: FORM, taking, part })}</script>\n`,
  );
  yield await page({ is: "about", about });

  let copies = 0;
  const lines = gathering();
  const files = new Map<string, number>();
  let left: LawyersLeft | null = null;
  for await (const entry of entries) {
    if (left !== null) throw new Error("something follows the end of a lawyer's file");
    if (entry.is === "left") left = entry;
    else if (entry.is === "copy") {
      copies += 1;
      for (const full of lines.add(lineOf(entry))) yield await page({ is: "copies" }, full);
    } else {
      const { digest, bytes } = entry;
      if (files.has(digest)) throw new Error("a file is given twice for a lawyer's file");
      const pieces = gathering();
      let at = 0;
      const piece = (of: Uint8Array): Promise<Uint8Array> => {
        const head = { is: "file", digest, at } as const;
        at += of.length;
        return page(head, of);
      };
      for await (const some of bytes) for (const full of pieces.add(some)) yield await piece(full);
      const rest = pieces.rest();
      if (rest !== null) yield await piece(rest);
      files.set(digest, at);
    }
  }
  if (left === null) throw new Error("the entries of a lawyer's file have no end");
  const rest = lines.rest();
  if (rest !== null) yield await page({ is: "copies" }, rest);
  yield await page({
    is: "end",
    end: {
      pages: pages + 1,
      copies,
      files: [...files].map(([digest, size]) => ({ digest, size })),
      elsewhere: left.files,
      counts: left.counts,
    },
  });
  yield utf8(after);
}
