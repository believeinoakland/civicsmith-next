// The document that holds a letter as it was sent: which documents are such, what passages of other documents stand in
// one, and that a passage goes from it too once its own document is expunged. It is the one place that calls
// `intake/withholding`, whose act waits, so what is still to go is kept (`leaving`) and tried until it has gone.
//
// How a passage stands in the document of a letter sent:
//   stands        its document is expunged                      -> leaving (`leave`)
//   stands        the sending is recorded after that            -> leaving, in the same commit
//   leaving       the act is about to be asked for              -> asked
//   asked         the act went through                          -> taken, for good, and named again with each later one
//   asked         no file can be reached, nobody says yet which
//                 documents are letters, or, before locks are
//                 registered, a hold stops it                   -> leaving, a day later
//   asked         the run was stopped before either was kept    -> asked, and asked for by itself first: it may be gone
//   asked         more becomes known to be of its document      -> taken without that, which is leaving
//   leaving       the text of the letter is still to be read    -> leaving, a day later, for a week at most
//   leaving       another one asked for may be gone or not      -> leaving, a day later
//   leaving       the document is held no more, or the sending
//                 was taken back, so that nothing was sent      -> dropped; a sending recorded anew begins it again
//   taken         more is known to be of its document           -> leaving, and named as going again (`knownBy`)
//   stands        it is a quotation of a few letters            -> stands, and the letter is named (`passageElsewhere`)
// Once every sending is taken back after something was taken, the digest of what came is forgotten too (`forgetCame`).
import { INFORMATION_ID, type InformationId } from "@civicsmith/intake-capture";
import { passageText } from "@civicsmith/intake-text";
import {
  asItCame,
  forgetAsItCame,
  MACHINE_BEGINS,
  MACHINE_ENDS,
  type PassageGoing,
  removePassage,
} from "@civicsmith/intake-withholding";
import { type Id, instantAt, parseId, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible, wholeExpunging } from "@civicsmith/kernel-record";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { entryOf } from "@civicsmith/slice-action";
import type * as C from "../contract.ts";
import {
  type Bared,
  type Blank,
  bared,
  bareWords,
  cutOut,
  type Gone,
  located,
  type Place,
  placeOf,
  type Stretch,
} from "./cutting.ts";
import { derive } from "./derive.ts";
import type { Eyes } from "./eyes.ts";
import {
  fillsKept,
  type PassageHeld,
  passageAt,
  passagesHeld,
  passageWords,
  said,
  secretOf,
  sentBy,
  type VersionHeld,
  versionsHeld,
} from "./held.ts";
import { add, keep, runIn, State } from "./state.ts";
import { FORGETTING, LEAVING, PASSAGE, SENDING, TAKEN } from "./tables.ts";
import { accept, jsonOf, must, partsFilled, STATEMENT, spelled } from "./values.ts";
import { keepPassages, type PassageKept } from "./write.ts";

// ---- which documents ----

/** What was taken out of a document, by the documents whose words went, in the order they did, each with the passages
 *  that were known to be of it then; one has several where more of it became known later. */
const takenFrom = (state: State, document: Id<string>) =>
  state.rows(sql`SELECT source, known FROM ${TAKEN} WHERE document = ${document} ORDER BY write_order`).map((row) => ({
    source: row.source as unknown as Id<string>,
    known: new Set(jsonOf<readonly string[]>(row.known)),
  }));
/** By what it is kept that a passage was known, from its own mark, which this copy alone can read: that very one, and
 *  whatever has its words. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
const knownBy = ({ at, length, digest }: Pick<PassageHeld, "at" | "length" | "digest">) => {
  const mark = `${length}.${digest}`;
  return { itself: sha256(`${at} ${mark}`).slice(0, 24), words: sha256(mark).slice(0, 24) } as const;
};
const isKnown = (known: ReadonlySet<string>, passage: Parameters<typeof knownBy>[0]): boolean =>
  Object.values(knownBy(passage)).some((one) => known.has(one));
/** What is known now to be of one document, and so goes with it from another at once: its passages there, and those of
 *  any text of the team's, but for words that the letter there has from another document too, since those stay. */
function knownOf(state: State, document: Id<string>, source: Id<string>): readonly string[] {
  const there = passagesSent(state, document);
  const [mine, others] = [true, false].map((is) => there.filter(({ of }) => of.includes(source) === is));
  const stays = new Set(others?.map((one) => knownBy(one).words));
  const rows = state.rows(sql`SELECT DISTINCT length, digest FROM ${PASSAGE} WHERE source = ${source}`);
  const words = rows.map(({ length, digest }) => knownBy({ at: "", length: Number(length), digest: String(digest) }));
  return [
    ...(mine ?? []).map((one) => knownBy(one).itself),
    ...words.flatMap((one) => (stays.has(one.words) ? [] : [one.words])),
  ].sort();
}
/** A document is a letter sent while the entry of a sending recorded here stands by it, and for good once a passage was
 *  taken out of it, since it holds no longer what came, though a run was stopped before that was kept. */
