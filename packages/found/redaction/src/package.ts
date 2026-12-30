// An office or OpenDocument package held for editing. A part is unpacked and its markup scanned when it is come to, and
// let go of when the room is wanted for something else; of the package only what was changed is held for good, packed as
// it will be written. So a small file whose parts unpack to much never stands in the memory whole.

import {
  type Container,
  crc32,
  decodeText,
  type PartRefusal,
  readContainer,
  readPart,
} from "@civicsmith/found-formats-container";
import { boundOf } from "@civicsmith/found-runtime-limits";
import { concat, pack, unpack, utf8Pieces } from "./platform.ts";
import { type Room, unproven, unreadable } from "./refusal.ts";
import { Edits, type Markup, scan, weightOf } from "./xml.ts";
import { type Member, writeZip } from "./zip.ts";

/** The office formats copied. */
export type OfficeFormat = "docx" | "xlsx" | "pptx" | "odt" | "ods" | "odp";

const XML_PART = /(?:\.xml|\.rels|\.vml|\.svg|\.rdf)$/i;
const isXml = (name: string): boolean => XML_PART.test(name);

const refusalOf = (r: PartRefusal) =>
  unreadable(
    r.code === "member-encrypted"
      ? "encrypted"
      : r.code === "over-limit" || r.code === "over-inline-bound"
        ? "too_large"
        : "damaged",
  );

type Entry = Container["entries"][number];

/** A part: how the file has it, or what was made of it since. */
interface Part {
  readonly entry: Entry;
  readonly stored: boolean;
  made: Omit<Member, "name"> | null;
}

/** A markup held, and by how many it is being read. */
interface Held {
  readonly markup: Markup;
  readonly weight: number;
  readers: number;
}

/** What a part costs to hold in name alone, in bytes about. */
const PART_WEIGHT = 400;

/** The first byte of a letter past U+00FF in UTF-8, or a greater one. */
const WIDE_FROM = 0xc4;
function isWide(bytes: Uint8Array): boolean {
  for (let i = 0; i < bytes.length; i++) if (bytes[i]! >= WIDE_FROM) return true;
  return false;
}

/** A package's parts by name, in the file's order. */
export class Parts {
  /** What all that is held of the file is taken from. */
  readonly room: Room;
  /** Told of a part's name and markup before the part is first changed, with which of its elements go whole. */
  onChange: ((name: string, m: Markup, lost: ReadonlySet<number>) => void) | null = null;
  private readonly bytes: Uint8Array;
  private readonly container: Container;
  private parts = new Map<string, Part>();
  private readonly held = new Map<string, Held>();

  /** The parts of the package in `bytes`, or a refusal. */
  constructor(bytes: Uint8Array, room: Room) {
    const container = readContainer(bytes);
    if (!container.ok) throw unreadable(container.code === "over-limit" ? "too_large" : "damaged");
    if (container.byName.size !== container.count) throw unreadable("damaged");
    room.take(PART_WEIGHT * container.count);
    room.sparedBy((weight) => this.release(weight));
    this.bytes = bytes;
    this.container = container;
    this.room = room;
    for (const entry of container.entries)
      if (!entry.name.endsWith("/")) this.parts.set(entry.name, { entry, stored: entry.method === 0, made: null });
  }

  /** The parts' names as they are now, in order. */
  names(): string[] {
    return [...this.parts.keys()];
  }

  has(name: string): boolean {
    return this.parts.has(name);
  }

  /** How many bytes a part has. */
  size(name: string): number {
    const part = this.parts.get(name);
    return part?.made?.size ?? part?.entry.uncompressedSize ?? 0;
  }

  /** Whether a part is there and is markup. */
  isMarkup(name: string): boolean {
    return isXml(name) && this.size(name) > 0;
  }

  /** Whether a part is no longer as the file has it. */
  isChanged(name: string): boolean {
    return this.parts.get(name)?.made != null;
  }

  /** Lets go of markups nobody is reading, the longest unread first, until `weight` fits; of all of them with none. */
  release(weight: number = Number.POSITIVE_INFINITY): void {
    for (const [name, one] of this.held) {
      if (this.room.fits(weight)) return;
      if (one.readers === 0) this.drop(name);
    }
  }

  private drop(name: string): void {
    const one = this.held.get(name);
    if (!one) return;
    this.held.delete(name);
    // One that is being read is weighed until it is let go of (`read`).
    if (one.readers === 0) this.room.give(one.weight);
  }

  /** Gives `use` a part's bytes, held no longer than it runs. */
  async withBytes<T>(name: string, use: (bytes: Uint8Array) => T | Promise<T>): Promise<T> {
    const size = this.size(name);
    this.room.take(size);
    const out = await use(await this.unpacked(name));
    this.room.give(size);
    return out;
  }

  private async unpacked(name: string): Promise<Uint8Array> {
    const { made } = this.parts.get(name)!;
    if (made) return made.stored ? made.data : unpack(made);
    const read = await readPart(this.bytes, this.container, this.parts.get(name)!.entry.name);
    if (!read.ok) throw refusalOf(read);
    return read.bytes;
  }

