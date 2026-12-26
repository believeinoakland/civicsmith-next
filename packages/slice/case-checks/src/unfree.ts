// Which documents hold a text not known to be free to publish, that of a standard, whether or not the case names it. It
// is asked once, of every document a case states by whatever way that came into it, where it is said how each travels
// (`materials.ts`); and of each standard that is declared since. Where such a text lies, and by what it is known again
// in another file, its own document expunged or not, `substrate/norms` answers. A law or a policy that no leg names is
// no such text: it is a public body's own words, and a policy that is not public is to a case as one that isn't held.

import { archiveEntries } from "@civicsmith/intake-gathering";
import { heldDocument } from "@civicsmith/intake-review";
import { citedFacts, passageParts } from "@civicsmith/intake-text";
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import { call } from "@civicsmith/kernel-ops";
import type { StandardAccess, Travels } from "@civicsmith/slice-case-facts";
import { type NormId, normOf, normsByDocument, type TextIn, type TextsRead } from "@civicsmith/substrate-norms";
import { readStandard, type StandardDetail } from "@civicsmith/substrate-standards";
import type * as C from "../contract.ts";
import type { Making, Stated } from "./making.ts";
import type { MaterialPin, Pins } from "./pins.ts";
import { HOW_TO_READ } from "./said.ts";
import { State } from "./state.ts";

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

/** What tells `substrate/norms` of a document's text: what the document itself says. A picture's words are left out,
 *  since a member may have them read at any time. */
export const textsRead = ({ text, whole, randomness }: State["given"]): TextsRead => ({
  whole,
  randomness,
  readingOf: (document) => {
    const facts = citedFacts(text, document as Id<string>);
    return facts.ok ? facts.value.reading : null;
  },
  wordsOf: (document, place) => {
    const parts = passageParts(text, whole(), document as Id<string>, place ?? WHOLE);
    if (!parts.ok) return null;
    return [...parts.value].flatMap(({ says, kind, text: words }) =>
      says === "document" && kind !== "picture-words" ? [words] : [],
    );
  },
  isAllText: (document) => {
    const parts = passageParts(text, whole(), document as Id<string>, WHOLE);
    return parts.ok && parts.value.read === "whole" && ![...parts.value].some(({ kind }) => kind === "picture-words");
  },
});
const WHOLE = { kind: "document", ref: "the whole document" } as const;

// ---- the texts of the record that may not be free ----

/** How a standard's text may be had, and how it is cited. */
type Unfree = { readonly access: PassagesOnly["access"]; readonly citedAs: string | null };
const UNTOLD: Unfree = { access: "undetermined", citedAs: null };
/** A document of a case, by what stands behind it and by the archive that travels with it unless a file there holds such
 *  a text, `null` for none. */
type Reached = Pick<MaterialPin, "material" | "behind" | "archive">;
const askedOf = ({ material, behind, archive }: Reached) => [
  material,
  ...behind,
  ...(archive === null ? [] : [archive.document, ...archive.files]),
];
/** What `substrate/norms` answers of each document asked of: the standards whose text it holds, or may, one
 *  since expunged from the record among them. */
const standardsIn = ({ given }: State, reached: readonly Reached[]) => {
  const held = normsByDocument(given.norms, given.whole(), reached.flatMap(askedOf));
  return (one: string): readonly TextIn[] => (held.get(one) ?? []).filter(({ kind }) => kind === "standard");
};
type Standards = ReturnType<typeof standardsIn>;
/** Of those, each that holds something of a case to its passages: one that isn't known to be free, which no later norm
 *  answers for. */
