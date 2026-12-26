// Which documents hold a text not known to be free to publish, a standard that is sold or a policy kept inside the team,
// whether or not the case names it. It is asked once, of every document a case states by whatever way that came into it,
// where it is said how each travels (`materials.ts`); and of each norm that is declared or released since.

import { heldDocument } from "@civicsmith/intake-review";
import { citedFacts } from "@civicsmith/intake-text";
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import { call } from "@civicsmith/kernel-ops";
import { type Receipt, receiptsOf } from "@civicsmith/kernel-provenance";
import type { StandardAccess, Travels } from "@civicsmith/slice-case-facts";
import { type NormId, normDocuments, normOf, normsByDocument } from "@civicsmith/substrate-norms";
import { readStandard, type StandardDetail } from "@civicsmith/substrate-standards";
import type { Making, Stated } from "./making.ts";
import type { Pins } from "./pins.ts";
import { HOW_TO_READ } from "./said.ts";
import type { State } from "./state.ts";
import { isObject } from "./values.ts";

export type PassagesOnly = Extract<Travels, { readonly as: "passages_only" }>;
type NormTold = { readonly id: NormId; readonly kind: string; readonly notPublic: boolean };

/** How a norm's text may be had, with a standard's detail; `null` where that can't be read. A law, a policy or an order
 *  is a public body's own words, and is free but where the team itself keeps it from being public. */
