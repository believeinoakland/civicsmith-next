// The document that holds a letter as it was sent: which documents are such, what passages of other documents stand in
// one, and that a passage goes from it too once its own document is expunged. It is the one place that calls
// `intake/withholding`, whose act waits, so what is still to go is kept (`leaving`) and tried until it has gone.
//
// How a passage stands in the document of a letter sent:
//   stands        its document is expunged                      -> leaving (`leave`)
//   stands        the sending is recorded after that            -> leaving, in the same commit
//   leaving       the act is about to be asked for              -> asked
//   asked         the act went through                          -> taken, for good, and named again with each later one
//   asked         a hold stops it, no file can be reached, or
//                 nobody says yet which documents are letters   -> leaving, a day later
//   asked         the run was stopped before either was kept    -> asked, and asked for by itself first: it may be gone
//   leaving       the text of the letter is still to be read    -> leaving, a day later, for a week at most
//   leaving       another one asked for may be gone or not      -> leaving, a day later
//   leaving       the document is held no more, or the sending
//                 was taken back, so that nothing was sent      -> dropped; a sending recorded anew begins it again
import { INFORMATION_ID, type InformationId } from "@civicsmith/intake-capture";
import { passageText } from "@civicsmith/intake-text";
import { asItCame, type PassageGoing, removePassage } from "@civicsmith/intake-withholding";
import { type Id, instantAt, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible, wholeExpunging } from "@civicsmith/kernel-record";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { entryOf } from "@civicsmith/slice-action";
import type * as C from "../contract.ts";
import { type Bared, type Blank, bared, bareWords, cutOut, located, type Place } from "./cutting.ts";
import { derive } from "./derive.ts";
import {
  fillsKept,
  type PassageHeld,
  passagesHeld,
  passageWords,
  said,
  secretOf,
  sentBy,
  type VersionHeld,
  versionsHeld,
} from "./held.ts";
import type { Eyes } from "./sight.ts";
import { add, keep, runIn, State } from "./state.ts";
import { LEAVING, PASSAGE, SENDING, TAKEN } from "./tables.ts";
import { accept, jsonOf, must, partsFilled } from "./values.ts";
import { keepPassages, type PassageKept } from "./write.ts";

// ---- which documents ----

/** What was taken out of a document, by the documents whose words went, in the order they did. */
const takenFrom = (state: State, document: Id<string>) =>
  state
    .rows(sql`SELECT source, elsewhere FROM ${TAKEN} WHERE document = ${document} ORDER BY write_order`)
    .map((row) => ({ source: row.source as unknown as Id<string>, elsewhere: jsonOf<InformationId[]>(row.elsewhere) }));
/** A document is a letter sent while the entry of a sending recorded here stands by it, and for good once a passage was
 *  taken out of it, since it holds no longer what came, though a run was stopped before that was kept. */
// canon:ej45e4 — A member sends by the venue's own means, and records the sending with the bytes sent
export const sentLetters: typeof C.sentLetters = (handle) => (document) => isLetter(State.of(handle), document);
const isLetter = (state: State, document: Id<string>): boolean =>
  takenFrom(state, document).length > 0 ||
  sendingsStanding(state, document).length > 0 ||
  (askedFor(state, document).length > 0 && gaveWay(state, document));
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
/** The other documents that might hold a passage still that went from a letter sent, those a call sees alone: that
 *  there is another is told of none of the rest, which is nothing the letter draws on. */
export const passageElsewhere = (eyes: Eyes, text: string): readonly InformationId[] => [
  ...new Set(
    eyes.state
      .rows(
        sql`SELECT DISTINCT k.elsewhere FROM ${TAKEN} k JOIN ${SENDING} s ON s.document = k.document WHERE s.outgoing = ${text}`,
      )
      .flatMap((row) => jsonOf<InformationId[]>(row.elsewhere))
      .filter((one) => heldAndVisible(eyes.state.given.record, eyes.ctx, one).ok && !eyes.tells(one)),
  ),
];

// ---- the text of one ----

type Parts = readonly { readonly text: string; readonly machineRead: boolean }[];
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
const MACHINE = ["[Read by a machine:]", "[End of what a machine read.]"] as const;
/** The parts of a copy, whose text says itself what of it a machine had read in the file that went. */
const partsLabeled = (words: string): Parts =>
  words.split(MACHINE[0]).flatMap((part, at) => {
    const [first = "", ...rest] = at === 0 ? [part] : part.split(MACHINE[1]);
    const after = at === 0 ? [] : [{ text: rest.join(MACHINE[1]).trim(), machineRead: false }];
    return [{ text: first.trim(), machineRead: at > 0 }, ...after].filter(({ text }) => text !== "");
  });
/** What was read of a document, without the head that a copy has in the place of the file that was sent, which ends with
 *  that file's digest. `null` where its words can't be told, and `waiting` where they are still to be read. */
