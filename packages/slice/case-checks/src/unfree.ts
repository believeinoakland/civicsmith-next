// Which documents hold a text not known to be free to publish, that of a standard, whether or not the case names it. It
// is asked once, of every document a case states by whatever way that came into it, where it is said how each travels
// (`materials.ts`); and of each standard that is declared since. Where such a text lies, and by what it is known again
// in another file, its own document expunged or not, `substrate/norms` answers. A law or a policy that no leg names is
// no such text: it is a public body's own words, and a policy that is not public is to a case as one that isn't held.
//
// What is known of a file comes from its own words, and then from the word of a member who opened it, which answers
// for what can't be told and undoes nothing. One function says it (`Texts`), for a case, for its last look, and for
// whoever else publishes a document (`gatherTexts`, `judgeTexts`).
//
// | What is known of a document | A case would hold it back | A whole copy is in it |
// |---|---|---|
// | nothing of such a text, or the team never held one | no | no |
// | a part of one, or one half of whose own text is out of one | yes | no |
// | a whole copy | yes | yes |
// | it may hold one: between the two, some passages, one address, a norm's document gone, files not told | yes | untold, until a member's word |
// | its words aren't all read, or it holds a file that nothing here opens | untold, until a member's word | untold, until a member's word |
// | a member's word on either: `none` | as its own words have it | no |
// | the same: `quoted` | yes, where it couldn't be told | no |
// | a member's word `whole`, whatever its own words say | yes | yes |

