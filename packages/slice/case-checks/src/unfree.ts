// Which documents hold a text not known to be free to publish, that of a standard, whether or not the case names it. It
// is asked once, of every document a case states by whatever way that came into it, where it is said how each travels
// (`materials.ts`); and of each standard that is declared since. Where such a text lies, and by what it is known again
// in another file, its own document expunged or not, `substrate/norms` answers. A law or a policy that no leg names is
// no such text: it is a public body's own words, and a policy that is not public is to a case as one that isn't held.

import { heldDocument } from "@civicsmith/intake-review";
import { citedFacts, passageParts } from "@civicsmith/intake-text";
import { type Id, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { call } from "@civicsmith/kernel-ops";
import type { StandardAccess, Travels } from "@civicsmith/slice-case-facts";
import { type NormId, normOf, normsByDocument, type TextIn, type TextsRead } from "@civicsmith/substrate-norms";
import { readStandard, type StandardDetail } from "@civicsmith/substrate-standards";
import type { Making, Stated } from "./making.ts";
import type { Pins } from "./pins.ts";
import { HOW_TO_READ } from "./said.ts";
import type { State } from "./state.ts";

export type PassagesOnly = Extract<Travels, { readonly as: "passages_only" }>;

/** How a norm's text may be had, with a standard's detail; `null` where that can't be read. A law, a policy or an order
 *  is a public body's own words, and is free but where it is kept from the case's own project (`notPublic`). */
// canon:n8h7sd — Access is held with every standard: free, reading room, or paywalled
export async function accessOf(
  making: Making,
  { id, notPublic }: { readonly id: NormId; readonly notPublic: boolean },
): Promise<{ readonly access: StandardAccess; readonly detail: StandardDetail | null } | null> {
  const read = await call(making.state.given.ops, making.ctx, readStandard, { standard: id });
  if (!read.ok && read.code !== "not_a_standard") return null;
  if (!read.ok) return { access: notPublic ? "undetermined" : "free", detail: null };
  return { access: read.value.detail.access ?? "undetermined", detail: read.value.detail };
}
export const passagesOnly = (citedAs: string, access: PassagesOnly["access"]): PassagesOnly => ({
  as: "passages_only",
  citedAs,
  access,
  howToRead: HOW_TO_READ[access],
});

// ---- what tells of a text ----

/** What tells `substrate/norms` of a document's text: its digest over the letters and the numerals of what the document
 *  itself says, in one form and one case. So how a file breaks its lines and pages, and which marks it writes, tell no
 *  two copies of a text apart; and a picture's words are left out, since a member may have them read at any time. */
// canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
export const textsRead = ({ text, whole }: State["given"]): TextsRead => ({
  whole,
  readingOf: (document) => {
    const facts = citedFacts(text, document as Id<string>);
    return facts.ok ? facts.value.reading : null;
  },
  digestOf: (document) => {
    const parts = passageParts(text, whole(), document as Id<string>, WHOLE);
    if (!parts.ok) return null;
    let [digest, said]: [Sha256Hex | null, string] = [null, ""];
    // A long text is digested piece by piece, each of one length wherever the file ends its own.
    const take = (length: number) => {
      digest = sha256(`${digest ?? ""}${said.slice(0, length)}`);
      said = said.slice(length);
    };
    for (const { says, kind, text: words } of parts.value) {
      if (says !== "document" || kind === "picture-words") continue;
      said += words
        .normalize("NFKC")
        .replace(/[^\p{L}\p{M}\p{N}]/gu, "")
        .toLowerCase();
      while (said.length >= PIECE) take(PIECE);
    }
    if (said !== "") take(said.length);
    return digest;
  },
});
const WHOLE = { kind: "document", ref: "the whole document" } as const;
/** The characters of a text digested at once. */
const PIECE = 65_536;

// ---- the texts of the record that may not be free ----

/** How a standard's text may be had, and how it is cited. */
type Unfree = { readonly access: PassagesOnly["access"]; readonly citedAs: string | null };
const UNTOLD: Unfree = { access: "undetermined", citedAs: null };
/** What `substrate/norms` answers of each document or file asked of: the standards whose text it holds, or may, one
 *  since expunged from the record among them. */
const standardsIn = ({ given }: State, asked: readonly string[]) => {
  const held = normsByDocument(given.norms, given.whole(), asked);
  return (one: string): readonly TextIn[] => (held.get(one) ?? []).filter(({ kind }) => kind === "standard");
};
/** The archive that would travel with a document, `null` for none. */
const archiveOf = ({ travels }: Stated): Sha256Hex | null =>
  travels.as === "whole" && travels.is === "document" && travels.container?.travels ? travels.container.capture : null;

/** The texts that may not be free, of every standard held; and how the case's own documents are held to them. */
export class UnfreeTexts {
  readonly #making: Making;
  readonly #standardsIn: ReturnType<typeof standardsIn>;
  readonly #known = new Map<NormId, Unfree | null>();
  constructor(making: Making) {
    const asked = making.reach.materials.flatMap(({ material, behind }) => {
      const one = making.stated(material);
      return one === null ? [] : [material, one.own, ...behind, archiveOf(one) ?? []].flat();
    });
    [this.#making, this.#standardsIn] = [making, standardsIn(making.state, asked)];
  }

  /** How a document travels for a text it holds, or may hold, that is not known to be free, `null` where there is none.
   *  Where it isn't known that its text is that one, as of another edition at one address, it is cited as itself, and no
   *  more is said. */
  // canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
  // canon:8ghvb1 — Undetermined is a first-class answer
  async heldTo({ material, own, stated }: Stated): Promise<PassagesOnly | null> {
    const behind = this.#making.reach.materials.find((one) => one.material === material)?.behind ?? [];
    const texts = [
      ...[material, own].flatMap((one) => this.#standardsIn(one)),
      // What a document was cut or copied from tells of it only where the standard was declared from that itself.
      ...behind.flatMap((one) => this.#standardsIn(one).filter(({ by }) => by === "document")),
    ];
    const known: Unfree[] = [];
    for (const { id, by, stands } of texts) {
      const unfree = stands ? await this.#unfreeOf(id) : null;
      if (unfree !== null) known.push(by === "address" ? UNTOLD : unfree);
    }
    // Of several, one that says most of how the text may be had.
    const one =
      known.find(({ access }) => access !== "undetermined") ?? known.find((one) => one.citedAs !== null) ?? known[0];
    if (one === undefined) return null;
    return passagesOnly(one.citedAs ?? (await heldAs(this.#making, material))?.name ?? stated, one.access);
  }
  /** The archive that travels with a document, `null` for none, and for one that has a file in it that holds such a
   *  text, or may. */
  async archiveWith(document: Stated): Promise<Sha256Hex | null> {
    const archive = archiveOf(document);
    for (const { id, stands } of archive === null ? [] : this.#standardsIn(archive))
      if (stands && (await this.#unfreeOf(id)) !== null) return null;
    return archive;
  }

  /** What the text of a standard is held to, `null` where it is free. One whose access can't be read is held to as much
   *  as one that is sold. */
  // canon:8ghvb1 — Undetermined is a first-class answer
  async #unfreeOf(id: NormId): Promise<Unfree | null> {
    let one = this.#known.get(id);
    if (one === undefined) {
      const seen = normOf(this.#making.state.given.norms, this.#making.ctx, id);
      const access = (await accessOf(this.#making, { id, notPublic: true }))?.access ?? "undetermined";
      one = !seen.ok ? UNTOLD : access === "free" ? null : { access, citedAs: seen.value.citation };
      this.#known.set(id, one);
    }
    return one;
  }
}
/** A document as the owner sees it held; `null` for one they may not see. */
async function heldAs({ state, ctx }: Making, document: string) {
  const read = await call(state.given.ops, ctx, heldDocument, { document });
  return read.ok ? read.value : null;
}

/** Whether a norm declared since a case was prepared bears on how a document of it travels, or an archive that travels
 *  with one: it is a standard, and its text lies in it, or may. That may be free no more, or free now; and one that a
 *  later norm answers for since bore on it all the same. `null` where it can't be told. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export function bearsOnText(state: State, id: NormId, { materials }: Pins): boolean | null {
  const norm = normOf(state.given.norms, state.given.whole(), id);
  if (!norm.ok) return null;
  if (norm.value.kind !== "standard" || norm.value.held.state !== "text") return false;
  const asked = materials.flatMap(({ material, own, behind }) => (own === null ? [] : [material, own, ...behind]));
  const standards = standardsIn(state, asked);
  return asked.some((one) => standards(one).some((standard) => standard.id === id));
}
