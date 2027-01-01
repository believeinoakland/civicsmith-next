// Which documents hold a text not known to be free to publish, that of a standard, whether or not the case names it. It
// is asked once, of every document a case states by whatever way that came into it, where it is said how each travels
// (`materials.ts`); and of each standard that is declared since. Where such a text lies, and by what it is known again
// in another file, its own document expunged or not, `substrate/norms` answers. A law or a policy that no leg names is
// no such text: it is a public body's own words, and a policy that is not public is to a case as one that isn't held.
//
// What is known of a file comes from its own words, and then from the word of a member who opened it, which answers
// for what can't be told, adds what they found there, and undoes nothing. One function says it (`Texts`), for a case,
// for its last look, and for a docket, which asks by a slot of its own (`soldTextOf`).
//
// | What is known of a document | A case would hold it back | A whole copy is in it |
// |---|---|---|
// | nothing of such a text, or the team never held one | no | no |
// | a part of one, or one half of whose own text is out of one | yes | no |
// | a whole copy | yes | yes |
// | it may hold one: between the two, some passages, one address, a norm's document gone, files not told | yes | untold, until a member's word |
// | its words aren't all read, or it holds a file that nothing here opens | untold, until a member's word | untold, until a member's word |
// | a member's word on either: `none` | as its own words have it | no |
// | a member's word `quoted`, whatever its own words say | yes | as its own words have it; no, where it couldn't be told |
// | a member's word `whole`, whatever its own words say | yes | yes |
//
// What a standard repeats of a text that is free counts for nothing. A word is on a file, whichever document has it, and
// the newest on that file stands. A standard declared since voids `none` alone: what a member found is in the file still,
// though `quoted` doesn't say of the new standard that no whole copy is there. The word on an archive answers for each
// file in it that has none which holds, and undoes nothing that was found in one.
//
// What is judged together, so that a standard doesn't go in chapters, goes by who publishes it:
//
// | Whose | Judged as one | Added to | Together they have |
// |---|---|---|---|
// | anybody's | a file with every file in it | nothing | nearly all: a whole copy is in it. Half, or parts that can't be joined, since a member alone found one: it can't be told until a member's word on the archive |
// | an outsider's (`#beside`) | the same | what is public of the same sender on that docket | nothing by itself: a member's word is asked on all these files together, where this one brings a standard to nearly all, or where that can't be told |
// | the team's (`publicOf`) | each document of a case, and each archive that goes beside one, least first; and a document for its docket | what the team published of that case, in every edition and on the docket | half: what brings it there, or adds to it, is held to its passages. It can't be told: the same, or, of a public file that nobody opened, once a member has said what is in that one |
//
// How much of a standard is in a public file that can't be told by itself nobody knows, so with one there nothing that
// adds text can be told either (`#unknownOf`): until a member's word `none` on that file, or on the archive it is in,
// whatever word it was given with others, and whenever it was published. So it is of one that nobody can open any more,
// being expunged or out of use, on which no word is given or stands.
//
// A word on several files is of just these, and says nothing of one of them, but for the one it was asked for: that no
// whole copy is in all of them says so of that one. Only a file that has text of the standard, or of which that can't be
// told, is ever among them, so that nothing else voids it. One of them that nobody can open is named with the word by a
// mark (`LookAt`): a word given without it answers where just the same are lacking, and nowhere else.