// canon:ej45e4 — A member sends by the venue's own means, and records the sending with the bytes sent
export const lettersAsSent: typeof C.lettersAsSent = (handle) => (document) => isLetter(State.of(handle), document);
export const isLetter = (state: State, document: Id<string>): boolean =>
  wasCut(state, document) || sendingsStanding(state, document).length > 0;
/** Whether a passage was taken out of a document. */
export const wasCut = (state: State, document: Id<string>): boolean =>
  takenFrom(state, document).length > 0 || (askedFor(state, document).length > 0 && gaveWay(state, document));
/** What was asked for with nothing kept yet of what came of that. */
const askedFor = (state: State, document: Id<string>): readonly Row[] =>
  state.rows(sql`SELECT source FROM ${LEAVING} WHERE document = ${document} AND asked = 1`);
function gaveWay(state: State, document: Id<string>): boolean {
  const came = asItCame(state.given.withholding, state.given.whole(), document);
  return came.ok && came.value !== null;
}
const sendingsStanding = (state: State, document: Id<string>) =>
  sentBy(state, document).filter(({ entry }) => {
    const held = entryOf(state.given.actions, state.given.whole(), entry);
    return held.ok && held.value.stands;
  });
/** The versions that a document holds as they were sent, each once: by the sendings that stand, or, where none does any
 *  more, by those that were recorded. */
function lettersIn(state: State, document: Id<string>): readonly VersionHeld[] {
  const standing = sendingsStanding(state, document);
  const sent = standing.length > 0 ? standing : sentBy(state, document);
  return [...new Map(sent.map(({ version }) => [version.act, version] as const)).values()];
}
/** The documents of letters sent of a text in which a short quotation of an expunged document stays. */
// canon:1kgn89 — A passage of under 16 letters goes from a sent letter only where Civicsmith filled it in, and the member is told that it may stand elsewhere
const quotingStill = (state: State, text: string): readonly InformationId[] =>
  state.rows(sql`SELECT DISTINCT document FROM ${SENDING} WHERE outgoing = ${text}`).flatMap((row) => {
    const document = must(parseId(INFORMATION_ID, String(row.document)), "the document of a letter");
    const isStill = passagesSent(state, document).some(
      (one) => one.isShort && one.of.some((of) => wholeExpunging(state.given.record, of) !== null),
    );
    return isStill ? [document] : [];
  });
/** The passages that stand in the letters a document holds. */
const passagesSent = (state: State, document: Id<string>): readonly PassageHeld[] =>
  lettersIn(state, document).flatMap((version) => [...passagesHeld(state, version).values()].flat());
/** The documents that might hold a passage still that went from a letter sent, the letter's own among them, or that hold a
 *  short quotation that stayed there, those a call sees alone: that there is another is told of none of the rest, which is nothing the letter draws on. */
export const passageElsewhere = (eyes: Eyes, text: string): readonly InformationId[] => [
  ...new Set(
    [
      ...eyes.state
        .rows(
          sql`SELECT DISTINCT k.elsewhere FROM ${TAKEN} k JOIN ${SENDING} s ON s.document = k.document WHERE s.outgoing = ${text}`,
        )
        .flatMap((row) => jsonOf<InformationId[]>(row.elsewhere)),
      ...quotingStill(eyes.state, text),
    ].filter((one) => heldAndVisible(eyes.state.given.record, eyes.ctx, one).ok && !eyes.tells(one)),
  ),
];

// ---- the text of one ----

type Parts = readonly {
  readonly text: string;
  readonly machineRead: boolean;
  readonly legibility: { readonly partlyLegible: boolean } | null;
}[];
type Read = {
  readonly parts: Parts;
  /** Whether all that the document holds was read. */
  readonly isWhole: boolean;
  /** The days that the notes of a copy give. */
  readonly days: readonly string[];
};
/** What was read of a document, its pages one after another where one answer can't carry it whole. */
function partsRead(state: State, document: Id<string>): Omit<Read, "days"> | "waiting" | null {
  const { texts, whole } = state.given;
  const all = passageText(texts, whole(), document, { kind: "document", ref: "document" });
  if (all.ok) return { parts: all.value.parts, isWhole: all.value.read === "whole" };
  if (all.code === "text_waiting" || all.code === "document_not_in_use") return "waiting";
  if (all.code !== "passage_over") return null;
  const parts: Parts[number][] = [];
  let isWhole = true;
  for (let page = 0; ; page += 1) {
    const one = passageText(texts, whole(), document, { kind: "pdf-page", ref: `page ${page + 1}`, page });
    if (!one.ok) return one.code === "place_outside" && page > 0 ? { parts, isWhole } : null;
    parts.push(...one.value.parts);
    isWhole &&= one.value.read === "whole";
  }
}
/** What was read of a document, without the head that a copy has in the place of the file that was sent, and its notes
 *  of what a machine had read, which its parts tell. `null` where its words can't be told, and `waiting` where they are
 *  still to be read. */
