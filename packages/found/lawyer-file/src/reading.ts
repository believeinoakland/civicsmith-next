// A file read from its sealed pages: opened, held to its last page, and each thing in it known for what it is before any
// is shown. Nothing of it is trusted for having opened (the contract's rule: what the file doesn't prove).
import type { LawyersAbout, LawyersDoneBy, LawyersFileNamed, LawyersLeft } from "../contract.ts";
import { boundOf, bytesOf, type CopyLine, type End, FORM, NEWLINE, writingOf } from "./form.ts";
import { digestOf, type Opener, opensPage } from "./opening.ts";

// ---- what JSON holds ----

type Fields = { readonly [name: string]: unknown };

/** What was read isn't of the form. */
class Unlike extends Error {}

function fields(value: unknown): Fields {
  if (typeof value !== "object" || value === null || Array.isArray(value)) throw new Unlike();
  return value as Fields;
}

function list<T>(value: unknown, each: (one: unknown) => T): readonly T[] {
  if (!Array.isArray(value)) throw new Unlike();
  return value.map(each);
}

function text(value: unknown): string {
  if (typeof value !== "string") throw new Unlike();
  return value;
}

/** A count, a size or a number in an order. */
function count(value: unknown): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) throw new Unlike();
  return value;
}

function yes(value: unknown): boolean {
  if (typeof value !== "boolean") throw new Unlike();
  return value;
}

/** A day that there is. */
function day(value: unknown): string {
  const read = text(value);
  const at = new Date(`${read}T00:00:00Z`);
  if (Number.isNaN(at.getTime()) || at.toISOString().slice(0, 10) !== read) throw new Unlike();
  return read;
}

const orNull = <T>(value: unknown, read: (one: unknown) => T): T | null => (value === null ? null : read(value));

function doneBy(value: unknown): LawyersDoneBy {
  const { by, on } = fields(value);
  return { by: text(by), on: day(on) };
}

function aboutOf(value: unknown): LawyersAbout {
  const read = fields(value);
  const every = {
    team: text(read.team),
    zone: text(read.zone),
    parts: count(read.parts),
    making: text(read.making),
    dispute: orNull(read.dispute, text),
  };
  if (read.of === "member") return { ...every, of: read.of, made: doneBy(read.made) };
  if (read.of !== "hold") throw new Unlike();
  return {
    ...every,
    of: read.of,
    placed: day(read.placed),
    from: day(read.from),
    reason: orNull(read.reason, text),
    asked: doneBy(read.asked),
    agreed: doneBy(read.agreed),
  };
}

function copyOf(value: unknown): CopyLine {
  const read = fields(value);
  return {
    day: orNull(read.day, day),
    table: text(read.table),
    row: list(read.row, (one) => {
      const [column, held] = list(one, (part) => part);
      return [text(column), orNull(held, text)];
    }),
    files: list(read.files, (one) => ({ digest: text(fields(one).digest), name: text(fields(one).name) })),
  };
}

function elsewhereOf(value: unknown): LawyersLeft["files"][number] {
  const { digest, why, size, part } = fields(value);
  if (why === "too_large") return { digest: text(digest), why, size: count(size) };
  if (why === "other_part") return { digest: text(digest), why, part: count(part) };
  throw new Unlike();
}

function endOf(value: unknown): End {
  const read = fields(value);
  return {
    pages: count(read.pages),
    copies: count(read.copies),
    held: list(read.held, (one) => ({ digest: orNull(fields(one).digest, text), size: count(fields(one).size) })),
    elsewhere: list(read.elsewhere, elsewhereOf),
    counts: orNull(read.counts, (one) => {
      const { stayedOut, giverUnknown, unread } = fields(one);
      return { stayedOut: count(stayedOut), giverUnknown: count(giverUnknown), unread: yes(unread) };
    }),
  };
}

// ---- a page ----

/** A page's first line, and the bytes after it. */
function halves(page: Uint8Array): { readonly head: Fields; readonly bytes: Uint8Array } {
  const at = page.indexOf(NEWLINE);
  if (at < 0) throw new Unlike();
  return { head: fields(JSON.parse(new TextDecoder().decode(page.subarray(0, at)))), bytes: page.subarray(at + 1) };
}