import { type ArchiveEntry, archiveEntries, filesInArchive } from "@civicsmith/intake-gathering";
import { heldDocument } from "@civicsmith/intake-review";
import { besideOf, passageParts, type TextHeld, textsHeld } from "@civicsmith/intake-text";
import { type Id, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { call } from "@civicsmith/kernel-ops";
import { receiptsOf } from "@civicsmith/kernel-provenance";
import { materialBehind } from "@civicsmith/slice-case-evidence";
import type { StandardAccess, Travels } from "@civicsmith/slice-case-facts";
import type { SoldTextKnown, SoldTextReader } from "@civicsmith/slice-docket-documents";
import { docketOf, documentBroughtBy, type PublishedPosition } from "@civicsmith/slice-public-docket";
import { editionAsSigned, editionsOf, removedFrom } from "@civicsmith/slice-publication";
import { type SoldText, soldTextAskable, soldTextWords } from "@civicsmith/slice-renditions";
import {
  keptTexts,
  type Norm,
  type NormId,
  normOf,
  normsByDocument,
  normsChangedAfter,
  normsOfKinds,
  type TextIn,
  type TextsRead,
  textsTogether,
} from "@civicsmith/substrate-norms";
import { readStandard, type StandardDetail } from "@civicsmith/substrate-standards";
import type { Making, Stated } from "./making.ts";
import { nameTold } from "./person-facts.ts";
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

type Format = TextHeld["reading"]["profile"]["format"]["format"];
/** The formats of a file that can hold no other. */
const HOLDS_NO_FILE: ReadonlySet<Format> = new Set(["jpeg", "png"]);
/** The formats that have no parts, so that no link of theirs is to a file within. */
const WITHOUT_PARTS: ReadonlySet<Format> = new Set(["html", "xml", "text", "json", "delimited"]);
/** The active parts that are a file, or hold one, or may: a form may hold a file as text, and nobody looks for one there;
 *  and by `unread` a reader says, of whatever format, that it couldn't look everywhere. */
const FILES_WITHIN: ReadonlySet<string> = new Set([
  ...["embedded-file", "object", "rich-media", "joined-bytes", "xfa"],
  "unread",
]);
/** What a link that leads nowhere says where it is to a file within that couldn't be found or read. Any other names a
 *  place or a file that the document doesn't hold. */
const FILE_UNREAD: ReadonlySet<string | null> = new Set([
  "embedded-unreadable",
  "embedded-filespec-unresolved",
  "embedded-stream-absent",
  "embedded-stream-undecodable",
  null,
]);
/** Whether a file has another in it that nothing here opens, or may: attached to it, or put into it as an object. */
// canon:8ghvb1 — Undetermined is a first-class answer
function holdsFiles({ given }: State, document: Id<string>, held: TextHeld): boolean {
  const { format } = held.reading.profile.format;
  if (HOLDS_NO_FILE.has(format)) return false;
  const active = besideOf(given.text, given.whole(), document, "active");
  if (!active.ok) return true;
  if ([...active.value.items].some((one) => one.of === "active" && FILES_WITHIN.has(one.kind))) return true;
  if (!active.value.lookedFor) return true;
  if (WITHOUT_PARTS.has(format)) return false;
  const links = besideOf(given.text, given.whole(), document, "link");
  if (!links.ok || !links.value.lookedFor) return true;
  return [...links.value.items].some(
    (one) =>
      one.of === "link" &&
      (one.partition === "intra" || (one.partition === "undetermined" && FILE_UNREAD.has(one.why))),
  );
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

/** When each standard was declared that the record holds no more, whose text it held and that isn't known to be free. */
// canon:8ghvb1 — Undetermined is a first-class answer
function declaredAndGone({ given }: State): readonly (readonly [NormId, number])[] {
  const gone: (readonly [NormId, number])[] = [];
  for (let after: Parameters<typeof normsChangedAfter>[1] = null; ; ) {
    const { changes, next } = normsChangedAfter(given.norms, after, CHANGES);
    for (const one of changes)
      if ("norm" in one && one.did === "declared" && one.kept !== false)
        if (!normOf(given.norms, given.whole(), one.norm).ok) gone.push([one.norm, Date.parse(one.at)]);
    if (changes.length < CHANGES) return gone;
    after = next;
  }
}
/** The most changes of norms read at once. */
const CHANGES = 500;

/** When each standard not known to be free was declared whose text is held, or was, and the last of them, `0` where
 *  nothing says when; `null` where the team holds none and held none, so that nothing is asked. */
type Declared = { readonly last: number; readonly of: ReadonlyMap<NormId, number> };
function unfreeDeclared(state: State): Declared | null {
  const { given } = state;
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
  const of = new Map([
    ...unfree.map(({ id, at }) => [id, Date.parse(at)] as const),
    ...declaredAndGone(state).filter(([id]) => !mended.has(id)),
  ]);
  return of.size === 0 && keptTexts(given.norms) === null ? null : { last: Math.max(0, ...of.values()), of };
}

/** A member's word on a file, and when they gave it. */
type Word = { readonly says: SoldText; readonly at: number };
/** What of a case is held to its passages for what the rest of it has, and what is public of it: documents, and archives
 *  that would go along; and, of each document that waits for that, the public files to be opened first (`opens`). */
type HeldBeside = {
  readonly documents: ReadonlySet<string>;
  readonly archives: ReadonlySet<string>;
  readonly opens: ReadonlyMap<string, readonly Id<string>[]>;
};
/** The most that is so of any. */
const mostOf = (shares: Iterable<boolean | null>): boolean | null => {
  const all = [...shares];
  return all.includes(true) ? true : all.includes(null) ? null : false;
};
const filesOf = ({ material, inside }: Reached): readonly string[] => [material, ...(inside ?? [])];
/** What an outsider's file is judged beside: the files that a member opens with it; the mark of those that are public and
 *  left out since nobody can open them, `null` for none, by which a word given without just these is known; and since
 *  when their word is to be. */
type LookAt = { readonly documents: readonly Id<string>[]; readonly lacking: Sha256Hex | null; readonly since: number };
type Files = () => readonly string[];
type Public = () => readonly Reached[];
/** What is known of the texts in some documents, each read once, and of any other as it is asked of. */
class Texts {
  readonly standards: Standards;
  readonly #state: State;
  readonly #reading: ReturnType<typeof textsTogether>;
  readonly #norms = new Map<string, readonly TextIn[]>();
  /** The word that stands on each file, `null` for none. */
  readonly #words = new Map<string, Word | null>();
  readonly #declared: Declared | null;
  /** The archives whose files are asked of, each by itself. */
  readonly #opened = new Set<string>();
  readonly #untold = new Map<string, boolean>();
  readonly #openable = new Map<string, boolean>();
  constructor(state: State, reached: readonly Reached[]) {
    this.#state = state;
    this.#reading = textsTogether(state.given.norms, state.given.whole());
    this.standards = (one) => this.#normsIn(one).filter(({ kind }) => kind === "standard");
    this.#declared = unfreeDeclared(state);
    this.take(reached);
  }
  /** Takes in what is asked of, all at once. */
  take(reached: readonly Reached[]): void {
    this.#open(reached);
    const asked = reached.flatMap(askedOf).filter((one) => !this.#norms.has(one));
    const told = this.#reading.told(asked);
    for (const one of asked) this.#norms.set(one, told.get(one) ?? []);
  }
  #open(reached: readonly Reached[]): void {
    for (const one of reached.flatMap(({ opened }) => opened)) this.#opened.add(one);
  }
  #normsIn(one: string): readonly TextIn[] {
    const norms = this.#norms.get(one) ?? this.#reading.told([one]).get(one) ?? [];
    this.#norms.set(one, norms);
    return norms;
  }
  /** Whether a member could give a word on a file now. */
  #isOpenable(one: string): boolean {
    const { given } = this.#state;
    const is = this.#openable.get(one) ?? soldTextAskable(given.renditions, given.whole(), one as Id<string>);
    this.#openable.set(one, is);
    return is;
  }
  /** The word that stands on a file, or on several together, given without those that are `lacking`, `null` for none. */
  #wordOn(documents: readonly string[], lacking: Sha256Hex | null = null): Word | null {
    const { given } = this.#state;
    const [word] = soldTextWords(given.renditions, given.whole(), [
      { documents: documents as readonly Id<string>[], lacking },
    ]);
    return word?.ofThisFile === true ? { says: word.says, at: Date.parse(word.at) } : null;
  }
  #word(one: string): Word | null {
    if (this.#declared === null) return null;
    let word = this.#words.get(one);
    if (word === undefined) {
      word = this.#wordOn([one]);
      this.#words.set(one, word);
    }
    return word;
  }

  /** What a member's word says of whether a whole copy stands in a file, `null` where none says it: the word on the file,
   *  else that on the archive that has it, else that on all the files it was asked of with. Whoever looked before a
   *  standard was declared may not have known that it is sold: `norm`, or any where none is named. */
  // canon:86xy7f — An outsider's reply that holds a whole standard that is sold is listed as received, without its text, and the sender asked to send it again without it
  // canon:8ghvb1 — Undetermined is a first-class answer
  #said(one: string, archive: string, norm: NormId | null = null, onAll: Word | null = null): SoldText | null {
    const last = this.#declared?.last ?? 0;
    for (const word of [this.#word(one), this.#word(archive), onAll]) {
      if (word === null) continue;
      const declared = word.says === "none" || norm === null ? last : (this.#declared?.of.get(norm) ?? last);
      if (word.says === "whole" || word.at > declared) return word.says;
    }
    return null;
  }
  /** Whether it can't be told what stands in a file, by the file alone. */
  #isUntold(one: string, itself: boolean): boolean {
    if (this.#declared === null || this.#opened.has(one)) return false;
    const key = `${itself} ${one}`;
    const is = this.#untold.get(key) ?? isUntold(this.#state, this.#normsIn(one), one, itself);
    this.#untold.set(key, is);
    return is;
  }
  /** The document and each file in it of which it can't be told what stands there, with what a member's word says. */
  untold(
    { material, inside, goes }: Reached,
    onAll: Word | null = null,
  ): readonly (readonly [document: string, said: SoldText | null])[] {
    if (goes === null) return [];
    const all = [
      ...(this.#isUntold(material, goes === "itself") ? [material] : []),
      ...(inside ?? []).filter((one) => this.#isUntold(one, true)),
    ];
    return all.map((one) => [one, this.#said(one, material, null, onAll)]);
  }
  /** What a member found of such a text in a file, by the word on that file itself. */
  // canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
  #found(one: string): SoldText | null {
    const says = this.#word(one)?.says ?? "none";
    return says === "none" ? null : says;
  }
  /** What a member found in a document and in each file in it. */
  #foundIn = (reached: Reached): readonly (SoldText | null)[] =>
    reached.goes === null ? [] : filesOf(reached).map((one) => this.#found(one));
  /** Whether a member says that such a text stands in a document. */
  isSaidHeld = (reached: Reached): boolean => this.#foundIn(reached).some((found) => found !== null);

  /** What files that go out add to what is public, of each standard that they add to; what is public is asked for only
   *  where they have a part of one. */
  #adds(out: Files, going: readonly string[]): ReturnType<ReturnType<typeof textsTogether>["together"]> {
    const alone = this.#declared === null ? new Map() : this.#reading.together([], going);
    if (alone.size === 0) return alone;
    const before = out();
    return before.length === 0 ? alone : this.#reading.together(before, going);
  }
  #hasPart = (file: string): boolean => this.#adds(NOTHING, [file]).size > 0;
  /** The document and each file in it of which it can't be told how much of such a text is there, with what a member's word
   *  says, which is never that there is none: a quotation that somebody found has no measure. */
  // canon:8ghvb1 — Undetermined is a first-class answer
  #unknownOf(reached: Reached): ReturnType<Texts["untold"]> {
    const { material, inside } = reached;
    const itself = inside === null ? ([[material, this.#said(material, material)]] as const) : [];
    return [...itself, ...this.untold(reached)].filter(([, said]) => said !== "none");
  }
  /** Whether a member alone found a part in a file nobody could read, which can't be joined with any other. */
  // canon:8ghvb1 — Undetermined is a first-class answer
  #isUnjoined = (file: string): boolean => this.#found(file) === "quoted" && this.#isUntold(file, true);
  /** Whether the files of an archive have a whole copy between them, `null` where that can't be told; `false` too of what
   *  one of them has by itself, which is said of that one. */
  // canon:86xy7f — An outsider's reply that holds a whole standard that is sold is listed as received, without its text, and the sender asked to send it again without it
  #inOne(archive: string, inside: readonly string[]): boolean | null {
    if (inside.length === 0) return false;
    const files = [archive, ...inside];
    const wholes = [...this.#adds(NOTHING, files)].map(([norm, { whole }]) =>
      files.some((one) => this.#adds(NOTHING, [one]).get(norm)?.whole === whole) ? false : whole,
    );
    const parts = files.some(this.#isUnjoined)
      ? files.filter((one) => this.#isUnjoined(one) || this.#hasPart(one)).length
      : 0;
    return mostOf([...wholes, parts > 1 ? null : false]);
  }

  /** Whether a document is an archive with a file in it that holds such a text, or may, or of which that can't be told, or
   *  whose files do together. */
  // canon:8ghvb1 — Undetermined is a first-class answer
  isInsideHeld = ({ material, inside }: Reached): boolean =>
    inside === null ||
    inside.some((one) => this.standards(one).some(isHeldTo)) ||
    this.#inOne(material, inside) !== false;
  /** Whether the archive that would go along with a document stays: a file in it holds such a text, by its own words or a
   *  member's, or may, and no member's word says that none does; or its files do together. */
  isArchiveHeldBack({ archive }: Reached): boolean {
    if (archive === null) return false;
    const { document, files } = archive;
    const isHeld = (one: string): boolean =>
      this.standards(one).some(isHeldTo) ||
      this.#found(one) !== null ||
      (this.#isUntold(one, true) && this.#said(one, document) !== "none");
    return [document, ...files].some(isHeld) || this.#inOne(document, files) !== false;
  }
  /** What of a case is held to its passages for what stands in the rest of it, and is public of it: of all that would go
   *  along whole, taken in with what is public one after another, what has least first, each that brings a standard to
   *  half, or adds to that. */
  // canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
  heldBeside(reached: readonly Reached[], out: Public): HeldBeside {
    const held = { documents: new Set<string>(), archives: new Set<string>(), opens: new Map<string, Id<string>[]>() };
    const isWhole = (one: Reached): boolean =>
      one.goes !== null &&
      heldToIn(this.standards, one).length === 0 &&
      !this.isInsideHeld(one) &&
      !this.isSaidHeld(one);
    const all = [
      ...reached.filter(isWhole).map((one) => ({ into: held.documents, of: one.material, files: filesOf(one) })),
      ...reached.flatMap((one) =>
        one.archive === null || this.isArchiveHeldBack(one)
          ? []
          : [{ into: held.archives, of: one.archive.document, files: [one.archive.document, ...one.archive.files] }],
      ),
    ].flatMap((one) => {
      const has = [...this.#adds(NOTHING, one.files).values()].reduce((sum, { adds }) => sum + adds, 0);
      return this.#adds(NOTHING, one.files).size === 0 ? [] : [{ ...one, has }];
    });
    const there = all.length === 0 ? [] : out();
    const isPublic = [...there.flatMap(filesOf)];
    for (const { into, of, files } of all.sort((a, b) => a.has - b.has)) {
      const first = this.#besideTeam(
        () => there,
        () => isPublic,
        files,
      );
      if (first === null || (first.length > 0 && into === held.archives)) into.add(of);
      else isPublic.push(...files);
      if (first !== null && first.length > 0) held.opens.set(of, [...first]);
    }
    return held;
  }
  /** Of files that the team adds to what is public of a case: `null` where they are held for what that has, since they add
   *  to half of a standard, or since nobody can say how much of it is there; else the public files that a member opens
   *  first, each by itself, none where they go. */
  // canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
  // canon:8ghvb1 — Undetermined is a first-class answer
  #besideTeam(there: Public, out: Files, files: readonly string[]): readonly Id<string>[] | null {
    const adds = [...this.#adds(out, files).values()];
    if (adds.length === 0) return [];
    if (adds.some(({ whole }) => whole !== false)) return null;
    this.#open(there());
    const unknown = there().flatMap((one) => this.#unknownOf(one));
    const isNobodys = ([one, said]: (typeof unknown)[number]): boolean => said !== null || !this.#isOpenable(one);
    return unknown.some(isNobodys) ? null : [...new Set(unknown.map(([one]) => one as Id<string>))];
  }

  /** What an outsider's file is to be looked at with, of what they have in public on that docket, `null` where nobody has
   *  to: where it brings a standard to nearly all, what has a part of that; and where that can't be told, since it can't be
   *  told of this one or of one that is public, each such and whatever has a part. */
  // canon:86xy7f — An outsider's reply that holds a whole standard that is sold is listed as received, without its text, and the sender asked to send it again without it
  // canon:8ghvb1 — Undetermined is a first-class answer
  #beside(reached: Reached, sent: () => readonly Reached[]): LookAt | null {
    if (this.#declared === null) return null;
    const files = filesOf(reached);
    const isUnknown = this.#unknownOf(reached).length > 0;
    if (!isUnknown && !files.some(this.#hasPart)) return null;
    const before = sent();
    // What is public already adds nothing.
    if (before.some(({ material }) => material === reached.material)) return null;
    this.take(before);
    const adds = this.#adds(() => before.flatMap(filesOf), files);
    const lookAt = (those: readonly Reached[], since: number): LookAt => {
      const all = those.map(({ material }) => material as Id<string>);
      const documents = all.filter((one) => this.#isOpenable(one));
      const closed = all.filter((one) => !this.#isOpenable(one)).sort();
      return { documents, lacking: closed.length === 0 ? null : sha256(closed.join("\n")), since };
    };
    const { last, of } = this.#declared;
    const unknown = isUnknown || adds.size > 0 ? before.filter((one) => this.#unknownOf(one).length > 0) : [];
    if (isUnknown || unknown.length > 0) {
      const those = before.filter((one) => unknown.includes(one) || filesOf(one).some(this.#hasPart));
      return those.length === 0 ? null : lookAt(those, last);
    }
    const brought = [...adds].filter(([, { brings }]) => brings);
    const among = new Set(brought.flatMap(([, one]) => one.among));
    const those = before.filter((one) => filesOf(one).some((file) => among.has(file)));
    return those.length === 0 ? null : lookAt(those, Math.max(...brought.map(([norm]) => of.get(norm) ?? last)));
  }

  /** Whether a case would hold a document back, and whether a whole copy of such a standard is in it, each `null` where
   *  that can't be told and no member's word answers, and what is then to be opened with it: judged beside what is
   *  public of the case for what the team adds, and beside what they sent before for what an outsider sent. */
  // canon:86xy7f — An outsider's reply that holds a whole standard that is sold is listed as received, without its text, and the sender asked to send it again without it
  // canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
  known(reached: Reached, by: { readonly team: Public } | { readonly sent: () => readonly Reached[] }): SoldTextKnown {
    const { material, inside } = reached;
    const look = "sent" in by ? this.#beside(reached, by.sent) : null;
    const word = look === null ? null : this.#wordOn([material, ...look.documents], look.lacking);
    const isAnswered = look === null || (word !== null && (word.says === "whole" || word.at > look.since));
    const onAll = isAnswered ? word : null;
    const untold = this.untold(reached, onAll);
    const own = heldToIn(this.standards, reached);
    const there = "team" in by ? by.team : null;
    const first = there === null ? [] : this.#besideTeam(there, () => there().flatMap(filesOf), filesOf(reached));
    const isHeld = own.length > 0 || this.isInsideHeld(reached) || this.isSaidHeld(reached) || first === null;
    const isOwnAsked = untold.some(([, said]) => said === null);
    const heldBack = isHeld ? true : isOwnAsked || first.length > 0 ? null : false;
    const wholes = [
      ...own.map(({ id, whole }) => [whole, this.#said(material, material, id, onAll)] as const),
      ...(inside ?? []).flatMap((one) =>
        this.standards(one)
          .filter(isHeldTo)
          .map(({ id, whole }) => [whole, this.#said(one, material, id, onAll)] as const),
      ),
      ...(inside === null ? [[null, this.#said(material, material, null, onAll)] as const] : []),
      ...untold.map(([, said]) => [null, said] as const),
      ...this.#foundIn(reached).map((found) => [false, found] as const),
      [this.#inOne(material, inside ?? []), this.#said(material, material, null, onAll)] as const,
      [isAnswered ? false : null, onAll?.says ?? null] as const,
    ];
    if (wholes.some(([whole, said]) => whole === true || said === "whole"))
      return { heldBack, whole: true, lookWith: [], lacking: null };
    const isUnknown = wholes.some(([whole, said]) => whole === null && said === null);
    const isAsked = "team" in by ? heldBack === null : isUnknown;
    const lookWith = "team" in by ? (isOwnAsked ? [] : (first ?? [])) : (look?.documents ?? []);
    return {
      ...{ heldBack, whole: isUnknown ? null : false },
      ...{ lookWith: isAsked ? lookWith : [], lacking: isAsked ? (look?.lacking ?? null) : null },
    };
  }
}
const NOTHING: Files = () => [];
const NONE: Public = () => [];

/** How a document travels where its file goes along, or a copy of it. */
const CARRIED: ReadonlySet<string> = new Set(["whole", "photo_copy", "cleaned_copy", "covered_copy"]);
/** What the team published of a case with its file, in its editions up to `last` and on its docket, and the files in each:
 *  one publication, to which whatever is added counts. What only passages stand in for isn't among it. */
// canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
function publicOf(state: State, of: string | null, last: number): Public {
  if (of === null) return NONE;
  let there: readonly Reached[] | null = null;
  return () => {
    there ??= teamsPublic(state, of as Id<"CASE">, last);
    return there;
  };
}
function teamsPublic(state: State, of: Id<"CASE">, last: number): readonly Reached[] {
  const { publication, docket, provenance, whole } = state.given;
  const documents = new Map<string, Reached["goes"]>();
  const add = (document: string, isCopy: boolean): void =>
    void documents.set(document, isCopy && documents.get(document) !== "itself" ? "copy" : "itself");
  for (const { edition } of editionsOf(publication, of)) {
    const at = { case: of, edition };
    const signed = edition > last ? null : editionAsSigned(publication, at);
    const removed = removedFrom(publication, at);
    const gone = new Set<string>(removed.ok ? removed.value?.by.map(({ material }) => material) : []);
    for (const { is, document, sha256, travels } of signed?.ok ? signed.value.document.materials : []) {
      if (is === "observation" || !CARRIED.has(travels.as) || gone.has(sha256)) continue;
      add(document, travels.as !== "whole");
      const archive = travels.as === "whole" ? travels.container : null;
      for (const held of archive === null || gone.has(archive) ? [] : receiptsOf(provenance, whole(), archive))
        add(held.document, false);
    }
  }
  for (let after: PublishedPosition | null = null; ; ) {
    const page: ReturnType<typeof docketOf> = docketOf(docket, of, after, LISTED);
    if (!page.ok) break;
    for (const { entry, copyDeleted, says } of page.value.items) {
      const { body } = says.entry;
      if ((body.kind !== "outcome" && body.kind !== "disclosure") || !body.captured?.carried) continue;
      const document = copyDeleted === null ? documentBroughtBy(docket, { case: of, entry }) : null;
      if (document !== null) add(document, body.captured.copy !== null);
    }
    after = page.value.next;
    if (after === null) break;
  }
  return [...documents].map(([one, goes]) => ({ ...asHeld(state, one), goes }));
}
/** A document with its files, as it is held. */
function asHeld(state: State, material: string): Reached {
  const opened = new Set<string>();
  const inside = filesHeld(state, material, opened);
  return { material, behind: [], inside, archive: null, opened: [...opened], goes: "itself" };
}

/** The mark of how each document of a case is held to such texts, and each archive with them, and of what can't be told
 *  of a file in it, with the member's word that answers: it moves with what came in or was read since too, of which no
 *  feed tells. It is made with the project's secret, since it leaves with the case as it was prepared, and whoever
 *  tried each document with each standard could else learn which matches one expunged. `null` where no secret is held. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
function markOf(
  state: State,
  project: string,
  { texts, beside }: { readonly texts: Texts; readonly beside: HeldBeside },
  reached: readonly Reached[],
): Sha256Hex | null {
  return state.under(
    project,
    JSON.stringify(
      reached.map((one) => [
        one.material,
        beside.documents.has(one.material),
        beside.opens.get(one.material) ?? [],
        one.archive !== null && beside.archives.has(one.archive.document),
        [...new Set(heldToIn(texts.standards, one).map((held) => `${isSaid(held)} ${held.id}`))].sort(),
        texts.isInsideHeld(one),
        texts.isArchiveHeldBack(one),
        texts.untold(one),
        texts.isSaidHeld(one),
      ]),
    ),
  );
}
type Marked = Pick<Pins, "project" | "editions" | "case"> & { readonly materials: readonly Reached[] };
export function textsMark(state: State, { project, materials, editions, case: of }: Marked): Sha256Hex | null {
  const texts = new Texts(state, materials);
  // The edition itself, once it is published, isn't what it was added to.
  const last = Math.max(0, ...editions.flatMap((one) => (one.case === of ? [one.edition] : [])));
  const beside = texts.heldBeside(materials, publicOf(state, of, last));
  return markOf(state, project, { texts, beside }, materials);
}
/** The same of the papers that the case was judged by and doesn't carry, with what it carries, beside which they were
 *  counted, where it names a rule as left out; `null` where it names none. */
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
export function textsOfNamed(state: State, pins: Omit<Pins, "namedTexts">): Sha256Hex | null {
  if (pins.named.length === 0) return null;
  const alone = pins.judgedAlone.map((one) => ({
    ...asHeld(state, one),
    behind: materialBehind(state.given.evidencing, one as Id<string>),
  }));
  return textsMark(state, { ...pins, materials: [...pins.materials, ...alone] });
}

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
  private_list: null,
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
      const files = await filesTold(making, document, opened);
      return files === null ? null : { document, files };
    }
  return null;
}
/** What the files of a document that is an archive itself are held as (`filesTold`). It is asked of whatever would go along
 *  with its own file, or a copy of it; of any other nothing goes that could hold a text. */
const insideOf = async (
  making: Making,
  { material, travels }: Stated,
  opened: Set<string>,
): Promise<readonly string[] | null> =>
  (travels.as === "whole" && travels.is === "document") ||
  travels.as === "cleaned_copy" ||
  travels.as === "covered_copy"
    ? filesTold(making, material, opened)
    : [];
type Archive = NonNullable<MaterialPin["archive"]>;
/** In whose sight something is asked. */
type Asking = Pick<Making, "state" | "ctx">;
/** The most entries of an archive listed at once. */
const LISTED = 200;
/** A page of an archive's files, as it is asked for and as it is answered. */
type PageAsked = { readonly document: string; readonly after: string | null };
type PageListed = ReturnType<typeof filesInArchive> | Awaited<ReturnType<typeof listedTo>>;
/** The documents that an archive's files are held as, and those in an archive among them; none for what is no archive,
 *  and `null` where one isn't told, or where an archive holds itself. Each that is one is put into `opened`. Whoever
 *  goes through it answers each page, by waiting or not. */
function* filesIn(
  archive: string,
  opened: Set<string>,
  above: readonly string[] = [],
): Generator<PageAsked, readonly string[] | null, PageListed> {
  if (above.includes(archive)) return null;
  const files: string[] = [];
  for (let after: string | null = null; ; ) {
    const listed: PageListed = yield { document: archive, after };
    if (!listed.ok) return listed.code === "not_an_archive" ? [] : null;
    if (listed.value.refused !== null || listed.value.waits !== null) return null;
    opened.add(archive);
    const { items, next }: { readonly items: readonly ArchiveEntry[]; readonly next: string | null } =
      listed.value.entries;
    for (const { state } of items) {
      if (state.entry === "no_file") continue;
      const document = "document" in state ? state.document : null;
      const inside = document === null ? null : yield* filesIn(document, opened, [...above, archive]);
      if (document === null || inside === null) return null;
      files.push(document, ...inside);
    }
    if (next === null) return files;
    after = next;
  }
}
/** A page of an archive's files as a call is told of them. */
const listedTo = ({ state, ctx }: Asking, page: PageAsked) =>
  call(state.given.ops, ctx, archiveEntries, { ...page, state: null, limit: LISTED });
/** The files of an archive that a call is told of. */
async function filesTold(asking: Asking, archive: string, opened: Set<string>): Promise<readonly string[] | null> {
  const files = filesIn(archive, opened);
  for (let page = files.next(); ; page = files.next(await listedTo(asking, page.value)))
    if (page.done) return page.value;
}
/** The files of an archive as it is held, for no caller. */
function filesHeld({ given }: State, archive: string, opened: Set<string>): readonly string[] | null {
  const files = filesIn(archive, opened);
  for (let page = files.next(); ; ) {
    if (page.done) return page.value;
    const { document, after } = page.value;
    page = files.next(filesInArchive(given.gathering, document as Id<string>, after, LISTED));
  }
}

/** The case that a draft is the next edition of, `null` for a new one; and every edition of it there is. */
const caseOf = ({ stands }: Pick<Making["asked"]["draft"], "stands">): string | null =>
  stands.as === "new_case" ? null : stands.case;
const LAST = Number.POSITIVE_INFINITY;
/** The texts that may not be free, of every standard held; and how the case's own documents are held to them. */
export class UnfreeTexts {
  readonly #making: Making;
  readonly #reached: ReadonlyMap<string, Reached>;
  readonly #texts: Texts;
  readonly #beside: HeldBeside;
  readonly #known = new Map<NormId, Unfree>();
  private constructor(making: Making, reached: readonly Reached[]) {
    [this.#making, this.#texts] = [making, new Texts(making.state, reached)];
    this.#reached = new Map(reached.map((one) => [one.material, one]));
    this.#beside = this.#texts.heldBeside(reached, publicOf(making.state, caseOf(making.asked.draft), LAST));
    making.rests.texts = markOf(making.state, making.project, { texts: this.#texts, beside: this.#beside }, reached);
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
  async heldTo(its: Stated): Promise<PassagesOnly | null> {
    const { material, stated } = its;
    const reached = this.#reached.get(material);
    const known: Unfree[] = [];
    for (const held of reached === undefined ? [] : heldToIn(this.#texts.standards, reached))
      known.push(isSaid(held) ? await this.#unfreeOf(held.id) : UNTOLD);
    if (reached !== undefined && (this.#texts.isInsideHeld(reached) || this.#texts.isSaidHeld(reached)))
      known.push(UNTOLD);
    // Nor does one go whose owner may not see a public file that is to be opened first: which that is isn't told.
    const isSeen = (one: Id<string>) => soldTextAskable(this.#making.state.given.renditions, this.#making.ctx, one);
    if (this.#beside.documents.has(material) || !(this.#beside.opens.get(material) ?? []).every(isSeen))
      known.push(UNTOLD);
    // Of several, one that says most of how the text may be had.
    const one =
      known.find(({ access }) => access !== "undetermined") ?? known.find((one) => one.citedAs !== null) ?? known[0];
    if (one === undefined) return null;
    const name = one.citedAs ?? nameTold(this.#making, its, (await heldAs(this.#making, material))?.name ?? null);
    return passagesOnly(name ?? stated, one.access);
  }
  /** The files that a member has to open before a document goes along: itself, or those in it where it is an archive; and
   *  public ones of the case, where nobody can tell how much of a text this one adds to is there. */
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
  toOpen({ material }: Stated): readonly Id<string>[] {
    const reached = this.#reached.get(material);
    const untold = reached === undefined ? [] : this.#texts.untold(reached);
    const own = untold.flatMap(([document, said]) => (said === null ? [document as Id<string>] : []));
    return [...own, ...(this.#beside.opens.get(material) ?? [])];
  }
  /** The archive that travels with a document, `null` for none, for one that has a file in it that holds such a text, or
   *  may, for one of which that can't be told, and for one held for what the rest of the case has. */
  archiveWith({ material, travels }: Stated): Sha256Hex | null {
    const reached = this.#reached.get(material);
    if (reached === undefined || reached.archive === null || this.#texts.isArchiveHeldBack(reached)) return null;
    if (this.#beside.archives.has(reached.archive.document)) return null;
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

// ---- for a docket ----

/** What fills the slot of `slice/docket`: what is known of each document's text, by the judgment a case is held to, the
 *  texts and the members' words as they stand now. What stands behind a document tells of it whoever may see that, and
 *  whether or not it is held still, as of a case's own. */
// canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
// canon:86xy7f — An outsider's reply that holds a whole standard that is sold is listed as received, without its text, and the sender asked to send it again without it
export const soldTextOf =
  (state: State): SoldTextReader =>
  (asked) => {
    const held = new Map<string, Omit<Reached, "goes">>();
    const reachedAs = (material: Id<string>, itself: boolean): Reached => {
      let one = held.get(material);
      if (one === undefined) {
        one = { ...asHeld(state, material), behind: materialBehind(state.given.evidencing, material) };
        held.set(material, one);
      }
      return { ...one, goes: itself ? "itself" : "copy" };
    };
    const cases = new Map<string, Public>();
    const all = asked.map((one) => ({ one: reachedAs(one.document, one.itself), whose: one }));
    const texts = new Texts(
      state,
      all.map(({ one }) => one),
    );
    return all.map(({ one, whose }) => {
      if (!("case" in whose))
        return texts.known(one, { sent: () => whose.sentHere().map((sent) => reachedAs(sent, true)) });
      const team = cases.get(whose.case) ?? publicOf(state, whose.case, LAST);
      cases.set(whose.case, team);
      return texts.known(one, { team });
    });
  };

/** Whether words read of a document may be those of a text not known to be free, or of one from which they came: by the
 *  judgment that holds the document itself to its passages, a member's word that such a text stands there included, asked
 *  at once and in nobody's sight. What reads as text is no archive, so no file is looked for in it, and what is attached
 *  to it says nothing of its own words. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:8ghvb1 — Undetermined is a first-class answer
export const tellsUnfree = (state: State, document: Id<string>): boolean =>
  unfreeAmong(state, [document], null).has(document);
/** Those of these documents, those among them too that bring such a text to half, taken together with what is public of
 *  the case that the draft they are of is the next edition of, `null` where they are of none. */
export function unfreeAmong(
  state: State,
  documents: readonly string[],
  draft: Parameters<typeof caseOf>[0] | null,
): ReadonlySet<string> {
  const reached = documents.map(
    (material): Reached => ({
      material,
      behind: materialBehind(state.given.evidencing, material as Id<string>),
      inside: [],
      archive: null,
      opened: [],
      goes: "copy",
    }),
  );
  const texts = new Texts(state, reached);
  const beside = texts.heldBeside(reached, publicOf(state, draft === null ? null : caseOf(draft), LAST));
  const isUnfree = (one: Reached) =>
    heldToIn(texts.standards, one).length > 0 ||
    texts.isSaidHeld(one) ||
    beside.documents.has(one.material) ||
    beside.opens.has(one.material);
  return new Set(reached.filter(isUnfree).map(({ material }) => material));
}

/** Whether a norm declared since a case was prepared bears on how a document of it travels, a file in it, or an
 *  archive that travels with one: it is a standard, and its text lies in it, or may. That may be free no more, or free
 *  now; and one that a later norm answers for since bore on it all the same. `null` where it can't be told. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export function bearsOnText(state: State, id: NormId, { materials }: Pins): boolean | null {
  const norm = normOf(state.given.norms, state.given.whole(), id);
  if (!norm.ok) return null;
  if (norm.value.kind !== "standard" || norm.value.held.state !== "text") return false;
  const asked = materials.flatMap(askedOf);
  const told = normsByDocument(state.given.norms, state.given.whole(), asked);
  return asked.some((one) => told.get(one)?.some((standard) => standard.id === id) === true);
}
