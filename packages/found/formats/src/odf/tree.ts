// An OpenDocument part's markup as its readers are told it: each element by its name under the conventional prefix of
// its namespace, whatever prefix the file bound, and every element that opened closed, in order, whatever the file left
// open or crossed.

import { readBounds } from "@civicsmith/found-runtime-limits";
import type { Gathered } from "../office/parts.ts";
import type { Attributes, PartReader } from "../office/scan.ts";

/** What a reader of a part is told: an element opened, by its name (`text:p`; empty for one of a namespace no reader
 * here knows), the same element closed, and character data. Every `open` is followed by its own `close`. */
export interface TreeReader {
  open(name: string, attrs: Attributes): void;
  close(name: string): void;
  text(text: string): void;
}

const OASIS = "urn:oasis:names:tc:opendocument:xmlns:";
/** The conventional prefix of each namespace whose elements a reader here knows. */
export const PREFIXES: ReadonlyMap<string, string> = new Map([
  [`${OASIS}office:1.0`, "office"],
  [`${OASIS}text:1.0`, "text"],
  [`${OASIS}table:1.0`, "table"],
  [`${OASIS}drawing:1.0`, "draw"],
  [`${OASIS}presentation:1.0`, "presentation"],
  [`${OASIS}style:1.0`, "style"],
  [`${OASIS}script:1.0`, "script"],
  [`${OASIS}form:1.0`, "form"],
  [`${OASIS}chart:1.0`, "chart"],
  [`${OASIS}meta:1.0`, "meta"],
  [`${OASIS}manifest:1.0`, "manifest"],
  [`${OASIS}svg-compatible:1.0`, "svg"],
  ["http://purl.org/dc/elements/1.1/", "dc"],
  // LibreOffice writes a slide's comment and what a standard version did not yet have under names of its own.
  ["http://openoffice.org/2009/office", "office"],
  ["urn:org:documentfoundation:names:experimental:office:xmlns:loext:1.0", "loext"],
]);
const CONVENTIONAL: ReadonlySet<string> = new Set(PREFIXES.values());

/** A scanner's reader that tells `reader` a part's tree. `end` closes what the part left open. What a hostile part could
 * make it hold, a nesting ever deeper and prefixes without number, is counted in `gathered`. */
export class Tree implements PartReader {
  /** Whether an element never closed: the part ended in it, or an element around it closed first. */
  unclosed = false;
  private readonly reader: TreeReader;
  private readonly gathered: Gathered;
  // The conventional prefix of each prefix the part uses, empty for a namespace not known.
  private readonly prefixes = new Map<string, string>();
  private readonly standing: { readonly local: string; readonly name: string }[] = [];
  private readonly count = new Map<string, number>();
  private deepest = 0;
  private prefixChars = 0;
  constructor(reader: TreeReader, gathered: Gathered) {
    this.reader = reader;
    this.gathered = gathered;
  }

  open(local: string, attrs: Attributes, empty: boolean): void {
    const colon = attrs.element.lastIndexOf(":");
    const prefix = this.prefixOf(colon < 0 ? "" : attrs.element.slice(0, colon), attrs);
    const name = prefix === "" ? "" : `${prefix}:${local}`;
    this.reader.open(name, attrs);
    if (empty) {
      this.reader.close(name);
      return;
    }
    this.standing.push({ local, name });
    this.count.set(local, (this.count.get(local) ?? 0) + 1);
    if (this.standing.length > this.deepest) {
      this.deepest = this.standing.length;
      this.gathered.stands(2, 0);
    }
  }

  close(local: string): void {
    // A close that ends nothing is none; one that ends an element further out ends what stands in it too.
    if (!this.count.has(local)) return;
    while (this.pop() !== local) this.unclosed = true;
  }

  text(text: string): void {
    this.reader.text(text);
  }

  end(): void {
    if (this.standing.length > 0) this.unclosed = true;
    while (this.standing.length > 0) this.pop();
  }

  // The prefixes a program uses fit in one tag; the characters of those past that are counted.
  private keeps(prefix: string): void {
    this.gathered.object();
    this.prefixChars += prefix.length;
    if (this.prefixChars > readBounds.xml.tag.standard) this.gathered.text(prefix.length);
  }

  private pop(): string | null {
    const top = this.standing.pop();
    if (top === undefined) return null;
    const left = (this.count.get(top.local) ?? 1) - 1;
    if (left > 0) this.count.set(top.local, left);
    else this.count.delete(top.local);
    this.reader.close(top.name);
    return top.local;
  }

  // Programs declare every prefix on the root. So declarations are read there and on an element whose prefix is not
  // known yet, and a prefix declared nowhere means what it does by convention.
  private prefixOf(prefix: string, attrs: Attributes): string {
    if (this.prefixes.size === 0 || !this.prefixes.has(prefix)) {
      for (const { name, value } of attrs.all()) {
        const bound = name === "xmlns" ? "" : name.startsWith("xmlns:") ? name.slice(6) : null;
        if (bound === null || this.prefixes.has(bound)) continue;
        this.prefixes.set(bound, PREFIXES.get(value) ?? "");
        this.keeps(bound);
      }
      if (!this.prefixes.has(prefix)) {
        this.prefixes.set(prefix, CONVENTIONAL.has(prefix) ? prefix : "");
        this.keeps(prefix);
      }
    }
    return this.prefixes.get(prefix) ?? "";
  }
}