/** Reads lines that are cut into pieces anywhere, each once it is whole. */
function lineReader(read: (line: string) => void) {
  const decoder = new TextDecoder();
  let begun = "";
  return {
    add: (bytes: Uint8Array): void => {
      const lines = (begun + decoder.decode(bytes, { stream: true })).split("\n");
      begun = lines.pop() ?? "";
      for (const line of lines) read(line);
    },
    isWhole: (): boolean => begun === "" && decoder.decode() === "",
  };
}

/** Takes what pages hold from its beginning on, so many bytes at a time, in pieces; `null` where there are fewer. It lets
 *  go of each page that it has passed. */
function takerOf(held: Uint8Array[]) {
  let at = 0;
  return (size: number): readonly Uint8Array[] | null => {
    const pieces: Uint8Array[] = [];
    for (let due = size; due > 0; ) {
      const piece = held[0]?.subarray(at, at + due);
      if (piece === undefined) return null;
      if (piece.length === 0) {
        held.shift();
        at = 0;
        continue;
      }
      pieces.push(piece);
      at += piece.length;
      due -= piece.length;
    }
    return pieces;
  };
}

// ---- the file ----

/** What stands in the open, or `null` where that isn't of the form. */
export function namedIn(open: string): LawyersFileNamed | null {
  try {
    const { form, taking, part } = fields(JSON.parse(open));
    return form === FORM ? { taking: text(taking), part: count(part) } : null;
  } catch {
    return null;
  }
}

/** The sealed pages as they stand in the file, each in base64, fetched one at a time. */
export type SealedPages = { readonly count: number; readonly page: (n: number) => string };

/** A file opened, and found whole. `files` has the bytes of each that is in it, in pieces, by its digest, and `damaged`
 *  the digests of those whose bytes are others. */
export type Opened = {
  readonly part: number;
  readonly about: LawyersAbout;
  readonly copies: readonly CopyLine[];
  readonly files: ReadonlyMap<string, readonly Uint8Array[]>;
  readonly damaged: ReadonlySet<string>;
  readonly end: End;
};

/** Why nothing is shown: the first page didn't open, which is the passphrase's or the file's fault and can't be told
 *  apart, or something after it isn't as it was written. */
export type Failed = "passphrase" | "not_whole";

/** Opens the pages and reads them. `rest` is waited for after each, so that the browser stays awake. */
export async function openedFile(
  named: LawyersFileNamed,
  sealed: SealedPages,
  opener: Opener,
  rest: () => Promise<void>,
): Promise<Opened | Failed> {
  let about: LawyersAbout | null = null;
  let end: End | null = null;
  let writing = "";
  const copies: CopyLine[] = [];
  const lines = lineReader((line) => void copies.push(copyOf(JSON.parse(line))));
  const held: Uint8Array[] = [];
  try {
    for (let n = 1; n <= sealed.count; n++) {
      const locked = bytesOf(sealed.page(n));
      if (n === 1) writing = writingOf(locked);
      const page = opensPage(opener, boundOf(named, n, writing), locked);
      if (page === null) return n === 1 ? "passphrase" : "not_whole";
      const { head, bytes } = halves(page);
      if ((head.is === "about") !== (n === 1) || (head.is === "end") !== (n === sealed.count)) return "not_whole";
      if (head.is === "about") about = aboutOf(head.about);
      else if (head.is === "end") end = endOf(head.end);
      else if (head.is === "held") held.push(bytes);
      else return "not_whole";
      await rest();
    }
    if (about === null || end === null || end.pages !== sealed.count) return "not_whole";
    const taken = takerOf(held);
    const files = new Map<string, readonly Uint8Array[]>();
    const damaged = new Set<string>();
    for (const { digest, size } of end.held) {
      const pieces = taken(size);
      if (pieces === null) return "not_whole";
      if (digest === null)
        for (const piece of pieces) {
          lines.add(piece);
          await rest();
        }
      else if (files.has(digest)) return "not_whole";
      else {
        // Every page has opened in its place by now, so that other bytes than the digest's were given to the writer.
        files.set(digest, pieces);
        if (digestOf(pieces) !== digest) damaged.add(digest);
      }
      await rest();
    }
    if (!lines.isWhole() || copies.length !== end.copies) return "not_whole";
    return { part: named.part, about, copies, files, damaged, end };
  } catch (failure) {
    // The last is what text that isn't base64 is met with.
    if (failure instanceof Unlike || failure instanceof SyntaxError || failure instanceof DOMException)
      return "not_whole";
    throw failure;
  }
}
