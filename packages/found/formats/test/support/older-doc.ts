// Writes Word files from before Word 6, for the tests: Word for Windows 1 and 2, Word for the Macintosh 3, 4 and 5, and
// Word for DOS and the first for the Macintosh. What each form holds is told in `src/doc/former.ts`. LibreOffice reads
// what this writes, and antiword and catdoc some of it: check a change against them. Deterministic.
import { cat } from "./files.ts";

type Bytes = Uint8Array | readonly number[];
export const latin = (s: string): Uint8Array => Uint8Array.from(s, (c) => c.charCodeAt(0));

/** Numbers in the order a file's machine writes them. */
export const order = (big: boolean) => {
  const u16 = (...all: readonly number[]): Uint8Array =>
    Uint8Array.from(all.flatMap((n) => (big ? [(n >> 8) & 255, n & 255] : [n & 255, (n >> 8) & 255])));
  const u32 = (...all: readonly number[]): Uint8Array =>
    cat(...all.map((n) => (big ? cat(u16(n >>> 16), u16(n)) : cat(u16(n), u16(n >>> 16)))));
  /** Flags given from a personal computer's lowest bit, which a Macintosh writes from its highest. */
  const flags = (n: number, bytes: number): Uint8Array => {
    const out = new Uint8Array(bytes);
    for (let i = 0; i < 8 * bytes; i++)
      if (((n >>> i) & 1) !== 0) out[i >> 3] = (out[i >> 3] ?? 0) | (big ? 0x80 >> (i & 7) : 1 << (i & 7));
    return out;
  };
  return { u16, u32, flags };
};

/** A run of one look; `look` is the record of it, empty for one like its style. */
export type RunGiven = { readonly text: string; readonly look?: Bytes };
/** A paragraph, its end's mark among its runs' text; `list` holds its changes, and `style` its style's number. */
export type ParagraphGiven = { readonly runs: readonly RunGiven[]; readonly style?: number; readonly list?: Bytes };

/** A paragraph of one plain run. */
export const p = (
  text: string,
  more: Omit<ParagraphGiven, "runs"> & { readonly look?: Bytes } = {},
): ParagraphGiven => ({
  runs: [{ text, ...(more.look === undefined ? {} : { look: more.look }) }],
  ...more,
});

export type StyleGiven = {
  readonly name?: string;
  readonly look?: Bytes;
  readonly list?: Bytes;
  readonly base?: number;
};
export type WordGiven = {
  readonly body: readonly ParagraphGiven[];
  readonly footnotes?: readonly ParagraphGiven[];
  readonly headers?: readonly ParagraphGiven[];
  readonly comments?: readonly ParagraphGiven[];
  /** The places of notes' and comments' marks in the body. */
  readonly footnoteMarks?: readonly number[];
  readonly commentMarks?: readonly number[];
  readonly initials?: readonly string[];
  readonly authors?: readonly string[];
  /** The changes of each section and where it ends; the last ends with the body. */
  readonly sections?: readonly { readonly to?: number; readonly list: Bytes }[];
  /** The styles by their numbers. */
  readonly styles?: ReadonlyMap<number, StyleGiven>;
  readonly bookmarks?: readonly { readonly name: string; readonly at: number }[];
  readonly associations?: readonly string[];
  readonly settings?: Bytes;
  readonly fonts?: readonly { readonly name: string; readonly charset: number }[];
  /** The text's pieces in its order, by where each is in what is written, with lists of changes that they name. */
  readonly pieces?: readonly { readonly from: number; readonly to: number; readonly change?: number }[];
  readonly lists?: readonly Bytes[];
  /** Bytes put after the text, by whose place a picture is found. */
  readonly after?: Uint8Array;
  readonly flags?: number;
  readonly language?: number;
  readonly mark?: number;
};
export type Kind = "windows1" | "windows2" | "macintosh3" | "macintosh4" | "macintosh5";

const lengthOf = (all: readonly ParagraphGiven[]): number =>
  all.reduce((n, one) => n + one.runs.reduce((m, r) => m + r.text.length, 0), 0);