// canon:n8h7sd — Access is held with every standard: free, reading room, or paywalled
export async function accessOf(
  making: Making,
  { id, notPublic }: Pick<NormTold, "id" | "notPublic">,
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

// ---- whether two files hold one text ----

/** Where a file came from: `made`, itself and each original that it is a redacted copy of; `within`, the archives that
 *  any of these was cut from; and `at`, the addresses they are of. */
type Came = { readonly [Of in "made" | "within" | "at"]: ReadonlySet<string> };
function cameOf({ given }: State, capture: Sha256Hex): Came {
  const [made, within, at] = [new Set<string>(), new Set<string>(), new Set<string>()];
  const from: string[] = [capture];
  for (let one = from.pop(); one !== undefined; one = from.pop()) {
    if (made.has(one)) continue;
    made.add(one);
    for (const receipt of receiptsOf(given.provenance, given.whole(), one as Sha256Hex)) {
      const address = addressOf(receipt);
      if (address !== null) at.add(address);
      for (const { evidence } of receipt.hops) {
        const { container, original } = factsOf(evidence);
        if (typeof container === "string") within.add(container);
        if (typeof original === "string") from.push(original);
      }
    }
  }
  return { made, within, at };
}
function factsOf(evidence: string): Readonly<Record<string, unknown>> {
  try {
    const facts: unknown = JSON.parse(evidence);
    return isObject(facts) ? facts : {};
  } catch {
    return {};
  }
}
/** The address a file was found at. One cut back names no one document, and nor does that of another team's case or of
 *  a register, which every file of it has. */
function addressOf({ hops, route, addressCut }: Receipt): string | null {
  const locator = hops[0]?.asserts.locator;
  if (addressCut || route === "imported" || route === "register_part") return null;
  return locator?.locator === "address" ? locator.address : null;
}
const meet = (a: ReadonlySet<string>, b: ReadonlySet<string>): boolean => [...a].some((one) => b.has(one));
/** Whether a file holds the text that another does: the same bytes; a redacted copy of it, its original, or another
 *  copy of that one; an archive that has it, or a file of one; or what was served at the same address, an earlier or a
 *  later capture, since nobody has said that its text is another. */
// canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
// canon:8ghvb1 — Undetermined is a first-class answer
const holdsTextOf = (one: Came, other: Came): boolean =>
  meet(one.made, other.made) || meet(one.made, other.within) || meet(one.within, other.made) || meet(one.at, other.at);

/** The capture of a document as whatever cites a passage of it is judged by; `null` while none of its text is read. */
function captureRead({ given }: State, document: string): Sha256Hex | null {
  const facts = citedFacts(given.text, document as Id<string>);
  return facts.ok ? facts.value.capture : null;
}

// ---- the texts of the record that may not be free ----

/** One such text: the document it lies in, where that came from, `null` where it can't be told, and whose it is. */
type Text = { readonly document: string; readonly came: Came | null; readonly norm: NormTold };
/** How a norm's text may be had, and how it is cited, `null` for one out of the owner's sight. */
type Unfree = { readonly access: PassagesOnly["access"]; readonly citedAs: string | null };

/** The texts that may not be free, of every standard and of every norm that is not public, whoever may see it; and how
 *  the case's own documents are held to them. */
export class UnfreeTexts {
  readonly #making: Making;
  readonly #texts: readonly Text[];
  readonly #known = new Map<NormId, Unfree | null>();
  private constructor(making: Making, texts: readonly Text[]) {
    [this.#making, this.#texts] = [making, texts];
  }
  static async of(making: Making): Promise<UnfreeTexts> {
    const { state } = making;
    const texts: Text[] = [];
    for (const [document, norms] of normsByDocument(state.given.norms, state.given.whole())) {
      const unfree = norms.filter(isUnfree);
      if (unfree.length === 0) continue;
      const capture =
        making.stated(document)?.own ??
        captureRead(state, document) ??
        ((await heldAs(making, document))?.capture as Sha256Hex | null | undefined) ??
        null;
      const came = capture === null ? null : cameOf(state, capture);
      texts.push(...unfree.map((norm) => ({ document, came, norm })));
    }
    return new UnfreeTexts(making, texts);
  }

  /** How a document travels for a text it holds that is not known to be free, `null` where it holds none. */
  async heldTo({ material, own, stated }: Stated): Promise<PassagesOnly | null> {
    if (this.#texts.length === 0) return null;
    const came = cameOf(this.#making.state, own);
    const behind: readonly string[] =
      this.#making.reach.materials.find((one) => one.material === material)?.behind ?? [];
    const one = await this.#oneOf(
      (text) =>
        text.document === material ||
        behind.includes(text.document) ||
        (text.came !== null && holdsTextOf(came, text.came)),
    );
    if (one === null) return null;
    // Of a norm out of the owner's sight nothing is said, so the document is cited as itself.
    const citedAs = one.citedAs ?? (await heldAs(this.#making, material))?.name ?? stated;
    return passagesOnly(citedAs, one.access);
  }
  /** Whether an archive has a file in it that holds such a text. */
  isWithin = async (archive: Sha256Hex): Promise<boolean> =>
    (await this.#oneOf(({ came }) => came?.within.has(archive) === true)) !== null;

  /** Of the texts that are such, one that says most of how it may be had. */
  async #oneOf(is: (text: Text) => boolean): Promise<Unfree | null> {
    const all: Unfree[] = [];
    for (const { norm } of this.#texts.filter(is)) {
      const known = this.#known.get(norm.id);
      const one = known === undefined ? await this.#ofNorm(norm) : known;
      this.#known.set(norm.id, one);
      if (one !== null) all.push(one);
    }
    return (
      all.find(({ access }) => access !== "undetermined") ?? all.find((one) => one.citedAs !== null) ?? all[0] ?? null
    );
  }
  /** What a norm's text is held to; `null` for one that is free. One out of the owner's sight, or whose access can't be
   *  read, is held to as much as one that is sold. */
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  // canon:8ghvb1 — Undetermined is a first-class answer
  async #ofNorm(norm: NormTold): Promise<Unfree | null> {
    const { state, ctx } = this.#making;
    const seen = normOf(state.given.norms, ctx, norm.id);
    if (!seen.ok) return { access: "undetermined", citedAs: null };
    const access = (await accessOf(this.#making, norm))?.access ?? "undetermined";
    return access === "free" ? null : { access, citedAs: seen.value.citation };
  }
}
/** A document as the owner sees it held; `null` for one they may not see. */
async function heldAs({ state, ctx }: Making, document: string) {
  const read = await call(state.given.ops, ctx, heldDocument, { document });
  return read.ok ? read.value : null;
}
/** Whether a norm's text may be one not free: how a text may be had is held of a standard alone. */
// canon:n8h7sd — Access is held with every standard: free, reading room, or paywalled
const isUnfree = ({ kind, notPublic }: Pick<NormTold, "kind" | "notPublic">): boolean =>
  kind === "standard" || notPublic;

/** Whether a norm declared or released since a case was prepared bears on how a document of it travels, or an archive
 *  that travels with one: its text lies in it, and that may be free no more, or free now. `null` where that can't be
 *  told. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export function bearsOnText(state: State, id: NormId, did: "declared" | "released", pins: Pins): boolean | null {
  const { given } = state;
  const [norm, documents] = [normOf(given.norms, given.whole(), id), normDocuments(given.norms, given.whole(), id)];
  if (!norm.ok || !documents.ok) return null;
  if (norm.value.held.state !== "text") return false;
  if (did === "declared" && !isUnfree({ kind: norm.value.kind, notPublic: norm.value.notPublic !== null }))
    return false;
  const reached = new Set(pins.materials.flatMap(({ material, behind }) => [material, ...behind]));
  if (documents.value.some((document) => reached.has(document))) return true;
  const captures = documents.value.map((document) => captureRead(state, document));
  const came = captures.flatMap((capture) => (capture === null ? [] : [cameOf(state, capture)]));
  const bears = pins.materials.some(({ own }) => {
    if (own === null) return false;
    const one = cameOf(state, own);
    return came.some((text) => holdsTextOf(one, text) || meet(one.within, text.within));
  });
  return bears || (came.length < captures.length ? null : false);
}
