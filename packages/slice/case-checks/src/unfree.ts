// Which documents hold a text not known to be free to publish, that of a standard, whether or not the case names it. It
// is asked once, of every document a case states by whatever way that came into it, where it is said how each travels
// (`materials.ts`); and of each standard that is declared since. A law or a policy that no leg names is no such text: it
// is a public body's own words, and a policy that is not public is to a case as one that isn't held.

import { heldDocument } from "@civicsmith/intake-review";
import { citedFacts } from "@civicsmith/intake-text";
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import { call } from "@civicsmith/kernel-ops";
import { type Receipt, receiptsAt, receiptsOf, removedElsewhere } from "@civicsmith/kernel-provenance";
import type { StandardAccess, Travels } from "@civicsmith/slice-case-facts";
import { type Look, type LooksPage, looksUnder } from "@civicsmith/slice-looks";
import { type NormId, normDocuments, normOf, normsByDocument } from "@civicsmith/substrate-norms";
import { readStandard, type StandardDetail } from "@civicsmith/substrate-standards";
import type { Making, Stated } from "./making.ts";
import type { MaterialPin, Pins } from "./pins.ts";
import { HOW_TO_READ } from "./said.ts";
import type { State } from "./state.ts";
import { isObject, must } from "./values.ts";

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

// ---- whether two files hold one text ----

/** Where a file came from: `made`, itself and each original that it is a redacted copy of; `within`, the archives that
 *  any of these was cut from; and `at`, the addresses they are of. */