function readOf(state: State, document: Id<string>): Read | "waiting" | null {
  const { whole, withholding } = state.given;
  const read = partsRead(state, document);
  if (read === null || read === "waiting") return read;
  const came = asItCame(withholding, whole(), document);
  if (!came.ok) return null;
  if (came.value === null) return { ...read, days: [] };
  const { head, removedOn } = came.value;
  const [first, ...rest] = read.parts;
  if (first === undefined || !first.text.startsWith(head)) return null;
  const parts = [{ ...first, text: first.text.slice(head.length) }, ...rest]
    .map((part) => ({ ...part, text: part.text.replaceAll(MACHINE_BEGINS, "").replaceAll(MACHINE_ENDS, "").trim() }))
    .filter(({ text }) => text !== "");
  return { ...read, parts, days: removedOn };
}
/** The words of a document: all of them; its own alone; or those that a machine read. */
const wordsIn = ({ parts }: Read, which: "all" | "own" | "machine"): Bared =>
  bared(
    parts
      .filter((one) => which === "all" || one.machineRead === (which === "machine"))
      .map(({ text }) => spelled(text))
      .join(APART),
  );
const APART = "\n\n";
/** Where in all the words of a document those stand that a machine read. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
function machineIn({ parts }: Read): readonly Stretch[] {
  const machine: { from: number; to: number }[] = [];
  let from = 0;
  for (const [at, { text, machineRead }] of parts.entries()) {
    const to = from + spelled(text).length;
    const last = machine.at(-1);
    if (machineRead && last !== undefined && parts[at - 1]?.machineRead === true) last.to = to;
    else if (machineRead) machine.push({ from, to });
    from = to + APART.length;
  }
  return machine;
}

/** The words of a version in their order, with a place for each blank that holds passages or whose value is gone; the
 *  places alone once the words are expunged. */
function partsOf(state: State, version: VersionHeld): readonly (string | { readonly blank: string })[] {
  const passages = passagesHeld(state, version);
  const words = said(state, version.act, "words")?.words ?? null;
  if (words === null) return [...passages.keys()].map((blank) => ({ blank }));
  const fills = fillsKept(state, version).map(
    ({ blank, value }) => [blank, passages.has(blank) ? null : value] as const,
  );
  return partsFilled(words, new Map(fills));
}
/** By which document a passage is gone from a letter, or goes now: `null` for one that stays, as a short quotation does.
 *  One that became known to be of a document only after others of that went is still to go. */
type Went = (passage: PassageHeld) => Gone | null;
// canon:1kgn89 — A passage of under 16 letters goes from a sent letter only where Civicsmith filled it in, and the member is told that it may stand elsewhere
function wentFrom(state: State, document: Id<string>, going: readonly Id<string>[]): Went {
  const gone = takenFrom(state, document);
  return (passage) => {
    const { of } = passage;
    if (passage.isShort) return null;
    const before = gone.find(({ source, known }) => of.includes(source) && isKnown(known, passage))?.source;
    if (before !== undefined) return { is: "gone", of: before };
    const now = going.find((source) => of.includes(source));
    if (now === undefined) return null;
    return { is: "goes", of: now, ...(gone.some(({ source }) => source === now) ? { again: true } : {}) };
  };
}
/** The blanks of a version that hold passages, by which each is found in a text of it. */
function blanksOf(state: State, version: VersionHeld, went: Went) {
  const passages = passagesHeld(state, version);
  const parts = partsOf(state, version);
  const beside = (at: number): string => {
    const part = parts[at];
    return typeof part === "string" ? part : "";
  };
  const placed = (held: PassageHeld): Place & { readonly held: PassageHeld } => {
    const { length, digest } = held;
    return { ...(went(held) ?? { is: "stays" }), length, digest, secret: secretOf(state, held), held };
  };
  return parts.flatMap((part, at) => {
    const mine = typeof part === "string" ? undefined : passages.get(part.blank);
    return mine === undefined
      ? []
      : [{ before: beside(at - 1), places: mine.map(placed), after: beside(at + 1) } satisfies Blank];
  });
}

/** What the letters say themselves, between their blanks. */
const ownWords = (state: State, versions: readonly VersionHeld[]): readonly string[] =>
  versions.flatMap((version) => partsOf(state, version).filter((part) => typeof part === "string"));