/** Writes a file of Word for Windows 1 or 2, or for the Macintosh 3, 4 or 5. */
export function word(kind: Kind, given: WordGiven): Uint8Array {
  const big = kind.startsWith("macintosh");
  const small = kind === "macintosh3";
  const { u16, u32, flags } = order(big);
  const page = small ? 128 : 512;
  const textAt = small ? 0x100 : 0x180;
  const { body, footnotes = [], headers = [], comments = [] } = given;
  const all = [...body, ...footnotes, ...headers, ...comments];
  const text = latin(all.flatMap((one) => one.runs.map((r) => r.text)).join(""));

  const parts: Uint8Array[] = [new Uint8Array(textAt), text];
  let size = textAt + text.length;
  const put = (b: Uint8Array): number => {
    const at = size;
    parts.push(b);
    size += b.length;
    return at;
  };
  if (given.after !== undefined) put(given.after);
  const align = (): void => {
    if (size % page !== 0) put(new Uint8Array(page - (size % page)));
  };

  // ---- the pages of properties ----

  type Entry = { readonly from: number; readonly to: number; readonly record: Uint8Array | null };
  const pagesOf = (entries: readonly Entry[]): Uint8Array => {
    align();
    const firsts: number[] = [];
    const numbers: number[] = [];
    for (let i = 0; i < entries.length; ) {
      // Where a list begins is said in pairs of bytes, but for the small pages.
      const unit = small ? 1 : 2;
      const held: Entry[] = [];
      let used = 1;
      for (; i < entries.length; i++) {
        const one = entries[i] as Entry;
        const own = one.record === null ? 0 : Math.ceil((one.record.length + 1) / unit) * unit;
        if (4 * (held.length + 2) + held.length + 1 + used + own > page - unit) break;
        held.push(one);
        used += own;
      }
      const out = new Uint8Array(page);
      const count = held.length;
      out.set(u32(...held.map((e) => e.from), held.at(-1)?.to ?? 0));
      let end = page - unit;
      held.forEach(({ record }, k) => {
        if (record === null) return;
        end -= Math.ceil(record.length / unit) * unit;
        out.set(record, end);
        out[4 * (count + 1) + k] = end / unit;
      });
      out[page - 1] = count;
      firsts.push(held[0]?.from ?? 0);
      numbers.push(put(out) / page);
    }
    return cat(u32(...firsts, entries.at(-1)?.to ?? textAt), u16(...numbers));
  };
  const runs: Entry[] = [];
  const paragraphs: Entry[] = [];
  let at = textAt;
  for (const { runs: own, style = 0, list = [] } of all) {
    const from = at;
    for (const { text: words, look } of own) {
      const to = at + words.length;
      if (words !== "") runs.push({ from: at, to, record: look === undefined ? null : cat([look.length], look) });
      at = to;
    }
    // Its style's number, what Word knew of its lines, and its changes, as many bytes as its length says.
    const known = cat([style], new Uint8Array(small ? 2 : 6), list);
    const pairs = Math.ceil((known.length + 1) / 2);
    const record = small
      ? cat([known.length], known)
      : cat([pairs], known, new Uint8Array(2 * pairs - 1 - known.length));
    paragraphs.push({ from, to: at, record });
  }
  const runPages = pagesOf(runs);
  const paragraphPages = pagesOf(paragraphs);

  // ---- the tables ----

  const plex = (places: readonly number[], records: readonly Uint8Array[] = []): Uint8Array =>
    cat(u32(...places), ...records);
  const starts = (of: readonly ParagraphGiven[]): number[] => {
    let n = 0;
    return [0, ...of.map((one) => (n += lengthOf([one])))];
  };
  const words = (texts: readonly string[]): Uint8Array => {
    const b = cat(...texts.map((s) => cat([s.length], latin(s))));
    return cat(u16(b.length + 2), b);
  };
  const none = new Uint8Array(0);
  const end = lengthOf(body);
  const sections = given.sections ?? [];
  const sectionLists = sections.map(({ list }) => put(cat([list.length], list)));
  const styles = given.styles ?? new Map<number, StyleGiven>([[0, {}]]);
  const own = Math.max(0, ...[...styles.keys()].filter((n) => n > 221).map((n) => 256 - n));
  const slots = Array.from({ length: own + Math.max(0, ...[...styles.keys()].filter((n) => n < 222)) + 1 }, (_, i) =>
    styles.get((i - own) & 255),
  );
  const listed = (of: (s: StyleGiven, n: number) => Bytes): Uint8Array => {
    const b = cat(...slots.map((s, i) => (s === undefined ? [255] : cat([of(s, i).length], of(s, i)))));
    return cat(u16(b.length + 2), b);
  };
  const sheet = cat(
    u16(own),
    listed((s) => latin(s.name ?? "")),
    listed((s) => s.look ?? []),
    listed((s, i) => cat([(i - own) & 255], new Uint8Array(small ? 2 : 6), s.list ?? [])),
    u16(slots.length),
    ...slots.map((s, i) => [(i - own) & 255, s?.base ?? 222]),
  );
  const pieces =
    given.pieces === undefined
      ? none
      : (() => {
          let n = 0;
          const cps = [0, ...given.pieces.map((one) => (n += one.to - one.from))];
          const table = plex(
            cps,
            given.pieces.map(({ from, change }) =>
              cat(
                [0, 0],
                u32(textAt + from),
                change === undefined ? [0, 0] : big ? [0x80 | (change >> 8), change & 255] : u16((change << 1) | 1),
              ),
            ),
          );
          return cat(...(given.lists ?? []).map((b) => cat([1], u16(b.length), b)), [2], u16(table.length), table);
        })();
  const noted = (marks: readonly number[], record: (n: number) => Uint8Array): Uint8Array =>
    marks.length === 0
      ? none
      : plex(
          [...marks, end],
          marks.map((_, n) => record(n)),
        );
  const texts = (of: readonly ParagraphGiven[]): Uint8Array =>
    of.length === 0 ? none : plex([...starts(of), lengthOf(of) + 1]);
  const { bookmarks = [], fonts = [] } = given;
  const tables: Readonly<Record<string, Uint8Array>> = {
    styles: sheet,
    footnoteMarks: noted(given.footnoteMarks ?? [], () => u16(1)),
    footnoteTexts: texts(footnotes),
    commentMarks: noted(given.commentMarks ?? [], (n) => {
      const initials = latin(given.initials?.[n] ?? "");
      const record = new Uint8Array(20);
      record.set(cat([initials.length], initials));
      record.set(u16(n), 10);
      return record;
    }),
    commentTexts: texts(comments),
    sections:
      sections.length === 0
        ? none
        : plex(
            [0, ...sections.map((s) => s.to ?? end)],
            sectionLists.map((where) => cat([0, 0], u32(where))),
          ),
    headerTexts: texts(headers),
    runPages,
    paragraphPages,
    fonts:
      fonts.length === 0
        ? none
        : (() => {
            const b = cat(...fonts.map((f) => cat([f.name.length + 3, 0, f.charset], latin(f.name), [0])));
            return cat(u16(b.length + 2), b);
          })(),
    bookmarkNames: bookmarks.length === 0 ? none : words(bookmarks.map((b) => b.name)),
    bookmarkStarts:
      bookmarks.length === 0
        ? none
        : plex(
            [...bookmarks.map((b) => b.at), end],
            bookmarks.map((_, n) => u16(n)),
          ),
    settings: Uint8Array.from(given.settings ?? []),
    associations: given.associations === undefined ? none : words(given.associations),
    pieces,
    authors: given.authors === undefined ? none : cat(...given.authors.map((s) => cat([s.length], latin(s)))),
  };
  const NAMES: Readonly<Record<string, number>> = big
    ? {
        styles: 1,
        footnoteMarks: 2,
        footnoteTexts: 3,
        sections: 4,
        headerTexts: 8,
        runPages: 9,
        paragraphPages: 10,
        pieces: small ? 14 : 18,
      }
    : {
        ...{
          styles: 1,
          footnoteMarks: 2,
          footnoteTexts: 3,
          commentMarks: 4,
          commentTexts: 5,
          sections: 6,
          headerTexts: 11,
        },
        ...{ runPages: 12, paragraphPages: 13, fonts: 15, bookmarkNames: 21, bookmarkStarts: 22 },
        ...(kind === "windows1"
          ? { settings: 29, associations: 30, pieces: 31, authors: 34 }
          : { settings: 31, associations: 32, pieces: 33, authors: 36 }),
      };
  const listAt = small ? 0x1e : big ? 0x40 : 0x58;
  const head = new Uint8Array(textAt);
  for (const [name, n] of Object.entries(NAMES)) {
    const b = tables[name] ?? none;
    if (b.length > 0) head.set(cat(u32(put(b)), u16(b.length)), listAt + 6 * n);
  }

  // ---- the head ----

  const lengths = [body, footnotes, headers, [], comments].map(lengthOf);
  const [first, version] = {
    windows1: [0xa59b, 33],
    windows2: [0xa5db, 45],
    macintosh3: [0xfe34, 0],
    macintosh4: [0xfe37, 28],
    macintosh5: [0xfe37, 35],
  }[kind] as [number, number];
  head.set(u16(given.mark ?? first, version));
  if (small) {
    head.set(u32(textAt + text.length), 0x14);
    head.set(u32(0x100, ...lengths.slice(0, 3)), 0x78);
  } else if (big) {
    head.set(flags(given.flags ?? 0, 1), 0x0a);
    head.set(u32(textAt, textAt + text.length, size, 0, ...lengths.slice(0, 3)), 0x14);
  } else {
    head.set(u16(given.language ?? 0x409), 6);
    head.set(u16((given.flags ?? 0) | (given.pieces === undefined ? 0 : 4)), 0x0a);
    head.set(u32(textAt, textAt + text.length, size), 0x18);
    head.set(u32(...lengths), 0x34);
  }
  parts[0] = head;
  return cat(...parts);
}