const isHeldTo = ({ kept, stands }: TextIn): boolean => stands && kept !== false;
const heldToIn = (standards: Standards, { material, behind }: Reached): readonly TextIn[] => {
  const own = standards(material).filter(isHeldTo);
  // What a document was cut or copied from tells of it only where the standard was declared from that itself, and
  // nothing past what the document's own answer says, so that one that is gone isn't told of.
  const isNew = (standard: TextIn) => standard.by === "document" && !own.some(({ id }) => id === standard.id);
  return [
    ...own,
    ...behind.flatMap((one) => standards(one).filter((standard) => isNew(standard) && isHeldTo(standard))),
  ];
};
/** Whether it is said that the text is that standard's; of any other it only may be. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
const isSaid = ({ by }: TextIn): boolean => by === "document" || by === "text";
const isArchiveHeldBack = (standards: Standards, { archive }: Reached): boolean =>
  archive !== null && [archive.document, ...archive.files].some((one) => standards(one).some(isHeldTo));

/** The mark of how each document of a case is held to such texts, and each archive with them: it moves with what came in
 *  or was read since too, of which no feed tells. It is made with the project's secret, since it leaves with the case as
 *  it was prepared, and whoever tried each document with each standard could else learn which matches one expunged.
 *  `null` where no secret is held. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
const markOf = (state: State, project: string, standards: Standards, reached: readonly Reached[]): Sha256Hex | null =>
  state.under(
    project,
    JSON.stringify(
      reached.map((one) => [
        one.material,
        [...new Set(heldToIn(standards, one).map((held) => `${isSaid(held)} ${held.id}`))].sort(),
        isArchiveHeldBack(standards, one),
      ]),
    ),
  );
export const textsMark = (state: State, { project, materials }: Pins): Sha256Hex | null =>
  markOf(state, project, standardsIn(state, materials), materials);

/** The archive that would travel with a document, with the documents that its files are held as, however deep; `null`
 *  where there is none, or where the call isn't told of each: what it holds isn't known then, so it stays. */
// canon:8ghvb1 — Undetermined is a first-class answer
async function archiveOf(making: Making, { travels }: Stated, behind: readonly string[]): Promise<Archive | null> {
  if (travels.as !== "whole" || travels.is !== "document" || !travels.container?.travels) return null;
  const { capture } = travels.container;
  for (const document of behind)
    if ((await heldAs(making, document))?.capture === capture) {
      const files = await filesIn(making, document);
      return files === null ? null : { document, files };
    }
  return null;
}
type Archive = NonNullable<MaterialPin["archive"]>;
/** In whose sight something is asked. */
type Asking = Pick<Making, "state" | "ctx">;
/** The most entries of an archive listed at once. */
const LISTED = 200;
/** The documents that an archive's files are held as, and those in an archive among them; none for what is no archive,
 *  and `null` where one isn't told. */
async function filesIn(asking: Asking, archive: string): Promise<readonly string[] | null> {
  const files: string[] = [];
  const { given } = asking.state;
  const listedAfter = (after: string | null) =>
    call(given.ops, asking.ctx, archiveEntries, { document: archive, state: null, after, limit: LISTED });
  for (let after: string | null = null; ; ) {
    const listed: Awaited<ReturnType<typeof listedAfter>> = await listedAfter(after);
    if (!listed.ok) return listed.code === "not_an_archive" ? [] : null;
    if (listed.value.refused !== null || listed.value.waits !== null) return null;
    const { items, next } = listed.value.entries;
    for (const { state } of items) {
      if (state.entry === "no_file") continue;
      const document = "document" in state ? state.document : null;
      const inside = document === null ? null : await filesIn(asking, document);
      if (document === null || inside === null) return null;
      files.push(document, ...inside);
    }
    if (next === null) return files;
    after = next;
  }
}