/** Whose the words of a passage of a document are. Of a letter of the team's own that holds passages, those are of the
 *  documents that the letter had them from, and only the rest is the letter's: where it can't be told which is which,
 *  or where a passage was that is gone, that is said. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export function whoseWords(
  state: State,
  document: Id<string>,
  words: string,
): readonly PassageKept[] | "undetermined" | "expunged" {
  const mine = bareWords(words);
  const went = wentFrom(state, document, []);
  const versions = lettersIn(state, document);
  const blanks = versions.flatMap((version) => blanksOf(state, version, went));
  const own = [{ of: [document], bare: mine }];
  if (blanks.length === 0) return own;
  const read = readOf(state, document);
  if (read === null || read === "waiting" || mine === "") return "undetermined";
  const text = wordsIn(read, "own");
  const { found, missing } = located(text, blanks, ownWords(state, versions), read.days) ?? {
    found: null,
    missing: [],
  };
  // One recorded as sent and taken back may have been recorded by the wrong document.
  if (found === null || missing.length > 0) return sendingsStanding(state, document).length > 0 ? "undetermined" : own;
  const partedAt = (from: number) => {
    const to = from + mine.length;
    const parts: { readonly of: readonly Id<string>[] | null; readonly bare: string }[] = [];
    let at = from;
    for (const one of found.filter((other) => other.from < to && other.to > from)) {
      const [start, end] = [Math.max(from, one.from), Math.min(to, one.to)];
      const { held } = one.place as Place & { readonly held: PassageHeld };
      if (start > at) parts.push({ of: [document], bare: text.bare.slice(at, start) });
      parts.push({ of: one.place.is === "stays" ? held.of : null, bare: text.bare.slice(start, end) });
      at = end;
    }
    return at < to ? [...parts, { of: [document], bare: text.bare.slice(at, to) }] : parts;
  };
  const ways = new Map<string, ReturnType<typeof partedAt>>();
  for (let at = text.bare.indexOf(mine); at !== -1; at = text.bare.indexOf(mine, at + 1)) {
    const way = partedAt(at);
    ways.set(JSON.stringify(way), way);
  }
  const [way] = ways.values();
  if (way === undefined || ways.size > 1) return "undetermined";
  const known = way.flatMap(({ of, bare }) => (of === null ? [] : [{ of, bare }]));
  return known.length === way.length ? known : "expunged";
}

// ---- what is still to go ----

const DAY = 86_400_000;
const inADay = (state: State) => instantAt(state.given.clock.now() + DAY, "millisecond");
/** Notes what is to go from the documents of letters sent: of one text, of the passages of one document, or of all. Only
 *  an expunging takes a passage there. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export function leave(
  state: State,
  tx: Transaction,
  { text = null, source = null }: { readonly text?: string | null; readonly source?: Id<string> | null },
): void {
  for (const [document, of] of leavable(state, { text, source }))
    runIn(
      tx,
      sql`INSERT OR IGNORE INTO ${LEAVING} (document, source, again_at, waited, asked) VALUES (${document}, ${of}, ${state.instant()}, 0, 0)`,
    );
}
/** The documents of letters sent out of which passages of an expunged document weren't taken yet, with that document. A
 *  short quotation, beside whose documents the text itself stands (`keepPassages`), isn't to be taken. */
export const leavable = (
  state: State,
  { text = null, source = null }: { readonly text?: string | null; readonly source?: Id<string> | null },
): readonly (readonly [document: Id<string>, source: Id<string>])[] => {
  const rows = state.rows(
    sql`SELECT DISTINCT s.document, p.* FROM ${PASSAGE} p JOIN ${SENDING} s ON s.outgoing = p.outgoing AND s.version = p.version WHERE (${text} IS NULL OR p.outgoing = ${text}) AND (${source} IS NULL OR p.source = ${source}) AND NOT EXISTS (SELECT 1 FROM ${PASSAGE} q WHERE q.outgoing = p.outgoing AND q.version = p.version AND q.blank = p.blank AND q.place = p.place AND q.source = p.outgoing)`,
  );
  const each = new Map<
    string,
    { readonly pair: readonly [Id<string>, Id<string>]; readonly passages: Parameters<typeof knownBy>[0][] }
  >();
  for (const row of rows) {
    const pair = [String(row.document) as Id<string>, String(row.source) as Id<string>] as const;
    const mine = each.get(pair.join(" ")) ?? { pair, passages: [] };
    mine.passages.push({ at: passageAt(row), length: Number(row.length), digest: String(row.digest) });
    each.set(pair.join(" "), mine);
  }
  return [...each.values()]
    .filter(({ pair: [document, of], passages }) => {
      if (wholeExpunging(state.given.record, of) === null) return false;
      const taken = takenFrom(state, document).filter((one) => one.source === of);
      return passages.some((passage) => !taken.some((one) => isKnown(one.known, passage)));
    })
    .map(({ pair }) => pair);
};