  /** Gives `use` a part's markup, held at least while it runs and never to be kept past that, and answers what it does;
   *  `undefined` where the part is not there or is no markup. */
  async read<T>(name: string, use: (m: Markup) => T | Promise<T>): Promise<T | undefined> {
    if (!this.isMarkup(name)) return undefined;
    const one = this.held.get(name) ?? (await this.scanned(name));
    // Set anew, so that the one read last is let go of last.
    this.held.delete(name);
    this.held.set(name, one);
    one.readers++;
    try {
      return await use(one.markup);
    } finally {
      one.readers--;
      if (one.readers === 0 && this.held.get(name) !== one) this.room.give(one.weight);
    }
  }

  private async scanned(name: string): Promise<Held> {
    // A part of the copy that can't be read is no fault of the file's.
    const damaged = () => (this.isChanged(name) ? unproven("copy_differs") : unreadable("damaged"));
    const source = await this.withBytes(name, (bytes) => {
      // Counted before there is one: at most two bytes for each of its own, and one where no letter asks for more.
      const most = (isWide(bytes) ? 2 : 1) * bytes.length;
      this.room.take(most);
      const text = decodeText(bytes, { kind: "xml" });
      if (!text.ok || text.replaced > 0) throw damaged();
      this.room.give(most - weightOf(text.text));
      return text.text;
    });
    const markup = scan(source.replace(/^\ufeff/, ""), "xml", this.room);
    if (!markup) throw damaged();
    return { markup, weight: weightOf(source) + markup.weight, readers: 0 };
  }

  /** An empty list of replacements, whose weight is counted with all else that is held. */
  edits(): Edits {
    return new Edits(this.room);
  }

  /** Writes a part anew in UTF-8, from its markup `m` with the replacements made or as the text given; `lost` are the
   *  elements that these take out whole with words that a reader was told of. */
  async write(name: string, m: Markup, change: Edits | string, lost: ReadonlySet<number> = new Set()): Promise<void> {
    const part = this.parts.get(name)!;
    if (!part.made) this.onChange?.(name, m, lost);
    await this.set(name, await this.madeOf(part.stored, m, change));
    if (change instanceof Edits) change.done();
    this.drop(name);
  }

  // What a part would be with the replacements made.
  private madeOf(stored: boolean, m: Markup, change: Edits | string): Promise<Omit<Member, "name">> {
    return packed(stored, utf8Pieces(saysUtf8(change instanceof Edits ? change.pieces(m.source) : [change])));
  }

  /** Puts `bytes` in the place of a part's own. */
  async put(name: string, bytes: Uint8Array): Promise<void> {
    await this.set(name, await packed(this.parts.get(name)!.stored, [bytes]));
    this.drop(name);
  }

  private async set(name: string, made: Omit<Member, "name">): Promise<void> {
    const part = this.parts.get(name)!;
    this.room.take(made.data.length);
    if (part.made) this.room.give(part.made.data.length);
    part.made = made;
  }

  delete(name: string): boolean {
    this.drop(name);
    return this.parts.delete(name);
  }

  /** Gives each part that `to` names its new name, in its place. */
  rename(to: ReadonlyMap<string, string>): void {
    for (const name of to.keys()) this.drop(name);
    this.parts = new Map([...this.parts].map(([name, part]) => [to.get(name) ?? name, part]));
  }

  /** The part as it stands now, with the replacements made that a reading is to be tried with, which change nothing of
   *  it: its bytes are the file's own where there are none. */
  async tried(name: string, m: Markup | null, edits: Edits): Promise<Member> {
    const { entry, stored, made } = this.parts.get(name)!;
    if (m && edits.any) return { name, ...(await this.madeOf(stored, m, edits)) };
    if (made) return { name, ...made };
    const at = entry.localHeaderOffset;
    const from =
      at + 30 + this.bytes[at + 26]! + 256 * this.bytes[at + 27]! + this.bytes[at + 28]! + 256 * this.bytes[at + 29]!;
    const data = this.bytes.subarray(from, from + entry.compressedSize);
    return { name, data, crc: entry.crc32, size: entry.uncompressedSize, stored };
  }

  /** The ZIP of the parts, each packed here, so that nothing but what it says is taken from the file. */
  async zip(): Promise<Uint8Array> {
    this.release();
    const members: Member[] = [];
    for (const [name, { stored, made }] of this.parts)
      members.push({ name, ...(made ?? (await this.withBytes(name, (bytes) => packed(stored, [bytes])))) });
    return writeZip(members);
  }
}

async function packed(stored: boolean, pieces: Iterable<Uint8Array>): Promise<Omit<Member, "name">> {
  if (!stored) return { ...(await pack(pieces)), stored };
  const data = concat([...pieces]);
  return { data, crc: crc32(data), size: data.length, stored };
}

/** The most bytes the parts of a package may unpack to together: each is gone through several times. */
export const UNPACKED_MOST = boundOf("document", "part_bytes") * 2;

/** A part's text, given in pieces, with its declaration saying it is UTF-8, which every part is written in. The
 *  declaration is never changed, so it stands whole in the first. */
function* saysUtf8(pieces: Iterable<string>): Generator<string> {
  let isFirst = true;
  for (const piece of pieces) {
    yield isFirst ? piece.replace(/^(<\?xml\b[^>]*?\sencoding\s*=\s*)(["'])[^"']*\2/, "$1$2UTF-8$2") : piece;
    isFirst = false;
  }
}