function readOf(state: State, document: Id<string>): Read | "waiting" | null {
  const { whole, withholding } = state.given;
  const read = partsRead(state, document);
  if (read === null || read === "waiting") return read;
  const came = asItCame(withholding, whole(), document);
  if (!came.ok) return null;
  if (came.value === null) return { ...read, days: [] };
  const [head, ...body] = read.parts
    .map(({ text }) => text)
    .join("\n\n")
    .split(came.value.came);
  if (head === undefined || body.length === 0) return null;
  return { ...read, parts: partsLabeled(body.join(came.value.came)), days: came.value.removedOn };
}
/** The words of a document: all of them, those that a machine read labeled in their place; its own alone; or those that
 *  a machine read. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
function wordsIn({ parts }: Read, which: "all" | "own" | "machine"): Bared {
  const some = which === "all" ? parts : parts.filter((one) => one.machineRead === (which === "machine"));
  if (which !== "all") return bared(some.map(({ text }) => text).join("\n\n"));
  const words = some.map(({ text, machineRead }, at) => {
    const [before, after] = [some[at - 1]?.machineRead === true, some[at + 1]?.machineRead === true];
    return `${machineRead && !before ? `${MACHINE[0]}\n` : ""}${text}${machineRead && !after ? `\n${MACHINE[1]}` : ""}`;
  });
  return bared(words.join("\n\n"));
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
/** By which document a passage is gone from a letter, or goes now: `null` for one that stays. */
type Went = (passage: PassageHeld) => { readonly is: "goes" | "gone"; readonly of: Id<string> } | null;
function wentFrom(state: State, document: Id<string>, going: readonly Id<string>[]): Went {
  const gone = takenFrom(state, document);
  return ({ of }) => {
    const before = gone.find(({ source }) => of.includes(source))?.source;
    if (before !== undefined) return { is: "gone", of: before };
    const now = going.find((source) => of.includes(source));
    return now === undefined ? null : { is: "goes", of: now };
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
/** The documents of letters sent out of which passages of an expunged document weren't taken yet, with that document. */
export const leavable = (
  state: State,
  { text = null, source = null }: { readonly text?: string | null; readonly source?: Id<string> | null },
): readonly (readonly [document: Id<string>, source: Id<string>])[] =>
  state
    .rows(
      sql`SELECT DISTINCT s.document, p.source FROM ${PASSAGE} p JOIN ${SENDING} s ON s.outgoing = p.outgoing AND s.version = p.version WHERE (${text} IS NULL OR p.outgoing = ${text}) AND (${source} IS NULL OR p.source = ${source}) AND NOT EXISTS (SELECT 1 FROM ${TAKEN} k WHERE k.document = s.document AND k.source = p.source)`,
    )
    .map((row) => [String(row.document) as Id<string>, String(row.source) as Id<string>] as const)
    .filter(([, of]) => wholeExpunging(state.given.record, of) !== null);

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
        if (whose === null || whose.length === 0) return [{ of: one.of, bare: bareWords(bare ?? "") }];
        // What a member changed goes whole, with whatever it was changed from.
        return others.length === 0
          ? whose
          : [{ of: [...others, ...whose.flatMap((part) => part.of)], bare: bareWords(bare ?? "") }];
      });
      keepPassages(state, tx, { text: of, version: version.version, blank }, anew);
    }
    // Each stays the passage it is, by its digest, since its words may be gone here or another's place would move.
    else
      for (const { one, whose } of each)
        if (whose === null || whose.length > 0)
          for (const source of new Set(whose?.flatMap((part) => part.of) ?? any))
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
 *  isn't in it as it was, so that it may stand there otherwise. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