/** What follows a sending's being recorded: a text that was filled from its document has the words that this letter had
 *  from others by those from now on; and what of the letter's own passages went before goes from the document too. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export function followSending(state: State, tx: Transaction, text: string, document: Id<string>): void {
  const filled = state.rows(sql`SELECT DISTINCT outgoing, version, blank FROM ${PASSAGE} WHERE source = ${document}`);
  /** All that the letter has words of: what goes once any of them does, where it can't be told whose words those are, as
   *  the text filled with them goes here once the letter's file gives way for any. */
  const any = [
    document,
    ...lettersIn(state, document).flatMap((version) =>
      [...passagesHeld(state, version).values()].flat().flatMap((one) => one.of),
    ),
  ];
  for (const row of filled) {
    const [of, blank] = [String(row.outgoing), String(row.blank)];
    const version = versionsHeld(state, of).find((one) => one.version === Number(row.version));
    const fill = version && fillsKept(state, version).find((one) => one.blank === blank);
    if (version === undefined || fill === undefined) continue;
    const words = passageWords(state, version, fill);
    const each = fill.passages.map((one, at) => {
      const mine = words[at] ?? null;
      if (!one.of.includes(document)) return { one, others: one.of, bare: mine, whose: [] };
      const told = mine === null ? "undetermined" : whoseWords(state, document, mine);
      const whose = typeof told === "string" || told.length === 0 ? null : told;
      return { one, others: one.of.filter((other) => other !== document), bare: mine, whose };
    });
    if (fill.value !== null && each.every(({ whose }) => whose !== null)) {
      const anew = each.flatMap(({ one, others, bare, whose }): readonly PassageKept[] => {
        if (whose === null || whose.length === 0)
          return [{ of: one.of, bare: bareWords(bare ?? ""), isShort: one.isShort }];
        // What a member changed goes whole, with whatever it was changed from.
        return others.length === 0
          ? whose.map((part) => ({ ...part, isShort: one.isShort }))
          : [
              {
                of: [...others, ...whose.flatMap((part) => part.of)],
                bare: bareWords(bare ?? ""),
                isShort: one.isShort,
              },
            ];
      });
      keepPassages(state, tx, { text: of, version: version.version, blank }, anew);
    }
    // Each stays the passage it is, by its digest, since its words may be gone here or another's place would move.
    else
      for (const { one, whose } of each)
        if (whose === null || whose.length > 0)
          // The text's own name beside them would say that it is a short quotation.
          for (const source of new Set((whose?.flatMap((part) => part.of) ?? any).filter((other) => other !== of)))
            runIn(
              tx,
              sql`INSERT OR IGNORE INTO ${PASSAGE} (outgoing, version, blank, place, source, length, digest, key) VALUES (${of}, ${version.version}, ${blank}, ${one.place}, ${source}, ${one.length}, ${one.digest}, ${one.key})`,
            );
    derive(state, tx, of);
    leave(state, tx, { text: of });
  }
  leave(state, tx, { text });
}

const FOLLOWED = "leaving_followed";
/** Once in a database: all that is still to go, which no copy brings along. */
function followCopy(state: State): void {
  if (state.kept(FOLLOWED) !== null) return;
  state.transact(null, (tx) => {
    leave(state, tx, {});
    keep(tx, FOLLOWED, 1);
    return accept(true);
  });
}

// ---- taking a passage out ----

/** Whether what a letter says itself stands in a text: some words of it that are no other's by chance. */
function isTyped(state: State, version: VersionHeld, text: Bared): boolean {
  const own = ownWords(state, [version]).map(bareWords);
  const some = own.flatMap((one) => (one.length < TOLD ? [] : [one.slice(0, TOLD), one.slice(-TOLD)]));
  return (some.length > 0 ? some : own.filter((one) => one !== "")).some((one) => text.bare.includes(one));
}
const TOLD = 24;
/** The passages of documents that go from a letter, as the blanks of other texts have them too: what one document holds
 *  of another goes from it at once, and it may be recorded later that it was sent for one of those. */