import { archiveEntries } from "@civicsmith/intake-gathering";
import { heldDocument } from "@civicsmith/intake-review";
import { besideOf, passageParts, type TextHeld, textsHeld } from "@civicsmith/intake-text";
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { materialBehind } from "@civicsmith/slice-case-evidence";
import type { StandardAccess, Travels } from "@civicsmith/slice-case-facts";
import { type SoldText, soldTextWords } from "@civicsmith/slice-renditions";
import {
  keptTexts,
  type Norm,
  type NormId,
  normOf,
  normsByDocument,
  normsOfKinds,
  type TextIn,
  type TextsRead,
} from "@civicsmith/substrate-norms";
import { readStandard, type StandardDetail } from "@civicsmith/substrate-standards";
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
  // With when words last landed, since pages read again land one after another under one reading's id.
  readingOf: (document) => {
    const [held] = textsHeld(text, whole(), [document as Id<string>]);
    if (typeof held !== "object" || held?.stands !== "read") return null;
    return `${held.reading.reading} ${held.reading.at}`;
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
/** A document of a case, by what stands behind it, what its own files are held as, the archive that travels with it
 *  unless a file there holds such a text, `null` for none, which of all these are archives whose files were listed, and
 *  what of it goes along. */
type Reached = Pick<MaterialPin, "material" | "behind" | "inside" | "archive" | "opened" | "goes">;
const askedOf = ({ material, behind, inside, archive }: Reached) => [
  material,
  ...behind,
  ...(inside ?? []),
  ...(archive === null ? [] : [archive.document, ...archive.files]),
];
/** What `substrate/norms` answers of each document asked of: the norms whose text it holds, or may, one since expunged
 *  from the record among them. */
const normsIn = ({ given }: State, reached: readonly Reached[]) => {
  const held = normsByDocument(given.norms, given.whole(), reached.flatMap(askedOf));
  return (one: string): readonly TextIn[] => held.get(one) ?? [];
};
/** Of those, each that holds something of a case to its passages: one that isn't known to be free, which no later norm
 *  answers for. */
const isHeldTo = ({ kept, stands }: TextIn): boolean => stands && kept !== false;
type Standards = (document: string) => readonly TextIn[];
const heldToIn = (standards: Standards, { material, behind }: Reached): readonly TextIn[] => {
  const own = standards(material).filter(isHeldTo);
  // What a document came from tells of it only where the standard was declared from that itself, and nothing past what
  // the document's own answer says. A picture served with a standard's page only may be that standard's.
  const isNew = (standard: TextIn) => standard.by === "document" && !own.some(({ id }) => id === standard.id);
  return [
    ...own,
    ...behind.flatMap((one) =>
      standards(one).flatMap((standard) =>
        isNew(standard) && isHeldTo(standard) ? [{ ...standard, by: "undetermined" as const, whole: null }] : [],
      ),
    ),
  ];
};
/** Whether it is said that the text is that standard's; of any other it only may be. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
const isSaid = ({ by }: TextIn): boolean => by === "document" || by === "text";

// ---- what can't be told of a file ----

/** The formats of a file that can hold no other. */
const HOLDS_NO_FILE: ReadonlySet<TextHeld["reading"]["profile"]["format"]["format"]> = new Set([
  "html",
  "text",
  "json",
  "xml",
  "delimited",
  "jpeg",
  "png",
]);
const FILES_WITHIN: ReadonlySet<string> = new Set(["embedded-file", "object"]);
/** Whether a file has another in it that nothing here opens, or may: attached to it, or put into it as an object. */
// canon:8ghvb1 — Undetermined is a first-class answer
function holdsFiles({ given }: State, document: Id<string>, held: TextHeld): boolean {
  if (HOLDS_NO_FILE.has(held.reading.profile.format.format)) return false;
  const [links, active] = (["link", "active"] as const).map((of) => besideOf(given.text, given.whole(), document, of));
  if (!links?.ok || !active?.ok || !links.value.lookedFor || !active.value.lookedFor) return true;
  const isLinked = [...links.value.items].some(
    (one) => one.of === "link" && (one.partition === "intra" || one.partition === "undetermined"),
  );
  return isLinked || [...active.value.items].some((one) => one.of === "active" && FILES_WITHIN.has(one.kind));
}
/** Whether what stands in a file can't be told, `itself` being whether the file goes and not a copy, which keeps none
 *  that was attached: its words aren't all read, as of an e-mail, a scan or a photo; or it has files in it. Whoever
 *  declared that a norm which is free is all of it said what its words are. */
// canon:8ghvb1 — Undetermined is a first-class answer
function isUntold(state: State, norms: readonly TextIn[], one: string, itself: boolean): boolean {
  const { given } = state;
  const document = one as Id<string>;
  const [held] = textsHeld(given.text, given.whole(), [document]);
  const isRead = typeof held === "object" && held !== null;
  const isFree = norms.some(({ by, kept, stands, whole }) => by === "document" && kept === false && stands && whole);
  if (!isFree && !textsRead(given).isAllText(document)) return true;
  return itself && (!isRead || holdsFiles(state, document, held));
}

/** When the last standard not known to be free was declared whose text is held; `declared` is `null` where only what is
 *  left of one tells of it, and the whole `null` where the team holds none and held none, so that nothing is asked. */
function lastUnfree({ given }: State): { readonly declared: number | null } | null {
  const held: Norm[] = [];
  for (let after: NormId | null = null; ; ) {
    const page: ReturnType<typeof normsOfKinds> = normsOfKinds(given.norms, given.whole(), {
      ...{ kinds: ["standard"], after, limit: LISTED },
    });
    if (!page.ok) throw new TypeError(`case-checks: the standards held can't be listed (${page.code})`);
    held.push(...page.value.items);
    after = page.value.next as NormId | null;
    if (after === null) break;
  }
  const mended = new Set(held.flatMap(({ corrects, supersedes }) => (corrects === true ? [supersedes] : [])));
  const unfree = held.filter(
    ({ id, held: its, detail }) =>
      its.state === "text" && (detail as StandardDetail | null)?.access !== "free" && !mended.has(id),
  );
  if (unfree.length === 0) return keptTexts(given.norms) === null ? null : { declared: null };
  return { declared: Math.max(...unfree.map(({ at }) => Date.parse(at))) };
}

/** What is known of the texts in some documents, all of it read at once. */
class Texts {
  readonly standards: Standards;
  readonly #norms: Standards;
  readonly #state: State;
  readonly #words = new Map<string, SoldText>();
  readonly #isAsked: boolean;
  /** The archives whose files are asked of, each by itself. */
  readonly #opened: ReadonlySet<string>;
  readonly #untold = new Map<string, boolean>();
  constructor(state: State, reached: readonly Reached[]) {
    this.#state = state;
    this.#norms = normsIn(state, reached);
    this.standards = (one) => this.#norms(one).filter(({ kind }) => kind === "standard");
    this.#opened = new Set(reached.flatMap(({ opened }) => opened));
    const last = lastUnfree(state);
    this.#isAsked = last !== null;
    if (last === null) return;
    const asked = [...new Set(reached.flatMap(askedOf))].map((one) => one as Id<string>);
    for (const [at, word] of soldTextWords(state.given.renditions, state.given.whole(), asked).entries()) {
      const document = asked[at];
      // Whoever looked before a standard was declared may not have known that it is sold.
      const holds = word?.ofThisFile === true && (last.declared === null || Date.parse(word.at) > last.declared);
      if (document !== undefined && word !== null && holds) this.#words.set(document, word.says);
    }
  }

  /** What a member's word that holds says of a file, their word on the archive that has it where there is none on it. */
  // canon:86xy7f — An outsider's reply that holds a whole standard that is sold is listed as received, without its text, and the sender asked to send it again without it
  #said = (one: string, archive: string): SoldText | null => this.#words.get(one) ?? this.#words.get(archive) ?? null;
  /** Whether it can't be told what stands in a file, by the file alone. */
  #isUntold(one: string, itself: boolean): boolean {
    if (!this.#isAsked || this.#opened.has(one)) return false;
    const key = `${itself} ${one}`;
    const is = this.#untold.get(key) ?? isUntold(this.#state, this.#norms(one), one, itself);
    this.#untold.set(key, is);
    return is;
  }
  /** The document and each file in it of which it can't be told what stands there, with what a member's word says. */
  untold({ material, inside, goes }: Reached): readonly (readonly [document: string, said: SoldText | null])[] {
    if (goes === null) return [];
    const all = [
      ...(this.#isUntold(material, goes === "itself") ? [material] : []),
      ...(inside ?? []).filter((one) => this.#isUntold(one, true)),
    ];
    return all.map((one) => [one, this.#said(one, material)]);
  }
  /** Whether a member says that such a text stands in a document, where that couldn't be told, or a whole one anywhere. */
  isSaidHeld = (reached: Reached): boolean =>
    this.untold(reached).some(([, said]) => said === "quoted" || said === "whole") ||
    (reached.goes !== null &&
      [reached.material, ...(reached.inside ?? [])].some((one) => this.#words.get(one) === "whole"));
  /** Whether a document is an archive with a file in it that holds such a text, or may, or of which that can't be told. */
  // canon:8ghvb1 — Undetermined is a first-class answer
  isInsideHeld = ({ inside }: Reached): boolean =>
    inside === null || inside.some((one) => this.standards(one).some(isHeldTo));
  /** Whether the archive that would go along with a document stays: a file in it holds such a text, or may, and no
   *  member's word says that none does. */
  isArchiveHeldBack({ archive }: Reached): boolean {
    if (archive === null) return false;
    const { document, files } = archive;
    return [document, ...files].some(
      (one) =>
        this.standards(one).some(isHeldTo) ||
        this.#words.get(one) === "whole" ||
        (this.#isUntold(one, true) && this.#said(one, document) !== "none"),
    );
  }

  /** Whether a case would hold a document back, and whether a whole copy of such a standard is in it, each `null` where
   *  that can't be told and no member's word answers. */
  // canon:86xy7f — An outsider's reply that holds a whole standard that is sold is listed as received, without its text, and the sender asked to send it again without it
  // canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
  known(reached: Reached): TextKnown {
    const { material, inside } = reached;
    const untold = this.untold(reached);
    const own = heldToIn(this.standards, reached);
    const isHeld = own.length > 0 || this.isInsideHeld(reached) || this.isSaidHeld(reached);
    const heldBack = isHeld ? true : untold.some(([, said]) => said === null) ? null : false;
    const wholes = [
      ...own.map(({ whole }) => [whole, this.#said(material, material)] as const),
      ...(inside ?? []).flatMap((one) =>
        this.standards(one)
          .filter(isHeldTo)
          .map(({ whole }) => [whole, this.#said(one, material)] as const),
      ),
      ...(inside === null ? [[null, this.#said(material, material)] as const] : []),
      ...untold.map(([, said]) => [null, said] as const),
      ...[material, ...(inside ?? [])].map((one) => [false, this.#words.get(one) ?? null] as const),
    ];
    if (wholes.some(([whole, said]) => whole === true || said === "whole")) return { heldBack, whole: true };
    return { heldBack, whole: wholes.some(([whole, said]) => whole === null && said === null) ? null : false };
  }
}
/** What is known of a document's text for whoever would publish it: whether a case would hold it back, and whether a
 *  whole copy of a standard not known to be free is in it; each `null` where it can't be told. */
export type TextKnown = { readonly heldBack: boolean | null; readonly whole: boolean | null };

/** The mark of how each document of a case is held to such texts, and each archive with them, and of what can't be told
 *  of a file in it, with the member's word that answers: it moves with what came in or was read since too, of which no
 *  feed tells. It is made with the project's secret, since it leaves with the case as it was prepared, and whoever
 *  tried each document with each standard could else learn which matches one expunged. `null` where no secret is held. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
const markOf = (state: State, project: string, texts: Texts, reached: readonly Reached[]): Sha256Hex | null =>
  state.under(
    project,
    JSON.stringify(
      reached.map((one) => [
        one.material,
        [...new Set(heldToIn(texts.standards, one).map((held) => `${isSaid(held)} ${held.id}`))].sort(),
        texts.isInsideHeld(one),
        texts.isArchiveHeldBack(one),
        texts.untold(one),
        texts.isSaidHeld(one),
      ]),
    ),
  );
export const textsMark = (state: State, { project, materials }: Pins): Sha256Hex | null =>
  markOf(state, project, new Texts(state, materials), materials);

/** What of a document goes along as it travels: its own file, a copy, or nothing but a fingerprint or rows. Of one that
 *  nobody looked through yet the file may go. */
const GOES: { readonly [As in Stated["travels"]["as"]]: Reached["goes"] } = {
  whole: "itself",
  unchecked: "itself",
  photo_copy: "copy",
  cleaned_copy: "copy",
  covered_copy: "copy",
  waiting: "copy",
  cannot: null,
  register_extract: null,
  held: null,
};
const goesOf = ({ travels }: Stated): Reached["goes"] =>
  travels.as === "whole" && travels.is === "observation" ? null : GOES[travels.as];

/** The archive that would travel with a document, with the documents that its files are held as, however deep; `null`
 *  where there is none, or where the call isn't told of each: what it holds isn't known then, so it stays. */
// canon:8ghvb1 — Undetermined is a first-class answer
async function archiveOf(
  making: Making,
  { travels }: Stated,
  behind: readonly string[],
  opened: Set<string>,
): Promise<Archive | null> {
  if (travels.as !== "whole" || travels.is !== "document" || !travels.container?.travels) return null;
  const { capture } = travels.container;
  for (const document of behind)
    if ((await heldAs(making, document))?.capture === capture) {
      const files = await filesIn(making, document, opened);
      return files === null ? null : { document, files };
    }
  return null;
}
/** What the files of a document that is an archive itself are held as (`filesIn`). It is asked of whatever would go along
 *  with its own file, or a copy of it; of any other nothing goes that could hold a text. */
const insideOf = async (
  making: Making,
  { material, travels }: Stated,
  opened: Set<string>,
): Promise<readonly string[] | null> =>
  (travels.as === "whole" && travels.is === "document") ||
  travels.as === "cleaned_copy" ||
  travels.as === "covered_copy"
    ? filesIn(making, material, opened)
    : [];
type Archive = NonNullable<MaterialPin["archive"]>;
/** In whose sight something is asked. */
type Asking = Pick<Making, "state" | "ctx">;
/** The most entries of an archive listed at once. */
const LISTED = 200;
/** The documents that an archive's files are held as, and those in an archive among them; none for what is no archive,
 *  and `null` where one isn't told, or where an archive holds itself. Each that is one is put into `opened`. */
async function filesIn(
  asking: Asking,
  archive: string,
  opened: Set<string>,
  above: readonly string[] = [],
): Promise<readonly string[] | null> {
  if (above.includes(archive)) return null;
  const files: string[] = [];
  const { given } = asking.state;
  const listedAfter = (after: string | null) =>
    call(given.ops, asking.ctx, archiveEntries, { document: archive, state: null, after, limit: LISTED });
  for (let after: string | null = null; ; ) {
    const listed: Awaited<ReturnType<typeof listedAfter>> = await listedAfter(after);
    if (!listed.ok) return listed.code === "not_an_archive" ? [] : null;
    if (listed.value.refused !== null || listed.value.waits !== null) return null;
    opened.add(archive);
    const { items, next } = listed.value.entries;
    for (const { state } of items) {
      if (state.entry === "no_file") continue;
      const document = "document" in state ? state.document : null;
      const inside = document === null ? null : await filesIn(asking, document, opened, [...above, archive]);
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
  readonly #texts: Texts;
  readonly #known = new Map<NormId, Unfree>();
  private constructor(making: Making, reached: readonly Reached[]) {
    [this.#making, this.#texts] = [making, new Texts(making.state, reached)];
    this.#reached = new Map(reached.map((one) => [one.material, one]));
    making.rests.texts = markOf(making.state, making.project, this.#texts, reached);
  }
  static async of(making: Making): Promise<UnfreeTexts> {
    const reached: Reached[] = [];
    for (const { material, behind } of making.reach.materials) {
      const one = making.stated(material);
      const opened = new Set<string>();
      const archive = one === null ? null : await archiveOf(making, one, behind, opened);
      const inside = one === null ? [] : await insideOf(making, one, opened);
      const kept = { inside, archive, opened: [...opened], goes: one === null ? null : goesOf(one) };
      making.archives.set(material, kept);
      reached.push({ material, behind, ...kept });
    }
    return new UnfreeTexts(making, reached);
  }

  /** How a document travels for a text it holds, or may hold, that is not known to be free, `null` where there is none.
   *  Where it isn't said that its text is that one, as of another edition at one address, of a file that has most of its
   *  words, of an archive for a file in it, where the standard's own document is gone, or by a member's word, it is
   *  cited as itself, and no more is said. */
  // canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
  // canon:8ghvb1 — Undetermined is a first-class answer
  async heldTo({ material, stated }: Stated): Promise<PassagesOnly | null> {
    const reached = this.#reached.get(material);
    const known: Unfree[] = [];
    for (const held of reached === undefined ? [] : heldToIn(this.#texts.standards, reached))
      known.push(isSaid(held) ? await this.#unfreeOf(held.id) : UNTOLD);
    if (reached !== undefined && (this.#texts.isInsideHeld(reached) || this.#texts.isSaidHeld(reached)))
      known.push(UNTOLD);
    // Of several, one that says most of how the text may be had.
    const one =
      known.find(({ access }) => access !== "undetermined") ?? known.find((one) => one.citedAs !== null) ?? known[0];
    if (one === undefined) return null;
    return passagesOnly(one.citedAs ?? (await heldAs(this.#making, material))?.name ?? stated, one.access);
  }
  /** The files that a member has to open before a document goes along: itself, or those in it where it is an archive. */
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
  toOpen({ material }: Stated): readonly Id<string>[] {
    const reached = this.#reached.get(material);
    const untold = reached === undefined ? [] : this.#texts.untold(reached);
    return untold.flatMap(([document, said]) => (said === null ? [document as Id<string>] : []));
  }
  /** The archive that travels with a document, `null` for none, for one that has a file in it that holds such a text, or
   *  may, and for one of which that can't be told. */
  archiveWith({ material, travels }: Stated): Sha256Hex | null {
    const reached = this.#reached.get(material);
    if (reached === undefined || reached.archive === null || this.#texts.isArchiveHeldBack(reached)) return null;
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

// ---- for whoever else publishes a document ----

/** What stands behind some documents, and within each, as `gatherTexts` found it. */
export type GatheredTexts = ReadonlyMap<string, Reached>;
/** Gathers what is to be judged of these documents (`judgeTexts`), which waits: what stands behind each, whether or not
 *  the call may see that or it is held still, as of a case's own documents; and the files of one that is an archive. One
 *  the call may not see is left out. */
export async function gatherTexts(
  state: State,
  ctx: CallContext,
  documents: readonly Id<string>[],
): Promise<GatheredTexts> {
  const asking = { state, ctx };
  const gathered = new Map<string, Reached>();
  for (const material of new Set(documents)) {
    if ((await heldAs(asking, material)) === null) continue;
    const opened = new Set<string>();
    const inside = await filesIn(asking, material, opened);
    const behind = materialBehind(state.given.evidencing, material);
    gathered.set(material, { material, behind, inside, archive: null, opened: [...opened], goes: "itself" });
  }
  return gathered;
}
/** What is known of each document's text, in the order asked, waiting for nothing: by the judgment a case is held to,
 *  the texts and the members' words as they stand now. `itself` is whether the document's own file would go and not a
 *  copy of it. Of one that wasn't gathered nothing can be told. */
// canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
// canon:86xy7f — An outsider's reply that holds a whole standard that is sold is listed as received, without its text, and the sender asked to send it again without it
// canon:8ghvb1 — Undetermined is a first-class answer
export function judgeTexts(
  state: State,
  gathered: GatheredTexts,
  asked: readonly { readonly document: Id<string>; readonly itself: boolean }[],
): readonly TextKnown[] {
  const reached = asked.map(({ document, itself }) => {
    const one = gathered.get(document);
    return one === undefined ? null : { ...one, goes: itself ? ("itself" as const) : ("copy" as const) };
  });
  const texts = new Texts(
    state,
    reached.filter((one) => one !== null),
  );
  return reached.map((one) => (one === null ? { heldBack: null, whole: null } : texts.known(one)));
}

/** Whether a norm declared since a case was prepared bears on how a document of it travels, a file in it, or an
 *  archive that travels with one: it is a standard, and its text lies in it, or may. That may be free no more, or free
 *  now; and one that a later norm answers for since bore on it all the same. `null` where it can't be told. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export function bearsOnText(state: State, id: NormId, { materials }: Pins): boolean | null {
  const norm = normOf(state.given.norms, state.given.whole(), id);
  if (!norm.ok) return null;
  if (norm.value.kind !== "standard" || norm.value.held.state !== "text") return false;
  const standards = normsIn(state, materials);
  return materials.flatMap(askedOf).some((one) => standards(one).some((standard) => standard.id === id));
}