function wordsWithout(
  state: State,
  document: Id<string>,
  read: Read | null,
  going: readonly Id<string>[],
): PassageGoing["words"] {
  const went = wentFrom(state, document, going);
  const versions = lettersIn(state, document);
  const sources = [...new Set([...going, ...takenFrom(state, document).map(({ source }) => source)])];
  /** Each is named, also one that nothing is found of, as where somebody took it out by hand. */
  const naming = (words: PassageGoing["words"]): PassageGoing["words"] => {
    const named = new Set(words.flatMap((part) => (typeof part === "string" ? [] : [part.of])));
    return [...words, ...sources.filter((one) => !named.has(one)).flatMap((of) => ["\n\n", { of }])];
  };
  const letters = versions.map((version) => ({ version, blanks: blanksOf(state, version, went) }));
  const blanks = [...letters.flatMap((one) => one.blanks), ...blanksOfOthers(state, sources, versions, went)];
  const lookedThrough = (text: Bared) => located(text, blanks, ownWords(state, versions), read?.days ?? []);
  const all = read === null ? null : wordsIn(read, "all");
  const found = all === null ? null : lookedThrough(all);
  const isUntold = found?.missing.some((one) => one.is === "goes" && one.secret === null) === true;
  if (read === null || all === null || found === null || isUntold)
    return naming(wordsOfLetters(state, versions, went, false));
  const typed = wordsIn(read, "own");
  const scanned = lookedThrough(wordsIn(read, "machine"));
  // The passage may stand typed elsewhere, as in an exhibit, and be misread in the letter.
  const isLost = ({ version, blanks: mine }: (typeof letters)[number]) =>
    !isTyped(state, version, typed) &&
    mine.some(({ places }) => places.some((one) => one.is === "goes" && scanned?.missing.includes(one) !== false));
  const isAllOwn = read.isWhole && read.parts.every((one) => !one.machineRead);
  const lost = isAllOwn ? [] : letters.filter(isLost);
  if (lost.length === 0) return naming(cutOut(all, found.found));
  const kept = cutOut(typed, lookedThrough(typed)?.found ?? []);
  const words = lost.map((one) => one.version);
  return naming([...kept, ...wordsOfLetters(state, words, went, kept.length > 0)]);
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
      return gone !== null ? [{ of: gone.of }] : mine === null ? [] : [mine];
    });
    return passages.flatMap((one, at) => (at === 0 ? [one] : [" ", one]));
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
/** Keeps that these are asked for together, before they are. */
const ask = (state: State, document: Id<string>, sources: readonly Id<string>[]): void => {
  state.transact(null, (tx) => {
    for (const source of sources)
      runIn(tx, sql`UPDATE ${LEAVING} SET asked = 1 WHERE document = ${document} AND source = ${source}`);
    return accept(true);
  });
};
/** Ends the waiting for what went, and keeps that it did for each that is named. */
const end = (
  state: State,
  document: Id<string>,
  sources: readonly Id<string>[],
  taken: { readonly named: ReadonlySet<Id<string>>; readonly elsewhere: readonly InformationId[] } | null,
): void => {
  state.transact(null, (tx) => {
    const text = sentBy(state, document)[0]?.version.text;
    for (const source of sources) {
      runIn(tx, sql`DELETE FROM ${LEAVING} WHERE document = ${document} AND source = ${source}`);
      if (text !== undefined && taken?.named.has(source) === true)
        add(tx, TAKEN, { document, source, outgoing: text, elsewhere: JSON.stringify(taken.elsewhere) });
    }
    return accept(true);
  });
};
type Leaving = { readonly source: Id<string>; readonly waited: number };
/** How many days the text of a letter is waited for, since all else it holds would be lost without it. */
const WAITS = 7;
/** Takes the passages of some documents out of a letter's own, all at once, and answers whether a hold stopped them. */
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
  const passages = lettersIn(state, document).flatMap((version) => [...passagesHeld(state, version).values()].flat());
  // One whose words all went with another's, as in a value a member changed, has nothing there any more.
  const named = new Set(
    passages.flatMap((one) => went(one) ?? []).flatMap(({ is, of }) => (is === "goes" ? [of] : [])),
  );
  if (named.size === 0) {
    end(state, document, sources, null);
    return false;
  }
  ask(state, document, sources);
  const { withholding } = state.given;
  const remove = (from: Read | null) =>
    removePassage(withholding, ctx, { document, words: wordsWithout(state, document, from, [...named]) });
  let done = await remove(read === "waiting" ? null : read);
  // More words than a copy can have: the letter's alone are left.
  if (!done.ok && done.code.startsWith("over_limit_")) done = await remove(null);
  if (done.ok) {
    end(state, document, sources, { named, elsewhere: done.value.elsewhere });
    return false;
  }
  // One that is a letter all the same is asked of before the root registers the reader that says so.
  const isNone = done.code === "not_a_sent_letter" && !isLetter(state, document);
  if (done.code === "document_unknown" || isNone) end(state, document, sources, null);
  else put(state, document, sources, 0);
  return done.code === "hold_in_place" || done.code === "hold_unknown";
}
/** The same, one by one where a hold stops them together. */
async function takeOutAll(state: State, ctx: CallContext, document: InformationId, leaving: readonly Leaving[]) {
  if (leaving.length === 0) return;
  const isStopped = await takeOut(state, ctx, document, leaving);
  if (isStopped && leaving.length > 1) for (const one of leaving) await takeOut(state, ctx, document, [one]);
}

/** After what empties the letters here. */
const PHASE = 21;
/** The consumer `filings-sent`: takes the passages of documents expunged out of the document that holds each letter as it
 *  was sent, and asks again a day later where a hold stops that or no file can be reached; of several documents' at
 *  once where it can, since the letter is then made anew once. What a run was stopped with goes first, as it was asked
 *  for: it may be gone, and whatever is asked for after it names it as gone. */
// canon:ej45e4 — A member sends by the venue's own means, and records the sending with the bytes sent
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
export function filingsSent(state: State, besides: (ctx: CallContext) => Promise<void>): ConsumerSpec {
  const due = () => state.rows(sql`SELECT * FROM ${LEAVING} ORDER BY again_at, document, source`);
  return {
    name: "filings-sent",
    phase: must(parsePhase(PHASE), "the phase of what follows a letter's being emptied"),
    wake: () => (due()[0]?.again_at ?? null) as ReturnType<ConsumerSpec["wake"]>,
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
      await besides(ctx);
      return { endedRows: false };
    },
    holdsItself: false,
  };
}