function blanksOfOthers(state: State, sources: readonly Id<string>[], letters: readonly VersionHeld[], went: Went) {
  const mine = new Set(letters.map((one) => `${one.text} ${one.version}`));
  const rows = sources.flatMap((source) =>
    state.rows(sql`SELECT DISTINCT outgoing, version FROM ${PASSAGE} WHERE source = ${source}`),
  );
  const others = new Map(rows.map((row) => [`${row.outgoing} ${row.version}`, row] as const));
  const blanks = [...others].flatMap(([name, row]) => {
    const version = mine.has(name)
      ? undefined
      : versionsHeld(state, String(row.outgoing)).find((one) => one.version === Number(row.version));
    return version === undefined ? [] : blanksOf(state, version, went);
  });
  const going = blanks.filter(({ places }) => places.some((one) => one.is !== "stays"));
  return [...new Map(going.map((one) => [JSON.stringify(one), { ...one, others: true as const }] as const)).values()];
}
/** The words of a letter sent, whole, with the document in the place of each passage that goes or is gone: its document's
 *  own, with those that a machine read labeled. Where those can't be read, or this copy can't tell a passage in them, its
 *  digest being under a secret that it doesn't hold, the letter's own words stand in their place, as left. So they do in
 *  the place of what a machine read, where no more than that, or nothing, was read of the letter there and the passage
 *  isn't in it as it was, so that it may stand there otherwise. `mayStay`, where some of what goes may stand in them yet:
 *  a few words of it, or what a machine read beneath a typed letter on a page that is legible in part alone, or of which
 *  nothing says how well. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
function wordsWithout(
  state: State,
  document: Id<string>,
  read: Read | null,
  going: readonly Id<string>[],
): { readonly words: PassageGoing["words"]; readonly mayStay: boolean } {
  const went = wentFrom(state, document, going);
  const versions = lettersIn(state, document);
  const sources = [...new Set([...going, ...takenFrom(state, document).map(({ source }) => source)])];
  /** Each is named, also one that nothing is found of, as where somebody took it out by hand; and one that was gone
   *  before is named as that too where more of it goes. */
  const naming = (words: PassageGoing["words"]): PassageGoing["words"] => {
    const named = new Set(
      words.flatMap((part) => (typeof part === "string" || !("of" in part) || part.again === true ? [] : [part.of])),
    );
    return [...words, ...sources.filter((one) => !named.has(one)).flatMap((of) => ["\n\n", { of }])];
  };
  const letters = versions.map((version) => ({ version, blanks: blanksOf(state, version, went) }));
  const blanks = [...letters.flatMap((one) => one.blanks), ...blanksOfOthers(state, sources, versions, went)];
  const lookedThrough = (text: Bared, ...how: [isRead?: boolean, machine?: readonly Stretch[]]) =>
    located(text, blanks, ownWords(state, versions), read?.days ?? [], ...how);
  const all = read === null ? null : wordsIn(read, "all");
  const found = all === null || read === null ? null : lookedThrough(all, false, machineIn(read));
  const isUntold = found?.missing.some((one) => one.is === "goes" && one.secret === null) === true;
  if (read === null || all === null || found === null || isUntold)
    return { words: naming(wordsOfLetters(state, versions, went, false)), mayStay: false };
  const typed = wordsIn(read, "own");
  const scanned = lookedThrough(wordsIn(read, "machine"), true);
  // The passage may stand typed elsewhere, as in an exhibit, and be misread in the letter.
  const isLost = ({ version, blanks: mine }: (typeof letters)[number]) =>
    !isTyped(state, version, typed) &&
    mine.some(({ places }) => places.some((one) => one.is === "goes" && scanned?.unsure.includes(one) !== false));
  const isAllOwn = read.isWhole && read.parts.every((one) => !one.machineRead);
  const lost = isAllOwn ? [] : letters.filter(isLost);
  if (lost.length === 0) {
    // A page that a machine read well leaves nothing standing otherwise than it was found.
    const isPoorlyRead = read.parts.some((one) => one.machineRead && one.legibility?.partlyLegible !== false);
    const isBeneath = isPoorlyRead && letters.some((one) => isTyped(state, one.version, typed));
    return { words: naming(cutOut(all, found.found, machineIn(read))), mayStay: found.isSomeLeft || isBeneath };
  }
  // What went before from between the lines that a machine read is named among the letter's own words.
  const named = new Set<Place>(lost.flatMap((one) => one.blanks.flatMap(({ places }) => places)));
  const { found: there, isSomeLeft } = lookedThrough(typed) ?? { found: [], isSomeLeft: false };
  const kept = cutOut(
    typed,
    there.map((one) => (one.isNote === true && named.has(one.place) ? { ...one, isRest: true } : one)),
  );
  const words = lost.map((one) => one.version);
  return { words: naming([...kept, ...wordsOfLetters(state, words, went, kept.length > 0)]), mayStay: isSomeLeft };
}
const wordsOfLetters = (
  state: State,
  versions: readonly VersionHeld[],
  went: Went,
  isAfter: boolean,
): PassageGoing["words"] =>
  versions.flatMap((version, one) => [...(one === 0 && !isAfter ? [] : ["\n\n"]), ...wordsLeft(state, version, went)]);
function wordsLeft(state: State, version: VersionHeld, went: Went): PassageGoing["words"] {
  const fills = new Map<string, ReturnType<typeof fillsKept>[number]>(
    fillsKept(state, version).map((one) => [one.blank, one] as const),
  );
  return partsOf(state, version).flatMap((part) => {
    if (typeof part === "string") return [part];
    const fill = fills.get(part.blank);
    if (fill === undefined) return [];
    const words = passageWords(state, version, fill);
    const passages = fill.passages.flatMap((one, at): PassageGoing["words"] => {
      const gone = went(one);
      const mine = words[at] ?? null;
      return gone !== null ? [placeOf(gone)] : mine === null ? [] : [mine];
    });
    return passages.flatMap((one, at) => (at === 0 ? [one] : [part.blank === STATEMENT ? "\n\n" : " ", one]));
  });
}