type Came = { readonly [Of in "made" | "within" | "at"]: ReadonlySet<string> };
function cameOf({ given }: State, captures: readonly string[], addresses: readonly string[] = []): Came {
  const [made, within, at] = [new Set<string>(), new Set<string>(), new Set<string>(addresses)];
  const from = [...captures];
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
 *  copy of that one; or an archive that has it, or a file of one. */
const holdsTextOf = (one: Came, other: Came): boolean =>
  meet(one.made, other.made) || meet(one.made, other.within) || meet(one.within, other.made);

// ---- the texts of the record that may not be free ----

/** A document that the text of standards lies in: where it came from, `null` where nothing tells, and whether it is held
 *  yet, `false` too where that isn't told. */
type Source = { readonly document: string; readonly came: Came | null; readonly isHeld: boolean };

/** Where a document came from, by its capture, and where that can't be read by the looks that captured it, which the log
 *  keeps once the document is expunged. */
// canon:8ghvb1 — Undetermined is a first-class answer
function sourceOf(state: State, document: string, known: Sha256Hex | null = null): Source {
  const { given } = state;
  const facts = known === null ? citedFacts(given.text, document as Id<string>) : null;
  const capture = known ?? (facts?.ok ? facts.value.capture : null);
  if (capture !== null) return { document, came: cameOf(state, [capture]), isHeld: true };
  const [captures, addresses] = [new Set<Sha256Hex>(), new Set<string>()];
  for (let after: string | null = null; ; ) {
    const under = { kind: "capture", document: document as Id<string> } as const;
    const page: LooksPage<Look> = must(looksUnder(given.looks, given.whole(), under, after, LOOKS), "the looks at it");
    for (const { result, subject } of page.items) {
      if (result?.kind === "capture") captures.add(result.capture);
      if (subject.kind === "address" && subject.address !== null) addresses.add(subject.address);
    }
    after = page.next;
    if (after === null) break;
  }
  if (captures.size === 0) return { document, came: null, isHeld: false };
  const isHeld = [...captures].some((one) => isNamed(receiptsOf(given.provenance, given.whole(), one), document));
  return { document, came: cameOf(state, [...captures], [...addresses]), isHeld };
}
const LOOKS = 200;
const isNamed = (receipts: readonly Receipt[], document: string): boolean =>
  receipts.some((one) => one.document === document);

/** A document of the case, by what stands behind it. */
type Brought = Pick<MaterialPin, "material" | "behind">;
/** How a document of the case stands to one that a standard's text lies in: `same`, it holds that text; `perhaps`, where
 *  it was served at the same address, earlier or later, since nobody has said what its text is, or where the other is
 *  gone, or its capture isn't told, and what ties the two is; `null`, nothing ties them. */
// canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
// canon:8ghvb1 — Undetermined is a first-class answer
function standsTo(
  { given }: State,
  { material, behind }: Brought,
  one: Came,
  source: Source,
): "same" | "perhaps" | null {
  const { document, came, isHeld } = source;
  const same = isHeld ? "same" : "perhaps";
  if (document === material) return "same";
  if (behind.includes(document)) return same;
  if (came !== null) return holdsTextOf(one, came) ? same : meet(one.at, came.at) ? "perhaps" : null;
  const whole = given.whole();
  const files = [...one.made, ...one.within].map((capture) => capture as Sha256Hex);
  const isTied =
    files.some((capture) => isNamed(receiptsOf(given.provenance, whole, capture), document)) ||
    [...one.at].some((address) => isServedAt(given, address, document)) ||
    removedElsewhere(given.provenance, whole, material as Id<string>).length > 0;
  return isTied ? "perhaps" : null;
}
function isServedAt({ provenance, whole }: State["given"], address: string, document: string): boolean {
  for (let after = 0; ; ) {
    const { receipts, next } = receiptsAt(provenance, whole(), address, after, LOOKS);
    if (isNamed(receipts, document)) return true;
    if (receipts.length === 0 || next === after) return false;
    after = next;
  }
}

/** How a standard's text may be had, and how it is cited. */
type Unfree = { readonly access: PassagesOnly["access"]; readonly citedAs: string | null };
const UNTOLD: Unfree = { access: "undetermined", citedAs: null };
/** The standards whose text lies in each document, one since expunged among them. */
function* standardsHeld({ given }: State): Generator<readonly [string, readonly NormId[]]> {
  for (const [document, norms] of normsByDocument(given.norms, given.whole())) {
    const standards = norms.filter(({ kind }) => kind === "standard");
    if (standards.length > 0) yield [document, standards.map(({ id }) => id)];
  }
}

type Text = Source & { readonly standards: readonly NormId[] };

/** The texts that may not be free, of every standard held; and how the case's own documents are held to them. */
export class UnfreeTexts {
  readonly #making: Making;
  readonly #texts: readonly Text[];
  readonly #known = new Map<NormId, Unfree | null>();
  private constructor(making: Making, texts: readonly Text[]) {
    [this.#making, this.#texts] = [making, texts];
  }
  static async of(making: Making): Promise<UnfreeTexts> {
    const texts: Text[] = [];
    for (const [document, standards] of standardsHeld(making.state)) {
      const known = making.stated(document)?.own ?? (await heldAs(making, document))?.capture ?? null;
      texts.push({ ...sourceOf(making.state, document, known), standards });
    }
    return new UnfreeTexts(making, texts);
  }

  /** How a document travels for a text it holds, or may hold, that is not known to be free, `null` where there is none.
   *  Where it isn't known that its text is that one, it is cited as itself, and no more is said. */
  async heldTo({ material, own, stated }: Stated): Promise<PassagesOnly | null> {
    if (this.#texts.length === 0) return null;
    const { state, reach } = this.#making;
    const came = cameOf(state, [own]);
    const behind: readonly string[] = reach.materials.find((one) => one.material === material)?.behind ?? [];
    const known: Unfree[] = [];
    for (const text of this.#texts) {
      const stands = standsTo(state, { material, behind }, came, text);
      if (stands === null) continue;
      const unfree = await this.#unfreeOf(text.standards);
      known.push(...(stands === "same" ? unfree : unfree.map(() => UNTOLD)));
    }
    // Of several, one that says most of how the text may be had.
    const one =
      known.find(({ access }) => access !== "undetermined") ?? known.find((one) => one.citedAs !== null) ?? known[0];
    if (one === undefined) return null;
    return passagesOnly(one.citedAs ?? (await heldAs(this.#making, material))?.name ?? stated, one.access);
  }
  /** Whether an archive has a file in it that holds such a text, or may. */
  async isWithin(archive: Sha256Hex): Promise<boolean> {
    for (const { came, standards } of this.#texts)
      if ((came === null || came.within.has(archive)) && (await this.#unfreeOf(standards)).length > 0) return true;
    return false;
  }

  /** Of standards, what the text of each one not free is held to. One whose access can't be read is held to as much as
   *  one that is sold. */
  // canon:8ghvb1 — Undetermined is a first-class answer
  async #unfreeOf(standards: readonly NormId[]): Promise<readonly Unfree[]> {
    const all: Unfree[] = [];
    for (const id of standards) {
      let one = this.#known.get(id);
      if (one === undefined) {
        const seen = normOf(this.#making.state.given.norms, this.#making.ctx, id);
        const access = (await accessOf(this.#making, { id, notPublic: true }))?.access ?? "undetermined";
        one = !seen.ok ? UNTOLD : access === "free" ? null : { access, citedAs: seen.value.citation };
        this.#known.set(id, one);
      }
      if (one !== null) all.push(one);
    }
    return all;
  }
}
/** A document as the owner sees it held; `null` for one they may not see. */
async function heldAs({ state, ctx }: Making, document: string) {
  const read = await call(state.given.ops, ctx, heldDocument, { document });
  return read.ok ? read.value : null;
}

/** Whether a norm declared since a case was prepared bears on how a document of it travels, or an archive that travels
 *  with one: it is a standard, and its text lies in it, or may. That may be free no more, or free now. `null` where it
 *  can't be told. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export function bearsOnText(state: State, id: NormId, pins: Pins): boolean | null {
  const { given } = state;
  const [norm, held] = [normOf(given.norms, given.whole(), id), normDocuments(given.norms, given.whole(), id)];
  if (!norm.ok || !held.ok) return null;
  if (norm.value.kind !== "standard" || norm.value.held.state !== "text") return false;
  // One expunged since is told by the second alone.
  const since = [...standardsHeld(state)].flatMap(([document, standards]) =>
    standards.includes(id) ? [document] : [],
  );
  const sources = [...new Set<string>([...held.value, ...since])].map((document) => sourceOf(state, document));
  const bears = pins.materials.some((one) => {
    if (one.own === null) return false;
    const came = cameOf(state, [one.own]);
    return sources.some(
      (source) =>
        standsTo(state, one, came, source) !== null || (source.came !== null && meet(came.within, source.came.within)),
    );
  });
  return bears || (sources.some(({ came }) => came === null) ? null : false);
}
/** Whether the text of a standard lay in a document that was expunged. */
export const heldStandard = (state: State, document: string): boolean =>
  [...standardsHeld(state)].some(([one]) => one === document);