/** A paragraph of Word for DOS: its text less the marks that end it, its runs' look and its own record. */
export type PagedGiven = { readonly runs: readonly RunGiven[]; readonly record?: Bytes };
export type PagesGiven = {
  readonly body: readonly PagedGiven[];
  readonly notes?: readonly { readonly mark: number; readonly text: readonly PagedGiven[] }[];
  readonly codePage?: number;
  readonly summary?: readonly string[];
  readonly status?: number;
};

/** Writes a file of Word for DOS, or of the first Word for the Macintosh. */
export function paged(of: "dos" | "macintosh1", given: PagesGiven): Uint8Array {
  const big = of === "macintosh1";
  const { u16, u32 } = order(big);
  const notes = given.notes ?? [];
  const all = [...given.body, ...notes.flatMap((n) => n.text)];
  const text = latin(all.flatMap((one) => one.runs.map((r) => r.text)).join(""));
  const sizeOf = (some: readonly PagedGiven[]): number =>
    some.reduce((n, one) => n + one.runs.reduce((m, r) => m + r.text.length, 0), 0);
  const parts: Uint8Array[] = [new Uint8Array(128), text];
  let size = 128 + text.length;
  const put = (b: Uint8Array): void => {
    const whole = new Uint8Array(Math.ceil(b.length / 128) * 128);
    whole.set(b);
    parts.push(whole);
    size += whole.length;
  };
  const pad = (128 - (size % 128)) % 128;
  parts.push(new Uint8Array(pad));
  size += pad;
  const pages = (entries: readonly { readonly to: number; readonly record: Bytes | undefined }[]): void => {
    let from = 128;
    for (let i = 0; i < entries.length; ) {
      const out = new Uint8Array(128);
      out.set(u32(from));
      let end = 127;
      let count = 0;
      for (; i < entries.length; i++, count++) {
        const { to, record } = entries[i] as (typeof entries)[number];
        const own = record === undefined ? 0 : record.length + 1;
        if (4 + 6 * (count + 1) > end - own) break;
        end -= own;
        if (record !== undefined) out.set(cat([record.length], record), end);
        out.set(cat(u32(to), u16(record === undefined ? 0xffff : end - 4)), 4 + 6 * count);
        from = to;
      }
      out[127] = count;
      put(out);
    }
  };
  let at = 128;
  pages(all.flatMap((one) => one.runs.map((r) => ({ to: (at += r.text.length), record: r.look }))));
  const paragraphsAt = size / 128;
  at = 128;
  pages(all.map((one) => ({ to: (at += sizeOf([one])), record: one.record })));
  const notesAt = size / 128;
  if (notes.length > 0) {
    let where = sizeOf(given.body);
    const entries = notes.flatMap((n) => {
      const own = where;
      where += sizeOf(n.text);
      return [n.mark, own];
    });
    put(cat(u16(notes.length + 1, notes.length + 1), u32(...entries, where, where)));
  }
  const after = size / 128;
  if (given.summary !== undefined) put(cat(new Uint8Array(20), ...given.summary.map((s) => cat(latin(s), [0]))));
  const last = size / 128;
  const head = new Uint8Array(128);
  head.set(big ? [0xfe, 0x32, 0, 0] : [0x31, 0xbe, 0, 0, 0, 0xab]);
  head.set(u32(128 + text.length), 14);
  head.set(u16(paragraphsAt, notesAt, after, after, after, given.summary === undefined ? last : after), 18);
  if (big) head.set(u32(text.length, text.length), 64);
  else {
    head.set(u16(last), 106);
    head.set([4, given.status ?? 0], 0x74);
    head.set(u16(given.codePage ?? 0), 126);
  }
  parts[0] = head;
  return cat(...parts);
}