/** Puts off what didn't go, by a day; `waits` where the letter's text was still to be read, so that nothing was asked for
 *  now, and what a run was stopped with may still be gone. */
const put = (state: State, document: Id<string>, sources: readonly Id<string>[], waits: 0 | 1): void => {
  state.transact(null, (tx) => {
    for (const source of sources)
      runIn(
        tx,
        sql`UPDATE ${LEAVING} SET again_at = ${inADay(state)}, waited = waited + ${waits}, asked = asked * ${waits} WHERE document = ${document} AND source = ${source}`,
      );
    return accept(true);
  });
};
/** What was known to be of each document as it was asked for (`knownOf`). */
type Known = ReadonlyMap<Id<string>, string>;
/** Keeps that these are asked for together, before they are, and what was known as each first was. */
const ask = (state: State, document: Id<string>, known: Known): void => {
  state.transact(null, (tx) => {
    for (const [source, one] of known)
      runIn(
        tx,
        sql`UPDATE ${LEAVING} SET asked = 1, known = coalesce(known, ${one}) WHERE document = ${document} AND source = ${source}`,
      );
    return accept(true);
  });
};
/** Ends the waiting for what went, and keeps that it did for each that is named, with what was `known` as it was asked for
 *  now, or first where it was gone `before`. What became known since is still to go. */
const end = (
  state: State,
  document: Id<string>,
  sources: readonly Id<string>[],
  taken: {
    readonly named: ReadonlySet<Id<string>>;
    readonly elsewhere: readonly InformationId[];
    readonly known: Known;
    readonly removed: "now" | "before";
  } | null,
): void => {
  state.transact(null, (tx) => {
    const text = sentBy(state, document)[0]?.version.text;
    const elsewhere = JSON.stringify(taken?.elsewhere ?? []);
    for (const source of sources) {
      const [{ first = null } = {}] = state.rows(
        sql`SELECT known AS first FROM ${LEAVING} WHERE document = ${document} AND source = ${source}`,
      );
      runIn(tx, sql`DELETE FROM ${LEAVING} WHERE document = ${document} AND source = ${source}`);
      if (text === undefined || taken?.named.has(source) !== true) continue;
      const known = (taken.removed === "before" ? first : null) ?? taken.known.get(source) ?? "[]";
      add(tx, TAKEN, { document, source, outgoing: text, elsewhere, known });
      leave(state, tx, { source });
    }
    return accept(true);
  });
};
type Leaving = { readonly source: Id<string>; readonly waited: number };
/** How many days the text of a letter is waited for, since all else it holds would be lost without it. */
const WAITS = 7;
/** Takes the passages of some documents out of a letter's own, all at once, and answers whether a hold stopped them, as
 *  one does only before locks are registered: after that they go the way that their document went. */
async function takeOut(
  state: State,
  ctx: CallContext,
  document: InformationId,
  leaving: readonly Leaving[],
): Promise<boolean> {
  const sources = leaving.map((one) => one.source);
  const read = readOf(state, document);
  if (read === "waiting" && leaving.every((one) => one.waited < WAITS)) {
    put(state, document, sources, 1);
    return false;
  }
  const went = wentFrom(state, document, sources);
  const passages = passagesSent(state, document);
  // One whose words all went with another's, as in a value a member changed, has nothing there any more.
  const named = new Set(
    passages.flatMap((one) => went(one) ?? []).flatMap(({ is, of }) => (is === "goes" ? [of] : [])),
  );
  if (named.size === 0) {
    end(state, document, sources, null);
    return false;
  }
  // As the words are given, since more may become known while the file is made anew.
  const isQuoting = passages.some((one) => one.isShort && one.of.some((of) => sources.includes(of)));
  const known: Known = new Map(sources.map((one) => [one, JSON.stringify(knownOf(state, document, one))]));
  ask(state, document, known);
  const { withholding } = state.given;
  const remove = async (from: Read | null) => {
    const { words, mayStay } = wordsWithout(state, document, from, [...named]);
    const removed = await removePassage(withholding, ctx, { document, words });
    if (!removed.ok) return removed;
    const { elsewhere } = removed.value;
    return accept({ ...removed.value, elsewhere: mayStay || isQuoting ? [document, ...elsewhere] : elsewhere });
  };
  let done = await remove(read === "waiting" ? null : read);
  // More words than a copy can have: the letter's alone are left.
  if (!done.ok && done.code.startsWith("over_limit_")) done = await remove(null);
  if (done.ok) {
    end(state, document, sources, { named, known, ...done.value });
    return false;
  }
  // One that is a letter all the same is asked of before the root registers the reader that says so.
  const isNone = done.code === "not_a_sent_letter" && !isLetter(state, document);
  if (done.code === "document_unknown" || isNone) end(state, document, sources, null);
  else put(state, document, sources, 0);
  return done.code === "hold_in_place" || done.code === "hold_unknown";
}
/** The same, one by one where a hold stops them together (`takeOut`). */
async function takeOutAll(state: State, ctx: CallContext, document: InformationId, leaving: readonly Leaving[]) {
  if (leaving.length === 0) return;
  const isStopped = await takeOut(state, ctx, document, leaving);
  if (isStopped && leaving.length > 1) for (const one of leaving) await takeOut(state, ctx, document, [one]);
}