/** The texts that may not be free, of every standard held; and how the case's own documents are held to them. */
export class UnfreeTexts {
  readonly #making: Making;
  readonly #reached: ReadonlyMap<string, Reached>;
  readonly #standards: Standards;
  readonly #known = new Map<NormId, Unfree>();
  private constructor(making: Making, reached: readonly Reached[]) {
    [this.#making, this.#standards] = [making, standardsIn(making.state, reached)];
    this.#reached = new Map(reached.map((one) => [one.material, one]));
    making.rests.texts = markOf(making.state, making.project, this.#standards, reached);
  }
  static async of(making: Making): Promise<UnfreeTexts> {
    const reached: Reached[] = [];
    for (const { material, behind } of making.reach.materials) {
      const one = making.stated(material);
      const archive = one === null ? null : await archiveOf(making, one, behind);
      making.archives.set(material, archive);
      reached.push({ material, behind, archive });
    }
    return new UnfreeTexts(making, reached);
  }

  /** How a document travels for a text it holds, or may hold, that is not known to be free, `null` where there is none.
   *  Where it isn't said that its text is that one, as of another edition at one address, of a file that has most of its
   *  words, or where the standard's own document is gone, it is cited as itself, and no more is said. */
  // canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
  // canon:8ghvb1 — Undetermined is a first-class answer
  async heldTo({ material, stated }: Stated): Promise<PassagesOnly | null> {
    const reached = this.#reached.get(material);
    const known: Unfree[] = [];
    for (const held of reached === undefined ? [] : heldToIn(this.#standards, reached))
      known.push(isSaid(held) ? await this.#unfreeOf(held.id) : UNTOLD);
    // Of several, one that says most of how the text may be had.
    const one =
      known.find(({ access }) => access !== "undetermined") ?? known.find((one) => one.citedAs !== null) ?? known[0];
    if (one === undefined) return null;
    return passagesOnly(one.citedAs ?? (await heldAs(this.#making, material))?.name ?? stated, one.access);
  }
  /** The archive that travels with a document, `null` for none, for one that has a file in it that holds such a text, or
   *  may, and for one of which that can't be told. */
  archiveWith({ material, travels }: Stated): Sha256Hex | null {
    const reached = this.#reached.get(material);
    if (reached === undefined || reached.archive === null || isArchiveHeldBack(this.#standards, reached)) return null;
    const container = travels.as === "whole" && travels.is === "document" ? travels.container : null;
    return container?.travels ? container.capture : null;
  }

  /** What the text of a standard not known to be free is held to. One whose access can't be read is held to as much as
   *  one that is sold. */
  // canon:8ghvb1 — Undetermined is a first-class answer
  async #unfreeOf(id: NormId): Promise<Unfree> {
    let one = this.#known.get(id);
    if (one === undefined) {
      const seen = normOf(this.#making.state.given.norms, this.#making.ctx, id);
      const had = (await accessOf(this.#making, { id, notPublic: true }))?.access ?? "undetermined";
      one = seen.ok ? { access: had === "free" ? "undetermined" : had, citedAs: seen.value.citation } : UNTOLD;
      this.#known.set(id, one);
    }
    return one;
  }
}
/** A document as the owner sees it held; `null` for one they may not see. */
async function heldAs({ state, ctx }: Asking, document: string) {
  const read = await call(state.given.ops, ctx, heldDocument, { document });
  return read.ok ? read.value : null;
}

// canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
// canon:8ghvb1 — Undetermined is a first-class answer
export const heldToPassages: typeof C.heldToPassages = async (checking, ctx, document) => {
  const state = State.of(checking);
  const asking = { state, ctx };
  const behind: string[] = [];
  let held = await heldAs(asking, document);
  if (held === null) return true;
  for (let from = held.cutFrom ?? held.redactedFrom; from !== null && !behind.includes(from); ) {
    behind.push(from);
    held = await heldAs(asking, from);
    from = held?.cutFrom ?? held?.redactedFrom ?? null;
  }
  const files = await filesIn(asking, document);
  if (files === null) return true;
  const reached = { material: document, behind, archive: { document, files } };
  const standards = standardsIn(state, [reached]);
  return heldToIn(standards, reached).length > 0 || isArchiveHeldBack(standards, reached);
};

/** Whether a norm declared since a case was prepared bears on how a document of it travels, or an archive that travels
 *  with one: it is a standard, and its text lies in it, or may. That may be free no more, or free now; and one that a
 *  later norm answers for since bore on it all the same. `null` where it can't be told. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export function bearsOnText(state: State, id: NormId, { materials }: Pins): boolean | null {
  const norm = normOf(state.given.norms, state.given.whole(), id);
  if (!norm.ok) return null;
  if (norm.value.kind !== "standard" || norm.value.held.state !== "text") return false;
  const standards = standardsIn(state, materials);
  return materials.flatMap(askedOf).some((one) => standards(one).some((standard) => standard.id === id));
}