// ---- a letter that wasn't sent after all ----

/** Of each document that something was taken out of, while no entry of its sending stands, so that nothing was sent, has
 *  the digest of what came forgotten: asked again a day later where no file can be reached, or, before locks are
 *  registered, a hold stops that. It is for good, and the document goes on being a letter. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
async function forgetCame(state: State, ctx: CallContext): Promise<void> {
  const { withholding, whole } = state.given;
  const untilOf = (document: string): string | null => {
    const [row] = state.rows(sql`SELECT again_at FROM ${FORGETTING} WHERE document = ${document}`);
    return row === undefined ? null : String(row.again_at);
  };
  const wait = (document: string, until: string | null): void => {
    if (untilOf(document) === until) return;
    state.transact(null, (tx) => {
      runIn(tx, sql`DELETE FROM ${FORGETTING} WHERE document = ${document}`);
      if (until !== null) runIn(tx, sql`INSERT INTO ${FORGETTING} (document, again_at) VALUES (${document}, ${until})`);
      return accept(true);
    });
  };
  for (const row of state.rows(sql`SELECT DISTINCT document FROM ${TAKEN}`)) {
    const document = must(parseId(INFORMATION_ID, String(row.document)), "the document of a letter");
    const came = asItCame(withholding, whole(), document);
    const isKept = came.ok && came.value !== null && came.value.came !== null;
    if (!isKept || sendingsStanding(state, document).length > 0) {
      wait(document, null);
      continue;
    }
    const until = untilOf(document);
    if (until !== null && until > state.instant()) continue;
    const done = await forgetAsItCame(withholding, ctx, document);
    const isOver = done.ok || done.code === "document_unknown" || done.code === "nothing_went";
    wait(document, isOver ? null : inADay(state));
  }
}

/** After what empties the letters here. */
const PHASE = 21;
/** The consumer `filings-sent`: takes the passages of documents expunged out of the document that holds each letter as it
 *  was sent, and asks again a day later where no file can be reached, or, before locks are registered, a hold stops
 *  that; of several documents' at once where it can, since the letter is then made anew once. What a run was stopped
 *  with goes first, as it was asked for: it may be gone, and whatever is asked for after it names it as gone. */
// canon:ej45e4 — A member sends by the venue's own means, and records the sending with the bytes sent
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
export function filingsSent(state: State, besides: (ctx: CallContext) => Promise<void>): ConsumerSpec {
  const due = () => state.rows(sql`SELECT * FROM ${LEAVING} ORDER BY again_at, document, source`);
  return {
    name: "filings-sent",
    phase: must(parsePhase(PHASE), "the phase of what follows a letter's being emptied"),
    wake: () => {
      const [{ again = null } = {}] = state.rows(
        sql`SELECT min(again_at) AS again FROM (SELECT again_at FROM ${LEAVING} UNION ALL SELECT again_at FROM ${FORGETTING})`,
      );
      return again as ReturnType<ConsumerSpec["wake"]>;
    },
    due: () => "every_firing",
    run: async (ctx) => {
      state.moved();
      followCopy(state);
      const now = state.instant();
      const documents = new Set(due().flatMap((row) => (String(row.again_at) > now ? [] : [String(row.document)])));
      const leavingOf = (document: string, which: (row: Row) => boolean): readonly Leaving[] =>
        due()
          .filter((row) => row.document === document && which(row))
          .map((row) => ({ source: String(row.source) as Id<string>, waited: Number(row.waited) }));
      for (const one of documents) {
        const document = must(parseId(INFORMATION_ID, one), "the document of a letter");
        await takeOutAll(
          ...([state, ctx, document] as const),
          leavingOf(one, (row) => row.asked === 1),
        );
        const others = leavingOf(one, (row) => String(row.again_at) <= now);
        // Until it is told whether that is gone, nothing else can be asked for without naming it wrong.
        if (askedFor(state, document).length > 0) {
          const sources = others.map(({ source }) => source);
          put(state, document, sources, 1);
        } else await takeOutAll(state, ctx, document, others);
      }
      await forgetCame(state, ctx);
      await besides(ctx);
      return { endedRows: false };
    },
    holdsItself: false,
  };
}
